import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';

import { readJSON, writeJSON, listJSONFiles, listJSONTree, initStore } from './lib/store.js';
import {
  addUser,
  AccountManagementError,
  authenticateCredentials,
  canAccessClient,
  checkLoginRateLimit,
  clearLoginRateLimit,
  clearSessionCookie,
  deleteUser,
  initUserStore,
  listUsers,
  requireAuthentication,
  resetUserPassword,
  setSessionCookie,
  updateUser,
  validateSessionSecret,
} from './lib/auth.js';
import { parseCSV } from './lib/csv-import.js';
import { formatMoney, formatCount, kpiForPrompt } from './lib/format.js';

// ── Optional modules (may not exist yet) ────────────────────────────────────
let runAllChecks, getQualityReport;
try {
  const mod = await import('./lib/data-quality.js');
  runAllChecks = mod.runAllChecks;
  getQualityReport = mod.getQualityReport;
} catch { /* module not yet created */ }

let computeMetrics, computeSectionMetrics, computeListeningMetrics, toLongTags, computeGeoDistribution, computeTopVoices, computeKeywords, computeViralPosts, computeShareOfVoice;
try {
  const mod = await import('./lib/metrics.js');
  computeMetrics = mod.computeMetrics;
  computeSectionMetrics = mod.computeSectionMetrics;
  computeListeningMetrics = mod.computeListeningMetrics;
  toLongTags = mod.toLongTags;
  computeGeoDistribution = mod.computeGeoDistribution;
  computeTopVoices = mod.computeTopVoices;
  computeKeywords = mod.computeKeywords;
  computeViralPosts = mod.computeViralPosts;
  computeShareOfVoice = mod.computeShareOfVoice;
} catch { /* module not yet created */ }

let appendAudit, readAudit;
try {
  const mod = await import('./lib/audit.js');
  appendAudit = mod.appendAudit;
  readAudit = mod.readAudit;
} catch { /* module not yet created */ }

let aiProvider;
try {
  const mod = await import('./ai/provider.js');
  aiProvider = mod.default || mod;
} catch { /* module not yet created */ }

// ── App setup ───────────────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3001;
const STATIC_SNAPSHOT_MODE = process.env.STATIC_SNAPSHOT_MODE === 'true';

app.use(cors());
app.use(express.json());

// Multer — memory storage for CSV uploads
const upload = multer({ storage: multer.memoryStorage() });

// ── Helpers ─────────────────────────────────────────────────────────────────

/** Generate a unique report ID */
function generateReportId() {
  return `rpt-${Date.now().toString(36)}`;
}

/** List JSON files in a store directory, returning parsed contents */
function listStoreDir(relDir) {
  return listJSONFiles(relDir).then(entries => entries.map(entry => entry.data));
}

/** Read a report's report.json */
function getReport(id, req = null) {
  if (req?.authorizedReport?.id === id) return Promise.resolve(req.authorizedReport);
  return readJSON(`reports/${id}/report.json`);
}

async function authorizeClientScope(req, res, next) {
  try {
    if (req.user.role === 'client' && req.method !== 'GET') {
      return res.status(403).json({ error: 'Client accounts have read-only access.' });
    }

    if (req.user.role === 'client' && /\/audit$/.test(req.path)) {
      return res.status(404).json({ error: 'Not found' });
    }

    const clientMatch = req.path.match(/^\/clients\/([^/]+)$/);
    if (clientMatch && !canAccessClient(req.user, decodeURIComponent(clientMatch[1]))) {
      return res.status(404).json({ error: 'Client not found' });
    }

    const reportMatch = req.path.match(/^\/reports\/([^/]+)/);
    if (reportMatch) {
      const reportId = decodeURIComponent(reportMatch[1]);
      const report = await getReport(reportId);
      if (!report || !canAccessClient(req.user, report.client)) {
        return res.status(404).json({ error: 'Report not found' });
      }
      req.authorizedReport = report;
    }

    next();
  } catch (err) {
    next(err);
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

function authenticateStaticSnapshot(req, res, next) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Static snapshot mode is read-only.' });
  }
  if (req.path.startsWith('/admin/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  req.user = { username: 'static-snapshot', role: 'admin', client_slug: null };
  next();
}

async function requireClientProfile(clientSlug) {
  if (typeof clientSlug !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,62}$/.test(clientSlug)) {
    throw new AccountManagementError('Choose a valid client.');
  }
  const client = await readJSON(`clients/${clientSlug}.json`);
  if (!client || client.slug !== clientSlug) {
    throw new AccountManagementError(`Client "${clientSlug}" does not exist.`);
  }
}

function respondUserManagementError(res, operation, error) {
  const status = error instanceof AccountManagementError ? error.statusCode : 500;
  if (status >= 500) console.error(`${operation} error:`, error);
  res.status(status).json({
    error: status >= 500 ? 'User management failed.' : error.message,
  });
}

/** Check if AI is available */
function getAIStatus() {
  const provider = process.env.AI_PROVIDER || null;
  const model = process.env.AI_MODEL || null;
  const geminiKey = process.env.GEMINI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  const hasKey = (provider === 'gemini' && !!geminiKey) ||
                 (provider === 'claude' && !!anthropicKey);

  return {
    available: hasKey && !!aiProvider,
    provider: hasKey ? provider : null,
    model: hasKey ? model : null,
    message: hasKey
      ? `AI ready (${provider} / ${model})`
      : 'Add GEMINI_API_KEY to .env to enable AI',
  };
}

/** Set up SSE headers on a response */
function setupSSE(res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
}

/** Send an SSE event */
function sendSSE(res, event) {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

if (!STATIC_SNAPSHOT_MODE) {
  app.post('/api/auth/login', async (req, res) => {
    const rateLimitKey = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkLoginRateLimit(rateLimitKey)) {
      return res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' });
    }

    try {
      const user = await authenticateCredentials(req.body?.username, req.body?.password);
      if (!user) return res.status(401).json({ error: 'Invalid username or password.' });

      clearLoginRateLimit(rateLimitKey);
      setSessionCookie(res, req, user);
      const { sessionVersion, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (err) {
      console.error('POST /api/auth/login error:', err);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(res, req);
    res.status(204).end();
  });
}

app.use(
  '/api',
  STATIC_SNAPSHOT_MODE ? authenticateStaticSnapshot : requireAuthentication,
  authorizeClientScope
);

app.get('/api/auth/me', (req, res) => {
  res.json({ user: req.user });
});

if (!STATIC_SNAPSHOT_MODE) {
  app.get('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      res.json(await listUsers());
    } catch (error) {
      respondUserManagementError(res, 'GET /api/admin/users', error);
    }
  });

  app.post('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      if (body.role === 'client') await requireClientProfile(body.client_slug);
      const user = await addUser({
        username: body.username,
        password: body.password,
        role: body.role,
        clientSlug: body.role === 'client' ? body.client_slug : null,
      });
      res.status(201).json({ user });
    } catch (error) {
      respondUserManagementError(res, 'POST /api/admin/users', error);
    }
  });

  app.patch('/api/admin/users/:username', requireAdmin, async (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const currentUsername = req.params.username.trim().toLowerCase();
      const current = (await listUsers()).find(user => user.username === currentUsername);
      if (!current) throw new AccountManagementError(`User "${currentUsername}" does not exist.`, 404);
      if (currentUsername === req.user.username) {
        throw new AccountManagementError('Edit your own password separately; another admin must change your account details.', 409);
      }

      const role = body.role ?? current.role;
      const clientSlug = role === 'client'
        ? body.client_slug ?? current.client_slug
        : null;
      if (role === 'client') await requireClientProfile(clientSlug);

      const user = await updateUser(currentUsername, {
        username: body.username,
        role: body.role,
        clientSlug,
        isActive: body.is_active,
      });
      res.json({ user });
    } catch (error) {
      respondUserManagementError(res, `PATCH /api/admin/users/${req.params.username}`, error);
    }
  });

  app.put('/api/admin/users/:username/password', requireAdmin, async (req, res) => {
    try {
      const password = req.body?.password;
      await resetUserPassword(req.params.username, password);
      res.status(204).end();
    } catch (error) {
      respondUserManagementError(res, `PUT /api/admin/users/${req.params.username}/password`, error);
    }
  });

  app.delete('/api/admin/users/:username', requireAdmin, async (req, res) => {
    try {
      await deleteUser(req.params.username, req.user.username);
      res.status(204).end();
    } catch (error) {
      respondUserManagementError(res, `DELETE /api/admin/users/${req.params.username}`, error);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  ROUTES — Clients
// ═══════════════════════════════════════════════════════════════════════════

app.get('/api/clients', async (req, res) => {
  try {
    let clients = await listStoreDir('clients');
    if (req.user.role === 'client') {
      clients = clients.filter(client => client.slug === req.user.client_slug);
    }
    res.json(clients);
  } catch (err) {
    console.error('GET /api/clients error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/clients/:slug', async (req, res) => {
  try {
    if (!canAccessClient(req.user, req.params.slug)) {
      return res.status(404).json({ error: 'Client not found' });
    }
    const data = await readJSON(`clients/${req.params.slug}.json`);
    if (!data) return res.status(404).json({ error: 'Client not found' });
    res.json(data);
  } catch (err) {
    console.error(`GET /api/clients/${req.params.slug} error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  ROUTES — Reports
// ═══════════════════════════════════════════════════════════════════════════

app.get('/api/reports', async (req, res) => {
  try {
    const entries = await listJSONTree('reports');
    let reports = entries
      .filter(entry => /^([^/]+)\/report\.json$/.test(entry.name))
      .map(entry => entry.data);
    if (req.user.role === 'client') {
      reports = reports.filter(report => report.client === req.user.client_slug);
    }

    // Optional client filter
    const clientFilter = req.query.client;
    if (clientFilter) {
      reports = reports.filter(r => r.client === clientFilter);
    }

    res.json(reports);
  } catch (err) {
    console.error('GET /api/reports error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reports', async (req, res) => {
  try {
    const { client, title, period_start, period_end, is_sample } = req.body;

    if (!client || !title) {
      return res.status(400).json({ error: 'client and title are required' });
    }

    const id = generateReportId();
    const report = {
      id,
      client,
      title,
      period_start: period_start || null,
      period_end: period_end || null,
      is_sample: is_sample ?? false,
      ai_allowed: is_sample ?? false, // samples default to AI-allowed
      status: 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Create report directory and save
    await writeJSON(`reports/${id}/report.json`, report);

    if (appendAudit) {
      await appendAudit(id, { action: 'report_created', details: { title, client } });
    }

    res.status(201).json(report);
  } catch (err) {
    console.error('POST /api/reports error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/:id', async (req, res) => {
  try {
    const report = await getReport(req.params.id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json(report);
  } catch (err) {
    console.error(`GET /api/reports/${req.params.id} error:`, err);
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/reports/:id', async (req, res) => {
  try {
    const report = await getReport(req.params.id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    const allowedFields = ['status', 'ai_allowed', 'title', 'period_start', 'period_end', 'is_sample'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.ai_allowed === true && !report.ai_allowed_at) {
      updates.ai_allowed_at = new Date().toISOString();
    }
    const updated = { ...report, ...updates, updated_at: new Date().toISOString() };
    await writeJSON(`reports/${req.params.id}/report.json`, updated);

    await appendAudit?.(req.params.id, {
      action: updates.ai_allowed !== undefined ? 'toggle_ai' : 'report_updated',
      target: 'report.json',
      details: updates,
    });

    res.json(updated);
  } catch (err) {
    console.error(`PATCH /api/reports/${req.params.id} error:`, err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/:id/data/:file', async (req, res) => {
  try {
    const { id, file } = req.params;
    const data = await readJSON(`reports/${id}/${file}.json`);
    if (!data) return res.status(404).json({ error: `Data file "${file}" not found` });
    res.json(data);
  } catch (err) {
    console.error(`GET /api/reports/${req.params.id}/data/${req.params.file} error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  ROUTES — Import
// ═══════════════════════════════════════════════════════════════════════════

app.post('/api/reports/:id/import', upload.array('files'), async (req, res) => {
  try {
    const { id } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const imported = [];
    const warnings = [];

    for (const file of req.files) {
      const content = file.buffer.toString('utf-8');
      const { type, data, warnings: parseWarnings } = parseCSV(content, file.originalname);

      warnings.push(...parseWarnings.map(w => `[${file.originalname}] ${w}`));

      // The PDF's top_posts.csv becomes the report's campaign_posts file.
      const storeName = type === 'top_posts' ? 'campaign_posts' : type;
      await writeJSON(`reports/${id}/${storeName}.json`, data);

      imported.push({ filename: file.originalname, type, rows: data.length });

      if (appendAudit) {
        await appendAudit(id, {
          action: 'import',
          target: file.originalname,
          details: `${data.length} rows as ${storeName}.json`,
        });
      }
    }

    // Run cross-file quality checks once everything is saved.
    const posts = await readJSON(`reports/${id}/campaign_posts.json`) || [];
    const mentions = await readJSON(`reports/${id}/mentions.json`) || [];
    const tagFile = await readJSON(`reports/${id}/ai_tags.json`);
    const client = await loadClientConfig(report);
    const qualityIssues = runAllChecks ? runAllChecks({
      posts,
      mentions,
      tags: tagFile?.tags,
      allowedValues: { sentiments: ['positive','neutral','negative'], emotions: ['joy','excitement','trust','surprise','neutral','sadness','anger','disgust','fear'], topics: client.topic_list },
    }) : [];

    await writeJSON(`reports/${id}/data_quality.json`, qualityIssues);

    // Keep the report in a valid status; only 'updated' changes.
    await writeJSON(`reports/${id}/report.json`, {
      ...report,
      status: report.status === 'ready' ? 'ready' : 'draft',
      updated: new Date().toISOString(),
    });

    res.json({ imported, warnings, quality_issues: qualityIssues });
  } catch (err) {
    console.error(`POST /api/reports/${req.params.id}/import error:`, err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reports/:id/import/preview', upload.array('files'), async (req, res) => {
  try {
    const { id } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const imported = [];
    const warnings = [];
    const qualityIssues = [];

    for (const file of req.files) {
      const content = file.buffer.toString('utf-8');
      const { type, data, warnings: parseWarnings } = parseCSV(content, file.originalname);

      warnings.push(...parseWarnings.map(w => `[${file.originalname}] ${w}`));

      if (runAllChecks && (type === 'top_posts' || type === 'campaign_posts' || type === 'mentions')) {
        qualityIssues.push(...runAllChecks({
          posts: type === 'mentions' ? undefined : data,
          mentions: type === 'mentions' ? data : undefined,
        }));
      }

      imported.push({
        filename: file.originalname,
        type,
        rows: data.length,
        preview: data.slice(0, 5), // first 5 rows as preview
      });
    }

    // Preview only — don't save anything
    res.json({ imported, warnings, quality_issues: qualityIssues });
  } catch (err) {
    console.error(`POST /api/reports/${req.params.id}/import/preview error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  ROUTES — AI
// ═══════════════════════════════════════════════════════════════════════════

app.get('/api/ai/status', (req, res) => {
  try {
    res.json(getAIStatus());
  } catch (err) {
    console.error('GET /api/ai/status error:', err);
    res.status(500).json({ error: err.message });
  }
});

/** Shared guard: check AI availability and report permissions */
async function guardAI(req, res) {
  const status = getAIStatus();
  if (!status.available) {
    res.status(503).json({ error: 'Add GEMINI_API_KEY to .env to enable AI' });
    return null;
  }

  const report = await getReport(req.params.id, req);
  if (!report) {
    res.status(404).json({ error: 'Report not found' });
    return null;
  }

  // Free-tier data rule: non-sample data requires explicit ai_allowed
  if (!report.is_sample && !report.ai_allowed) {
    res.status(403).json({
      error: 'AI is not allowed for this report. Set ai_allowed to true or use sample data.',
    });
    return null;
  }

  return report;
}

// ── AI: helpers ─────────────────────────────────────────────────────────────

async function loadClientConfig(report) {
  return await readJSON(`clients/${report.client}.json`) || {
    slug: report.client,
    name: report.client,
    topic_list: ['other'],
    competitors: [],
  };
}

async function buildSectionNumbers(reportId) {
  const out = {};
  const [mentions, posts, kpis, lanus, formatMix, campaignShare, ploom, quality] = await Promise.all([
    readJSON(`reports/${reportId}/mentions.json`),
    readJSON(`reports/${reportId}/campaign_posts.json`),
    readJSON(`reports/${reportId}/kpis.json`),
    readJSON(`reports/${reportId}/lanus.json`),
    readJSON(`reports/${reportId}/format_mix.json`),
    readJSON(`reports/${reportId}/campaign_share.json`),
    readJSON(`reports/${reportId}/ploom_mentions.json`),
    readJSON(`reports/${reportId}/data_quality.json`),
  ]);
  const postRows = posts || [];
  const kpiRows = kpis || [];
  const lanuRows = lanus || [];
  const formatRows = formatMix || [];
  const campaignRows = campaignShare || [];
  const ploomRows = ploom || [];
  const qualityRows = quality || [];

  if (kpiRows.length) {
    const ytd = kpiRows.find(k => k.period === '2026 YTD') || null;
    const allTime = kpiRows.find(k => k.period === 'All time') || null;
    const prior = kpiRows.find(k => /previous|prior|2025 ytd/i.test(k.period)) || null;
    const current = ytd || allTime;
    out.overview = {
      current: kpiForPrompt(current),
      previous: prior ? kpiForPrompt(prior) : null,
      note: 'All time is cumulative, not a comparison period. Do not present it as growth.',
    };
    out.lanu_leaderboard = lanuRows.slice(0, 10).map(l => ({
      rank: l.rank,
      name: l.name,
      posts: l.posts,
      reach_display: formatCount(l.reach),
      emv_display: formatMoney(l.emv_php),
    }));
    out.format_mix = {
      rows: formatRows.map(f => ({ platform: f.platform, format: f.format, posts_approx: f.posts_approx })),
      note: 'Approximate proportions; rows sum above the actual post total. Do not sum them.',
    };
    out.campaigns = {
      total_posts: current?.posts ?? null,
      total_posts_display: current ? formatCount(current.posts) : null,
      share_of_voice_top: campaignRows.slice(0, 10),
      note: 'share_of_voice is share of the client\'s own posts, not growth.',
    };
    out.top_posts = postRows.slice(0, 10).map(p => ({
      id: p.post_id,
      creator: p.name,
      campaign: p.campaign,
      platform: p.platform,
      format: p.format,
      date: p.date,
      reach: p.reach,
      reach_display: formatCount(p.reach),
      emv_display: formatMoney(p.emv_php),
    }));
    out.competitor_watch = ploomRows.length
      ? {
          total_mentions: ploomRows.length,
          top: ploomRows.slice(0, 10).map(r => ({
            author: r.profile,
            platform: r.platform,
            date: r.date,
            post_type: r.post_type,
            caption: r.caption_excerpt,
          })),
        }
      : null;
    out.data_quality = qualityRows.map(q => ({
      type: q.type,
      severity: q.severity,
      subject: q.name,
      message: q.message,
      affected_posts: q.affected_posts || [],
    }));
  }

  if (Array.isArray(mentions) && mentions.length) {
    const tagFile = await readJSON(`reports/${reportId}/ai_tags.json`);
    const tags = (tagFile || {}).tags || [];
    // Client-brand sections describe ZYN only — the page's KPI strip does the same.
    const zynMentions = mentions.filter(m => m.brand === 'ZYN');
    const zynIds = new Set(zynMentions.map(m => m.mention_id));
    const zynTags = tags.filter(t => zynIds.has(t.mention_id));
    const listening = computeListeningMetrics(zynMentions, zynTags);
    out.headline_strip = { ...listening.sentiment, scope: 'ZYN mentions only' };
    out.brand_sentiment = { ...listening.sentiment, scope: 'ZYN mentions only' };
    out.trending_issues = listening.topics;
    out.geographic = computeGeoDistribution(mentions.filter(m => m.brand === 'ZYN'));
    out.conversation_volume = listening.weekly;
    out.platform_sentiment = listening.platform_sentiment;
    out.language_sentiment = listening.language_sentiment;
    out.top_voices = computeTopVoices(mentions.filter(m => m.brand === 'ZYN'), toLongTags(tags));
    out.keywords = computeKeywords(mentions.filter(m => m.brand === 'ZYN'));
    out.viral_posts = computeViralPosts(mentions.filter(m => m.brand === 'ZYN'), toLongTags(tags));
    out.share_of_voice = computeShareOfVoice(
      mentions.filter(m => m.brand === 'ZYN'),
      mentions.filter(m => m.brand === 'Ploom'),
      toLongTags(tags.filter(t => mentions.find(m => m.mention_id === t.mention_id && m.brand === 'ZYN'))),
      toLongTags(tags.filter(t => mentions.find(m => m.mention_id === t.mention_id && m.brand === 'Ploom')))
    );
    out.narrative_map = await readJSON(`reports/${reportId}/narratives.json`) || listening.topics;
  }

  return out;
}

// ── AI: tagging ─────────────────────────────────────────────────────────────

app.post('/api/reports/:id/ai/tags', async (req, res) => {
  try {
    const report = await guardAI(req, res);
    if (!report) return;

    setupSSE(res);

    const provider = aiProvider?.createProvider ? aiProvider.createProvider() : null;
    if (!provider) {
      sendSSE(res, { type: 'error', message: 'Add GEMINI_API_KEY to .env to enable AI' });
      return res.end();
    }

    const mentions = await readJSON(`reports/${req.params.id}/mentions.json`) || [];
    if (!mentions.length) {
      sendSSE(res, { type: 'error', message: 'No listening mentions found. Import a Meltwater export first.' });
      return res.end();
    }

    const client = await loadClientConfig(report);
    const rows = mentions.map(m => ({
      id: m.mention_id,
      brand: m.brand,
      platform: m.platform,
      text: m.text,
    }));

    const total = rows.length;
    const result = await aiProvider.tagMentionsBatch(provider, client, rows, (progress) => {
      sendSSE(res, { type: 'progress', done: progress.done, total: progress.total || total });
    });

    // Provider returns { id, ... }; store as { mention_id, ... }
    const tags = (result.tags || []).map(t => ({
      mention_id: t.id ?? t.mention_id,
      sentiment: t.sentiment,
      emotion: t.emotion,
      topic: t.topic,
      confidence: t.confidence,
    }));

    const payload = {
      provider: result.provider,
      model: result.model,
      prompt_version: result.prompt_version,
      generated_at: result.generated_at,
      tags,
    };
    await writeJSON(`reports/${req.params.id}/ai_tags.json`, payload);
    await appendAudit?.(req.params.id, { action: 'ai_tag', target: 'ai_tags.json', details: `${tags.length} mentions tagged (${result.provider}/${result.model})` });

    sendSSE(res, { type: 'complete', result: { tagged: tags.length, provider: result.provider, model: result.model } });
    res.end();
  } catch (err) {
    console.error(`POST /api/reports/${req.params.id}/ai/tags error:`, err);
    if (res.headersSent) {
      sendSSE(res, { type: 'error', message: err.message });
      res.end();
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

// ── AI: section summaries ───────────────────────────────────────────────────

app.post('/api/reports/:id/ai/summaries', async (req, res) => {
  try {
    const report = await guardAI(req, res);
    if (!report) return;

    setupSSE(res);

    const provider = aiProvider?.createProvider ? aiProvider.createProvider() : null;
    if (!provider) {
      sendSSE(res, { type: 'error', message: 'Add GEMINI_API_KEY to .env to enable AI' });
      return res.end();
    }

    const client = await loadClientConfig(report);
    const numbers = await buildSectionNumbers(req.params.id);
    const keys = Object.keys(numbers);
    const total = keys.length;
    const sections = {};
    let done = 0;

    for (const key of keys) {
      try {
        const summary = await aiProvider.generateSummary(provider, client, key.replace(/_/g, ' '), numbers[key], null);
        sections[key] = {
          draft: summary.draft,
          final: null,
          provider: summary.provider,
          model: summary.model,
          prompt_version: summary.prompt_version,
          generated_at: summary.generated_at,
          approved_by: null,
          approved_at: null,
        };
      } catch (err) {
        sections[key] = { draft: '', final: null, error: err.message };
      }
      done++;
      sendSSE(res, { type: 'progress', done, total });
    }

    await writeJSON(`reports/${req.params.id}/ai_summaries.json`, { sections });
    await appendAudit?.(req.params.id, { action: 'ai_summary', target: 'ai_summaries.json', details: `${Object.keys(sections).length} sections (${provider.name}/${provider.model})` });

    sendSSE(res, { type: 'complete', result: { sections: Object.keys(sections) } });
    res.end();
  } catch (err) {
    console.error(`POST /api/reports/${req.params.id}/ai/summaries error:`, err);
    if (res.headersSent) {
      sendSSE(res, { type: 'error', message: err.message });
      res.end();
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

// ── AI: narratives ──────────────────────────────────────────────────────────

app.post('/api/reports/:id/ai/narratives', async (req, res) => {
  try {
    const report = await guardAI(req, res);
    if (!report) return;

    setupSSE(res);

    const provider = aiProvider?.createProvider ? aiProvider.createProvider() : null;
    if (!provider) {
      sendSSE(res, { type: 'error', message: 'Add GEMINI_API_KEY to .env to enable AI' });
      return res.end();
    }

    const mentions = await readJSON(`reports/${req.params.id}/mentions.json`) || [];
    const tagFile = await readJSON(`reports/${req.params.id}/ai_tags.json`);
    const tags = (tagFile || {}).tags || [];
    if (!mentions.length || !tags.length) {
      sendSSE(res, { type: 'error', message: 'Run AI tagging first — narratives need tagged mentions.' });
      return res.end();
    }

    const client = await loadClientConfig(report);
    const mentionMap = Object.fromEntries(mentions.map(m => [m.mention_id, m]));
    const grouped = {};
    for (const t of tags) {
      const g = grouped[t.topic] || (grouped[t.topic] = { count: 0, samples: [] });
      g.count++;
      const m = mentionMap[t.mention_id];
      if (m && g.samples.length < 5 && !g.samples.includes(m.text)) g.samples.push(m.text);
    }

    sendSSE(res, { type: 'progress', done: 0, total: 1 });
    const result = await aiProvider.generateNarratives(provider, client, grouped);
    await writeJSON(`reports/${req.params.id}/narratives.json`, result);
    await appendAudit?.(req.params.id, { action: 'ai_narrative', target: 'narratives.json', details: `${result.positive?.length || 0} positive, ${result.risk?.length || 0} risk` });
    sendSSE(res, { type: 'complete', result });
    res.end();
  } catch (err) {
    console.error(`POST /api/reports/${req.params.id}/ai/narratives error:`, err);
    if (res.headersSent) {
      sendSSE(res, { type: 'error', message: err.message });
      res.end();
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

app.patch('/api/reports/:id/ai/summaries/:section', async (req, res) => {
  try {
    const { id, section } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    const summaries = await readJSON(`reports/${id}/ai_summaries.json`);
    if (!summaries) return res.status(404).json({ error: 'No AI summaries found. Generate them first.' });

    const sections = summaries.sections || {};
    if (!sections[section]) {
      return res.status(404).json({ error: `No summary found for section "${section}"` });
    }

    const { final: finalText, approved_by } = req.body;
    const entry = sections[section];
    if (finalText !== undefined) entry.final = finalText;
    if (approved_by !== undefined) entry.approved_by = approved_by;
    if (approved_by) entry.approved_at = new Date().toISOString();

    await writeJSON(`reports/${id}/ai_summaries.json`, summaries);

    await appendAudit?.(id, {
      action: approved_by ? 'summary_approved' : 'edit_summary',
      target: `ai_summaries.${section}`,
      details: { section, approved_by: approved_by || null },
    });

    res.json(entry);
  } catch (err) {
    console.error(`PATCH /api/reports/${req.params.id}/ai/summaries/${req.params.section} error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  ROUTES — Metrics
// ═══════════════════════════════════════════════════════════════════════════

app.get('/api/reports/:id/metrics', async (req, res) => {
  try {
    const { id } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    if (!computeMetrics) {
      return res.status(501).json({ error: 'Metrics module not yet available' });
    }

    // Gather all data files for the report
    const reportData = {};
    const dataFiles = ['kpis', 'lanus', 'top_posts', 'campaign_share', 'format_mix', 'ploom_mentions', 'campaign_posts'];
    for (const file of dataFiles) {
      const data = await readJSON(`reports/${id}/${file}.json`);
      if (data) reportData[file] = data;
    }

    const metrics = computeMetrics(reportData, report);
    res.json(metrics);
  } catch (err) {
    console.error(`GET /api/reports/${req.params.id}/metrics error:`, err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/:id/metrics/:section', async (req, res) => {
  try {
    const { id, section } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    if (!computeSectionMetrics) {
      return res.status(501).json({ error: 'Metrics module not yet available' });
    }

    const data = await readJSON(`reports/${id}/${section}.json`);
    if (!data) return res.status(404).json({ error: `No data for section "${section}"` });

    const metrics = computeSectionMetrics(section, data, report);
    res.json(metrics);
  } catch (err) {
    console.error(`GET /api/reports/${req.params.id}/metrics/${req.params.section} error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  ROUTES — Quality & Audit
// ═══════════════════════════════════════════════════════════════════════════

app.get('/api/reports/:id/quality', async (req, res) => {
  try {
    const { id } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    // Stored flags are authoritative — checks run at import time.
    const stored = await readJSON(`reports/${id}/data_quality.json`);
    if (Array.isArray(stored)) return res.json(stored);

    if (!getQualityReport) return res.json([]);

    const quality = getQualityReport(id);
    res.json(quality);
  } catch (err) {
    console.error(`GET /api/reports/${req.params.id}/quality error:`, err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/:id/audit', async (req, res) => {
  try {
    const { id } = req.params;
    const report = await getReport(id, req);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    if (!readAudit) {
      // Fallback: return stored audit log if any
      const log = await readJSON(`reports/${id}/audit_log.json`);
      return res.json(log || []);
    }

    const audit = await readAudit(id);
    res.json(audit);
  } catch (err) {
    console.error(`GET /api/reports/${req.params.id}/audit error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  Start server
// ═══════════════════════════════════════════════════════════════════════════

await initStore();
if (!STATIC_SNAPSHOT_MODE) {
  await initUserStore();
  validateSessionSecret();
}

const logServerStart = () => {
  const aiStatus = getAIStatus();
  console.log(`\nTALINO API running on http://localhost:${PORT}`);
  console.log(`AI: ${aiStatus.available ? `✓ ${aiStatus.provider} / ${aiStatus.model}` : '✗ ' + aiStatus.message}\n`);
};
const server = STATIC_SNAPSHOT_MODE
  ? app.listen(PORT, '127.0.0.1', logServerStart)
  : app.listen(PORT, logServerStart);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n✗ Port ${PORT} is already in use — another TALINO API is probably still running.`);
    console.error(`  Stop it with:  kill $(lsof -ti :${PORT})\n`);
    process.exit(1);
  }
  throw err;
});

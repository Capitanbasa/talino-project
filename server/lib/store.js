/**
 * BigQuery-backed document storage.
 */

import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { BigQuery } from '@google-cloud/bigquery';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..', '..');
const STORE_ROOT = join(PROJECT_ROOT, 'data', 'store');
const DATA_BACKEND = process.env.DATA_BACKEND || 'bigquery';
if (DATA_BACKEND !== 'bigquery') {
  throw new Error('DATA_BACKEND must be "bigquery"; local JSON storage is disabled.');
}
const USE_BIGQUERY = true;

let bigquery;
let bigqueryProjectId;
let bigqueryDatasetId;
let clientTableName;
let reportTableName;
let reportDataTableName;
let sampleAssetTableName;

export async function initStore() {
  if (!USE_BIGQUERY) return;

  const projectId = process.env.BIGQUERY_PROJECT_ID;
  const datasetId = process.env.BIGQUERY_DATASET || 'talino_samples';
  const location = process.env.BIGQUERY_LOCATION || 'asia-southeast1';
  if (!projectId) throw new Error('BIGQUERY_PROJECT_ID is required when DATA_BACKEND=bigquery');
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)) {
    throw new Error('BIGQUERY_PROJECT_ID must be a valid Google Cloud project ID.');
  }
  if (!/^[A-Za-z0-9_]+$/.test(datasetId)) {
    throw new Error('BIGQUERY_DATASET may contain only letters, numbers, and underscores.');
  }

  bigquery = new BigQuery({ projectId });
  const dataset = bigquery.dataset(datasetId);
  const [datasetExists] = await dataset.exists();
  if (!datasetExists) {
    await dataset.create({ location });
  }

  await ensureTable(dataset, 'clients', [
    { name: 'client_slug', type: 'STRING', mode: 'REQUIRED' },
    { name: 'profile', type: 'JSON', mode: 'REQUIRED' },
    { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
  ]);
  await ensureTable(dataset, 'reports', [
    { name: 'report_id', type: 'STRING', mode: 'REQUIRED' },
    { name: 'client_slug', type: 'STRING', mode: 'REQUIRED' },
    { name: 'metadata', type: 'JSON', mode: 'REQUIRED' },
    { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
  ], { fields: ['client_slug'] });
  await ensureTable(dataset, 'report_data', [
    { name: 'client_slug', type: 'STRING', mode: 'REQUIRED' },
    { name: 'report_id', type: 'STRING', mode: 'REQUIRED' },
    { name: 'data_type', type: 'STRING', mode: 'REQUIRED' },
    { name: 'payload', type: 'JSON', mode: 'REQUIRED' },
    { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
  ], { fields: ['client_slug', 'report_id'] });
  await ensureTable(dataset, 'sample_assets', [
    { name: 'asset_group', type: 'STRING', mode: 'REQUIRED' },
    { name: 'asset_name', type: 'STRING', mode: 'REQUIRED' },
    { name: 'content_format', type: 'STRING', mode: 'REQUIRED' },
    { name: 'content', type: 'STRING', mode: 'REQUIRED' },
    { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
  ], { fields: ['asset_group'] });

  bigqueryProjectId = projectId;
  bigqueryDatasetId = datasetId;
  clientTableName = `\`${projectId}.${datasetId}.clients\``;
  reportTableName = `\`${projectId}.${datasetId}.reports\``;
  reportDataTableName = `\`${projectId}.${datasetId}.report_data\``;
  sampleAssetTableName = `\`${projectId}.${datasetId}.sample_assets\``;
  console.log(`BigQuery stores: ${projectId}.${datasetId}.clients, reports, report_data, and sample_assets (${location})`);
}

async function ensureTable(dataset, tableId, schema, clustering) {
  const table = dataset.table(tableId);
  const [exists] = await table.exists();
  if (!exists) {
    await table.create({ schema, ...(clustering ? { clustering } : {}) });
  }
}

export function ensureDir(dirPath) {
  if (USE_BIGQUERY) return;
  mkdirSync(dirPath, { recursive: true });
}

export async function readJSON(relPath) {
  if (USE_BIGQUERY) {
    const key = parseStoreKey(relPath);
    if (key.kind === 'client') {
      const [rows] = await bigquery.query({
        query: `
          SELECT TO_JSON_STRING(profile) AS payload
          FROM ${clientTableName}
          WHERE client_slug = @client_slug
          LIMIT 1
        `,
        params: { client_slug: key.clientSlug },
      });
      if (!rows.length) return null;
      return JSON.parse(rows[0].payload);
    }

    if (key.kind === 'report') {
      const [rows] = await bigquery.query({
        query: `
          SELECT TO_JSON_STRING(metadata) AS payload
          FROM ${reportTableName}
          WHERE report_id = @report_id
          LIMIT 1
        `,
        params: { report_id: key.reportId },
      });
      if (!rows.length) return null;
      return JSON.parse(rows[0].payload);
    }

    const [rows] = await bigquery.query({
      query: `
        SELECT TO_JSON_STRING(payload) AS payload
        FROM ${reportDataTableName}
        WHERE report_id = @report_id AND data_type = @data_type
        LIMIT 1
      `,
      params: { report_id: key.reportId, data_type: key.dataType },
    });
    if (!rows.length) return null;
    return JSON.parse(rows[0].payload);
  }

  const fullPath = join(STORE_ROOT, relPath);
  try {
    return JSON.parse(readFileSync(fullPath, 'utf-8'));
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw new Error(`store.readJSON("${relPath}"): ${err.message}`);
  }
}

export async function ensureClientProfile(clientSlug) {
  if (typeof clientSlug !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,62}$/.test(clientSlug)) {
    throw new Error('Client slug must contain lowercase letters, numbers, hyphens, or underscores.');
  }

  const path = `clients/${clientSlug}.json`;
  const existing = await readJSON(path);
  if (existing) {
    if (existing.slug !== clientSlug) {
      throw new Error(`Client profile slug does not match "${clientSlug}".`);
    }
    return existing;
  }

  const profile = {
    slug: clientSlug,
    name: clientSlug,
    topic_list: ['other'],
    competitors: [],
  };
  await writeJSON(path, profile);
  return profile;
}

export async function writeJSON(relPath, data) {
  const payload = JSON.stringify(data);
  if (payload === undefined) {
    throw new Error(`store.writeJSON("${relPath}"): value must be JSON-serializable`);
  }

  if (USE_BIGQUERY) {
    const key = parseStoreKey(relPath);
    if (key.kind === 'client') {
      if (data?.slug && data.slug !== key.clientSlug) {
        throw new Error(`Client profile slug does not match "${key.clientSlug}".`);
      }
      await bigquery.query({
        query: `
          MERGE ${clientTableName} AS target
          USING (
            SELECT @client_slug AS client_slug, PARSE_JSON(@payload) AS profile, CURRENT_TIMESTAMP() AS updated_at
          ) AS source
          ON target.client_slug = source.client_slug
          WHEN MATCHED THEN
            UPDATE SET profile = source.profile, updated_at = source.updated_at
          WHEN NOT MATCHED THEN
            INSERT (client_slug, profile, updated_at)
            VALUES (source.client_slug, source.profile, source.updated_at)
        `,
        params: { client_slug: key.clientSlug, payload },
      });
      return;
    }

    if (key.kind === 'report') {
      const clientSlug = typeof data?.client === 'string' ? data.client.trim() : '';
      if (!clientSlug) {
        throw new Error(`Report "${key.reportId}" must include a client slug.`);
      }
      await bigquery.query({
        query: `
          MERGE ${reportTableName} AS target
          USING (
            SELECT
              @report_id AS report_id,
              @client_slug AS client_slug,
              PARSE_JSON(@payload) AS metadata,
              CURRENT_TIMESTAMP() AS updated_at
          ) AS source
          ON target.report_id = source.report_id
          WHEN MATCHED THEN
            UPDATE SET
              client_slug = source.client_slug,
              metadata = source.metadata,
              updated_at = source.updated_at
          WHEN NOT MATCHED THEN
            INSERT (report_id, client_slug, metadata, updated_at)
            VALUES (source.report_id, source.client_slug, source.metadata, source.updated_at)
        `,
        params: { report_id: key.reportId, client_slug: clientSlug, payload },
      });
      return;
    }

    const clientSlug = await resolveReportClientSlug(key.reportId);
    await bigquery.query({
      query: `
        MERGE ${reportDataTableName} AS target
        USING (
          SELECT
            @client_slug AS client_slug,
            @report_id AS report_id,
            @data_type AS data_type,
            PARSE_JSON(@payload) AS payload,
            CURRENT_TIMESTAMP() AS updated_at
        ) AS source
        ON target.report_id = source.report_id AND target.data_type = source.data_type
        WHEN MATCHED THEN
          UPDATE SET
            client_slug = source.client_slug,
            payload = source.payload,
            updated_at = source.updated_at
        WHEN NOT MATCHED THEN
          INSERT (client_slug, report_id, data_type, payload, updated_at)
          VALUES (source.client_slug, source.report_id, source.data_type, source.payload, source.updated_at)
      `,
      params: {
        client_slug: clientSlug,
        report_id: key.reportId,
        data_type: key.dataType,
        payload,
      },
    });
    return;
  }

  const fullPath = join(STORE_ROOT, relPath);
  const dir = dirname(fullPath);
  ensureDir(dir);

  const tmpPath = `${fullPath}.${randomBytes(6).toString('hex')}.tmp`;
  try {
    writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    renameSync(tmpPath, fullPath);
  } catch (err) {
    try { if (existsSync(tmpPath)) writeFileSync(tmpPath, ''); } catch { /* ignore */ }
    throw new Error(`store.writeJSON("${relPath}"): ${err.message}`);
  }
}

export async function writeSampleAsset(assetGroup, assetName, format, value) {
  if (!USE_BIGQUERY) throw new Error('Sample asset storage requires DATA_BACKEND=bigquery.');
  if (!/^[A-Za-z0-9_-]+$/.test(assetGroup) ||
      !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(assetName) ||
      !['json', 'csv'].includes(format)) {
    throw new Error('Invalid sample asset group, name, or format.');
  }

  const content = format === 'json' ? JSON.stringify(value) : value;
  if (typeof content !== 'string') {
    throw new Error('Sample asset content must be serializable.');
  }
  await bigquery.query({
    query: `
      MERGE ${sampleAssetTableName} AS target
      USING (
        SELECT
          @asset_group AS asset_group,
          @asset_name AS asset_name,
          @content_format AS content_format,
          @content AS content,
          CURRENT_TIMESTAMP() AS updated_at
      ) AS source
      ON target.asset_group = source.asset_group AND target.asset_name = source.asset_name
      WHEN MATCHED THEN
        UPDATE SET
          content_format = source.content_format,
          content = source.content,
          updated_at = source.updated_at
      WHEN NOT MATCHED THEN
        INSERT (asset_group, asset_name, content_format, content, updated_at)
        VALUES (source.asset_group, source.asset_name, source.content_format, source.content, source.updated_at)
    `,
    params: { asset_group: assetGroup, asset_name: assetName, content_format: format, content },
  });
}

export async function migrateLegacyBigQueryData() {
  if (!USE_BIGQUERY) throw new Error('Legacy BigQuery migration requires DATA_BACKEND=bigquery.');

  const counts = { clients: 0, reports: 0, report_data: 0, sample_assets: 0, skipped: 0 };
  const dataset = bigquery.dataset(bigqueryDatasetId);
  const legacyDocuments = dataset.table('documents');
  const [hasLegacyDocuments] = await legacyDocuments.exists();
  const legacyReportRows = [];
  if (hasLegacyDocuments) {
    const [rows] = await bigquery.query({
      query: `SELECT document_path, payload FROM \`${bigqueryProjectId}.${bigqueryDatasetId}.documents\``,
    });
    for (const row of rows) {
      const path = normalizePath(row.document_path);
      if (path.startsWith('reports/')) {
        legacyReportRows.push(row);
        continue;
      }
      if (path.startsWith('sample-assets/')) {
        const asset = parseLegacySampleAssetPath(path);
        if (!asset || await sampleAssetExists(asset.assetGroup, asset.assetName)) {
          if (!asset) console.warn(`[bigquery-migration] Skipping unsupported legacy asset key "${path}".`);
          counts.skipped++;
          continue;
        }
        await writeSampleAsset(asset.assetGroup, asset.assetName, asset.format, JSON.parse(row.payload));
        counts.sample_assets++;
        continue;
      }

      let key;
      try {
        key = parseStoreKey(path);
      } catch (error) {
        console.warn(`[bigquery-migration] Skipping unsupported legacy key "${path}": ${error.message}`);
        counts.skipped++;
        continue;
      }
      if (await readJSON(path) !== null) {
        counts.skipped++;
        continue;
      }
      await writeJSON(path, JSON.parse(row.payload));
      counts[key.kind === 'client' ? 'clients' : key.kind === 'report' ? 'reports' : 'report_data']++;
    }
  }

  const legacyReportDocuments = dataset.table('report_documents');
  const [hasLegacyReportDocuments] = await legacyReportDocuments.exists();
  if (hasLegacyReportDocuments) {
    const [rows] = await bigquery.query({
      query: `
        SELECT client_slug, report_id, document_name, payload
        FROM \`${bigqueryProjectId}.${bigqueryDatasetId}.report_documents\`
        ORDER BY IF(document_name = 'report.json', 0, 1), report_id, document_name
      `,
    });
    for (const row of rows) {
      await copyLegacyReportDocument(row.report_id, row.client_slug, row.document_name, row.payload, counts);
    }
  }

  for (const row of legacyReportRows) {
    const parts = normalizePath(row.document_path).split('/');
    await copyLegacyReportDocument(parts[1], null, parts.slice(2).join('/'), row.payload, counts);
  }

  return counts;
}

async function copyLegacyReportDocument(reportId, clientSlug, documentName, payload, counts) {
  const path = `reports/${reportId}/${documentName}`;
  let key;
  try {
    key = parseStoreKey(path);
  } catch (error) {
    console.warn(`[bigquery-migration] Skipping unsupported legacy report key "${path}": ${error.message}`);
    counts.skipped++;
    return;
  }
  if (await readJSON(path) !== null) {
    counts.skipped++;
    return;
  }

  let value = JSON.parse(payload);
  if (key.kind === 'report') {
    const resolvedClientSlug = clientSlug || value.client;
    if (!resolvedClientSlug) {
      throw new Error(`Legacy report "${reportId}" has no client slug.`);
    }
    if (value.client !== resolvedClientSlug) value = { ...value, client: resolvedClientSlug };
  }
  await writeJSON(path, value);
  counts[key.kind === 'report' ? 'reports' : 'report_data']++;
}

async function sampleAssetExists(assetGroup, assetName) {
  const [rows] = await bigquery.query({
    query: `
      SELECT asset_name
      FROM ${sampleAssetTableName}
      WHERE asset_group = @asset_group AND asset_name = @asset_name
      LIMIT 1
    `,
    params: { asset_group: assetGroup, asset_name: assetName },
  });
  return rows.length > 0;
}

function parseLegacySampleAssetPath(path) {
  const parts = normalizePath(path).split('/');
  if (parts.length < 3 || parts[0] !== 'sample-assets') return null;
  const filename = parts.pop();
  const match = filename.match(/^(.*)\.(json|csv)$/i);
  if (!match || !match[1]) return null;
  return {
    assetGroup: parts[1].replace(/[^A-Za-z0-9_-]/g, '_'),
    assetName: [...parts.slice(2), match[1]].join('_').replace(/[^A-Za-z0-9._-]/g, '_'),
    format: match[2].toLowerCase(),
  };
}

export async function listJSONFiles(relDir) {
  if (USE_BIGQUERY) {
    if (normalizePath(relDir) !== 'clients') {
      throw new Error(`BigQuery file listing is not supported for "${relDir}".`);
    }
    const [rows] = await bigquery.query({
      query: `
        SELECT client_slug, TO_JSON_STRING(profile) AS payload
        FROM ${clientTableName}
        ORDER BY client_slug
      `,
    });
    return rows.map(row => ({
      name: `${row.client_slug}.json`,
      data: JSON.parse(row.payload),
    }));
  }

  const absDir = join(STORE_ROOT, relDir);
  if (!existsSync(absDir)) return [];
  const files = readdirSync(absDir).filter(file => file.endsWith('.json'));
  const entries = await Promise.all(files.map(async name => ({
    name,
    data: await readJSON(join(relDir, name)),
  })));
  return entries.filter(entry => entry.data);
}

export async function listJSONTree(relDir) {
  if (USE_BIGQUERY) {
    if (normalizePath(relDir) !== 'reports') {
      throw new Error(`BigQuery tree listing is not supported for "${relDir}".`);
    }
    const [[reports], [reportData]] = await Promise.all([
      bigquery.query({
        query: `
          SELECT report_id, TO_JSON_STRING(metadata) AS payload
          FROM ${reportTableName}
        `,
      }),
      bigquery.query({
        query: `
          SELECT report_id, data_type, TO_JSON_STRING(payload) AS payload
          FROM ${reportDataTableName}
        `,
      }),
    ]);
    return [
      ...reports.map(row => ({
        name: `${row.report_id}/report.json`,
        data: JSON.parse(row.payload),
      })),
      ...reportData.map(row => ({
        name: `${row.report_id}/${row.data_type}.json`,
        data: JSON.parse(row.payload),
      })),
    ];
  }

  const root = join(STORE_ROOT, relDir);
  if (!existsSync(root)) return [];
  const results = [];
  const visit = async (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        results.push({
          name: fullPath.slice(root.length + 1).replace(/[\\/]/g, '/'),
          data: await readJSON(relative(STORE_ROOT, fullPath)),
        });
      }
    }
  };
  await visit(root);
  return results.filter(entry => entry.data);
}

function normalizePath(value) {
  return value.split(/[\\/]+/).filter(Boolean).join('/');
}

export function parseStoreKey(relPath) {
  const normalized = normalizePath(relPath);
  const parts = normalized.split('/');
  if (parts.some(part => !part || part === '.' || part === '..')) {
    throw new Error(`Invalid store key "${relPath}".`);
  }

  if (parts.length === 2 && parts[0] === 'clients' && /\.json$/i.test(parts[1])) {
    const clientSlug = parts[1].slice(0, -5);
    if (/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(clientSlug)) {
      return { kind: 'client', clientSlug };
    }
  }

  if (parts.length === 3 && parts[0] === 'reports' &&
      /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(parts[1]) && /\.json$/i.test(parts[2])) {
    if (parts[2].toLowerCase() === 'report.json') {
      return { kind: 'report', reportId: parts[1] };
    }
    const dataType = parts[2].slice(0, -5);
    if (/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(dataType)) {
      return { kind: 'report_data', reportId: parts[1], dataType };
    }
  }

  throw new Error(`Unsupported store key "${relPath}".`);
}

async function resolveReportClientSlug(reportId) {
  const [rows] = await bigquery.query({
    query: `
      SELECT client_slug
      FROM ${reportTableName}
      WHERE report_id = @report_id
      LIMIT 1
    `,
    params: { report_id: reportId },
  });
  if (!rows.length || !rows[0].client_slug) {
    throw new Error(`Cannot write data for report "${reportId}" before its metadata.`);
  }
  return rows[0].client_slug;
}

function parseStoredPayload(payload) {
  return typeof payload === 'string' ? JSON.parse(payload) : payload;
}

export function storePath(relPath) {
  return join(STORE_ROOT, relPath);
}

export function projectRoot() {
  return PROJECT_ROOT;
}

export function isBigQueryBackend() {
  return USE_BIGQUERY;
}

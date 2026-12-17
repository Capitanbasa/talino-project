/**
 * JSON document storage. Set DATA_BACKEND=bigquery to use BigQuery; the
 * default remains the local atomic JSON store for development.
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
const DATA_BACKEND = process.env.DATA_BACKEND || 'json';
if (!['json', 'bigquery'].includes(DATA_BACKEND)) {
  throw new Error(`Unsupported DATA_BACKEND "${DATA_BACKEND}". Use "json" or "bigquery".`);
}
const USE_BIGQUERY = DATA_BACKEND === 'bigquery';

let bigquery;
let tableName;
let reportTableName;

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

  const table = dataset.table('documents');
  const [tableExists] = await table.exists();
  if (!tableExists) {
    await table.create({
      schema: [
        { name: 'document_path', type: 'STRING', mode: 'REQUIRED' },
        { name: 'payload', type: 'STRING', mode: 'REQUIRED' },
        { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
      ],
    });
  }

  const reportTable = dataset.table('report_documents');
  const [reportTableExists] = await reportTable.exists();
  if (!reportTableExists) {
    await reportTable.create({
      schema: [
        { name: 'client_slug', type: 'STRING', mode: 'REQUIRED' },
        { name: 'report_id', type: 'STRING', mode: 'REQUIRED' },
        { name: 'document_name', type: 'STRING', mode: 'REQUIRED' },
        { name: 'payload', type: 'STRING', mode: 'REQUIRED' },
        { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
      ],
      clustering: { fields: ['client_slug', 'report_id'] },
    });
  }

  tableName = `\`${projectId}.${datasetId}.documents\``;
  reportTableName = `\`${projectId}.${datasetId}.report_documents\``;
  console.log(`BigQuery stores: ${projectId}.${datasetId}.documents and ${projectId}.${datasetId}.report_documents (${location})`);
}

export function ensureDir(dirPath) {
  if (USE_BIGQUERY) return;
  mkdirSync(dirPath, { recursive: true });
}

export async function readJSON(relPath) {
  if (USE_BIGQUERY) {
    const reportDocument = parseReportDocumentPath(relPath);
    if (reportDocument) {
      const [rows] = await bigquery.query({
        query: `
          SELECT payload
          FROM ${reportTableName}
          WHERE report_id = @report_id AND document_name = @document_name
          LIMIT 1
        `,
        params: reportDocument,
      });
      if (!rows.length) return null;
      return JSON.parse(rows[0].payload);
    }

    const [rows] = await bigquery.query({
      query: `SELECT payload FROM ${tableName} WHERE document_path = @path LIMIT 1`,
      params: { path: normalizePath(relPath) },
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

export async function writeJSON(relPath, data) {
  const payload = JSON.stringify(data);
  if (payload === undefined) {
    throw new Error(`store.writeJSON("${relPath}"): value must be JSON-serializable`);
  }

  if (USE_BIGQUERY) {
    const reportDocument = parseReportDocumentPath(relPath);
    if (reportDocument) {
      const clientSlug = await resolveReportClientSlug(reportDocument, data);
      await bigquery.query({
        query: `
          MERGE ${reportTableName} AS target
          USING (
            SELECT
              @client_slug AS client_slug,
              @report_id AS report_id,
              @document_name AS document_name,
              @payload AS payload,
              CURRENT_TIMESTAMP() AS updated_at
          ) AS source
          ON target.report_id = source.report_id
            AND target.document_name = source.document_name
          WHEN MATCHED THEN
            UPDATE SET
              client_slug = source.client_slug,
              payload = source.payload,
              updated_at = source.updated_at
          WHEN NOT MATCHED THEN
            INSERT (client_slug, report_id, document_name, payload, updated_at)
            VALUES (source.client_slug, source.report_id, source.document_name, source.payload, source.updated_at)
        `,
        params: { ...reportDocument, client_slug: clientSlug, payload },
      });
      return;
    }

    await bigquery.query({
      query: `
        MERGE ${tableName} AS target
        USING (
          SELECT @path AS document_path, @payload AS payload, CURRENT_TIMESTAMP() AS updated_at
        ) AS source
        ON target.document_path = source.document_path
        WHEN MATCHED THEN
          UPDATE SET payload = source.payload, updated_at = source.updated_at
        WHEN NOT MATCHED THEN
          INSERT (document_path, payload, updated_at)
          VALUES (source.document_path, source.payload, source.updated_at)
      `,
      params: { path: normalizePath(relPath), payload },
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

export async function removeLegacyReportDocuments() {
  if (!USE_BIGQUERY) throw new Error('Legacy BigQuery report cleanup requires DATA_BACKEND=bigquery.');
  await bigquery.query({
    query: `DELETE FROM ${tableName} WHERE STARTS_WITH(document_path, @prefix)`,
    params: { prefix: 'reports/' },
  });
}

export async function listJSONFiles(relDir) {
  if (USE_BIGQUERY) {
    const prefix = `${normalizePath(relDir)}/`;
    const [rows] = await bigquery.query({
      query: `
        SELECT document_path, payload
        FROM ${tableName}
        WHERE STARTS_WITH(document_path, @prefix)
          AND STRPOS(SUBSTR(document_path, LENGTH(@prefix) + 1), '/') = 0
        ORDER BY document_path
      `,
      params: { prefix },
    });
    return rows.map(row => ({
      name: row.document_path.slice(prefix.length),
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
    if (normalizePath(relDir) === 'reports') {
      const [rows] = await bigquery.query({
        query: `
          SELECT report_id, document_name, payload
          FROM ${reportTableName}
        `,
      });
      return rows.map(row => ({
        name: `${row.report_id}/${row.document_name}`,
        data: JSON.parse(row.payload),
      }));
    }

    const prefix = `${normalizePath(relDir)}/`;
    const [rows] = await bigquery.query({
      query: `
        SELECT document_path, payload
        FROM ${tableName}
        WHERE STARTS_WITH(document_path, @prefix)
        ORDER BY document_path
      `,
      params: { prefix },
    });
    return rows.map(row => ({
      name: row.document_path.slice(prefix.length),
      data: JSON.parse(row.payload),
    }));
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

function parseReportDocumentPath(relPath) {
  const normalized = normalizePath(relPath);
  if (!normalized.startsWith('reports/')) return null;

  const [, reportId, ...documentParts] = normalized.split('/');
  if (!reportId || documentParts.length === 0 ||
      [reportId, ...documentParts].some(part => part === '.' || part === '..')) {
    throw new Error(`Invalid report document path "${relPath}".`);
  }

  return {
    report_id: reportId,
    document_name: documentParts.join('/'),
  };
}

async function resolveReportClientSlug(reportDocument, data) {
  if (reportDocument.document_name === 'report.json' &&
      typeof data?.client === 'string' && data.client.trim()) {
    return data.client.trim();
  }

  const [rows] = await bigquery.query({
    query: `
      SELECT client_slug
      FROM ${reportTableName}
      WHERE report_id = @report_id AND document_name = 'report.json'
      LIMIT 1
    `,
    params: { report_id: reportDocument.report_id },
  });
  if (!rows.length || !rows[0].client_slug) {
    throw new Error(`Cannot write report data for "${reportDocument.report_id}" before its report metadata.`);
  }
  return rows[0].client_slug;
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

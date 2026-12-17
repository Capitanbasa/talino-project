#!/usr/bin/env node
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.env.BIGQUERY_PROJECT_ID) {
  throw new Error('Set BIGQUERY_PROJECT_ID in .env before migrating.');
}

process.env.DATA_BACKEND = 'bigquery';
const { initStore, removeLegacyReportDocuments, writeJSON } = await import('../server/lib/store.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORE_ROOT = path.join(ROOT, 'data', 'store');
const INCLUDE_SOURCE = process.argv.includes('--include-source');

function collectFiles(directory, prefix = '') {
  if (!fs.existsSync(directory)) return [];

  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    const relativePath = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(absolutePath, relativePath));
    } else if (entry.isFile() && /\.(json|csv)$/i.test(entry.name)) {
      files.push({ absolutePath, relativePath });
    }
  }
  return files;
}

async function main() {
  await initStore();

  const files = [
    ...collectFiles(STORE_ROOT).map(file => ({
      ...file,
      documentPath: file.relativePath,
    })),
    ...collectFiles(path.join(ROOT, 'data', 'seed'), 'seed').map(file => ({
      ...file,
      documentPath: `sample-assets/${file.relativePath}`,
    })),
    ...(INCLUDE_SOURCE
      ? collectFiles(path.join(ROOT, 'data', 'source-pdf'), 'source-pdf').map(file => ({
          ...file,
          documentPath: `sample-assets/${file.relativePath}`,
        }))
      : []),
  ];

  files.sort((a, b) => {
    const aIsReportMetadata = /^reports\/[^/]+\/report\.json$/.test(a.documentPath);
    const bIsReportMetadata = /^reports\/[^/]+\/report\.json$/.test(b.documentPath);
    return Number(bIsReportMetadata) - Number(aIsReportMetadata);
  });

  for (const file of files) {
    const content = fs.readFileSync(file.absolutePath, 'utf8');
    const value = path.extname(file.absolutePath).toLowerCase() === '.json'
      ? JSON.parse(content)
      : content;
    await writeJSON(file.documentPath, value);
  }

  await removeLegacyReportDocuments();
  console.log(`Migrated ${files.length} files into BigQuery report and document tables${INCLUDE_SOURCE ? ' (including source CSVs)' : ''}.`);
}

main().catch(error => {
  if (/Could not load (the )?default credentials/i.test(error.message)) {
    console.error(
      'No Google Application Default Credentials found. On Windows, install the Google Cloud CLI, ' +
      'then run `gcloud auth application-default login` and retry.'
    );
  }
  console.error('BigQuery migration failed:', error.message);
  process.exitCode = 1;
});

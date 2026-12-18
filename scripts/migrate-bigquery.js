#!/usr/bin/env node
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (!process.env.BIGQUERY_PROJECT_ID) {
  throw new Error('Set BIGQUERY_PROJECT_ID in .env before migrating.');
}

process.env.DATA_BACKEND = 'bigquery';
const { initStore, writeJSON, writeSampleAsset } = await import('../server/lib/store.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORE_ROOT = path.join(ROOT, 'data', 'store');
const INCLUDE_SOURCE = process.argv.includes('--include-source');
const ASSETS_ONLY = process.argv.includes('--assets-only');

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

function assetRecord(file, group) {
  const extension = path.extname(file.absolutePath).toLowerCase();
  return {
    group,
    name: path.basename(file.absolutePath, extension),
    format: extension.slice(1),
    absolutePath: file.absolutePath,
  };
}

async function main() {
  await initStore();

  const files = (ASSETS_ONLY ? [] : collectFiles(STORE_ROOT)).map(file => ({
    ...file,
    storeKey: file.relativePath,
  }));

  files.sort((a, b) => {
    const aIsReportMetadata = /^reports\/[^/]+\/report\.json$/.test(a.storeKey);
    const bIsReportMetadata = /^reports\/[^/]+\/report\.json$/.test(b.storeKey);
    return Number(bIsReportMetadata) - Number(aIsReportMetadata);
  });

  for (const file of files) {
    const content = fs.readFileSync(file.absolutePath, 'utf8');
    const value = path.extname(file.absolutePath).toLowerCase() === '.json'
      ? JSON.parse(content)
      : content;
    await writeJSON(file.storeKey, value);
  }

  const assets = [
    ...collectFiles(path.join(ROOT, 'data', 'seed')).map(file => assetRecord(file, 'seed')),
    ...(INCLUDE_SOURCE
      ? collectFiles(path.join(ROOT, 'data', 'source-pdf')).map(file => assetRecord(file, 'source_report'))
      : []),
  ];
  for (const asset of assets) {
    const content = fs.readFileSync(asset.absolutePath, 'utf8');
    const value = asset.format === 'json' ? JSON.parse(content) : content;
    await writeSampleAsset(asset.group, asset.name, asset.format, value);
  }

  console.log(`Migrated ${files.length} client/report files and ${assets.length} sample assets into BigQuery${INCLUDE_SOURCE ? ' (including source CSVs)' : ''}${ASSETS_ONLY ? ' (assets only)' : ''}.`);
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

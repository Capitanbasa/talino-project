#!/usr/bin/env node
import 'dotenv/config';

if (!process.env.BIGQUERY_PROJECT_ID) {
  throw new Error('Set BIGQUERY_PROJECT_ID in .env before migrating.');
}

process.env.DATA_BACKEND = 'bigquery';
const { initStore, migrateLegacyBigQueryData } = await import('../server/lib/store.js');

async function main() {
  await initStore();
  const counts = await migrateLegacyBigQueryData();
  console.log('Copied existing BigQuery data into business tables:', counts);
  console.log('Legacy documents and report_documents tables were retained as backups.');
}

main().catch(error => {
  console.error('BigQuery schema migration failed:', error.message);
  process.exitCode = 1;
});

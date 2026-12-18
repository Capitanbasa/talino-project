import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseStoreKey } from './store.js';

test('maps client profiles to client business keys', () => {
  assert.deepEqual(parseStoreKey('clients/zyn.json'), {
    kind: 'client',
    clientSlug: 'zyn',
  });
});

test('maps report metadata and sections to report business keys', () => {
  assert.deepEqual(parseStoreKey('reports\\rpt-campaign-demo\\report.json'), {
    kind: 'report',
    reportId: 'rpt-campaign-demo',
  });
  assert.deepEqual(parseStoreKey('reports/rpt-campaign-demo/ai_summaries.json'), {
    kind: 'report_data',
    reportId: 'rpt-campaign-demo',
    dataType: 'ai_summaries',
  });
});

test('rejects unsupported and nested store keys', () => {
  assert.throws(() => parseStoreKey('sample-assets/seed/mentions.json'), /Unsupported store key/);
  assert.throws(() => parseStoreKey('reports/../report.json'), /Invalid store key/);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GeminiProvider } from './gemini.js';

test('uses AI_MODEL when no model is passed to the provider', () => {
  const originalModel = process.env.AI_MODEL;
  process.env.AI_MODEL = 'gemini-configured-test-model';

  try {
    assert.equal(new GeminiProvider('test-key').model, process.env.AI_MODEL);
  } finally {
    if (originalModel === undefined) delete process.env.AI_MODEL;
    else process.env.AI_MODEL = originalModel;
  }
});

test('includes Gemini response details after retryable failures', async () => {
  const originalFetch = globalThis.fetch;
  const originalSetTimeout = globalThis.setTimeout;
  const originalWarn = console.warn;
  let calls = 0;

  globalThis.fetch = async () => {
    calls++;
    return new Response(JSON.stringify({
      error: { message: 'The model is temporarily overloaded.' },
    }), { status: 503 });
  };
  globalThis.setTimeout = callback => {
    queueMicrotask(callback);
    return 0;
  };
  console.warn = () => {};

  try {
    await assert.rejects(
      new GeminiProvider('test-key').writeSummary('system', 'user'),
      /\[gemini\] HTTP 503: The model is temporarily overloaded\./,
    );
    assert.equal(calls, 4);
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.setTimeout = originalSetTimeout;
    console.warn = originalWarn;
  }
});

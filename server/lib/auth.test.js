import assert from 'node:assert/strict';
import test from 'node:test';

process.env.SESSION_SECRET = 'test-session-signing-secret-with-32-bytes-minimum';
const { canAccessClient, createSessionToken, verifySessionToken } = await import('./auth.js');

test('session tokens validate and expire', () => {
  const now = 1_800_000_000_000;
  const token = createSessionToken({ username: 'account@example.com', sessionVersion: 1 }, now);

  assert.deepEqual(verifySessionToken(token, now), { username: 'account@example.com', sessionVersion: 1 });
  assert.equal(verifySessionToken(token, now + 8 * 60 * 60 * 1000), null);
});

test('session tokens reject tampering', () => {
  const token = createSessionToken({ username: 'admin', sessionVersion: 1 });
  const [payload, signature] = token.split('.');

  assert.equal(verifySessionToken(`${payload}.${signature === 'A' ? 'B' : 'A'}`), null);
});

test('client users are limited to their assigned client', () => {
  const user = { role: 'client', client_slug: 'zyn' };

  assert.equal(canAccessClient(user, 'zyn'), true);
  assert.equal(canAccessClient(user, 'other'), false);
  assert.equal(canAccessClient({ role: 'admin' }, 'other'), true);
});

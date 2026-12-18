import { BigQuery } from '@google-cloud/bigquery';
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { ensureClientProfile } from './store.js';

const scrypt = promisify(scryptCallback);
const SESSION_COOKIE = 'talino_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const USER_CACHE_TTL_MS = 30_000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const PASSWORD_BYTES = 64;
const DUMMY_SALT = Buffer.alloc(16, 0x5a);
const DUMMY_HASH = Buffer.alloc(PASSWORD_BYTES);
const userCache = new Map();
const loginAttempts = new Map();

let bigquery;
let tableName;

export class AccountManagementError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'AccountManagementError';
    this.statusCode = statusCode;
  }
}

export async function initUserStore() {
  const projectId = process.env.BIGQUERY_PROJECT_ID;
  const datasetId = process.env.BIGQUERY_DATASET || 'talino_samples';
  const location = process.env.BIGQUERY_LOCATION || 'asia-southeast1';
  if (!projectId) throw new Error('BIGQUERY_PROJECT_ID is required for BigQuery user accounts.');
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)) {
    throw new Error('BIGQUERY_PROJECT_ID must be a valid Google Cloud project ID.');
  }
  if (!/^[A-Za-z0-9_]+$/.test(datasetId)) {
    throw new Error('BIGQUERY_DATASET may contain only letters, numbers, and underscores.');
  }

  bigquery = new BigQuery({ projectId });
  const dataset = bigquery.dataset(datasetId);
  const [datasetExists] = await dataset.exists();
  if (!datasetExists) await dataset.create({ location });

  const table = dataset.table('auth_users');
  const [tableExists] = await table.exists();
  if (!tableExists) {
    await table.create({
      schema: [
        { name: 'username', type: 'STRING', mode: 'REQUIRED' },
        { name: 'password_salt', type: 'STRING', mode: 'REQUIRED' },
        { name: 'password_hash', type: 'STRING', mode: 'REQUIRED' },
        { name: 'role', type: 'STRING', mode: 'REQUIRED' },
        { name: 'client_slug', type: 'STRING', mode: 'NULLABLE' },
        { name: 'is_active', type: 'BOOLEAN', mode: 'REQUIRED' },
        { name: 'auth_version', type: 'INT64', mode: 'REQUIRED' },
        { name: 'created_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
        { name: 'updated_at', type: 'TIMESTAMP', mode: 'REQUIRED' },
      ],
    });
  }

  tableName = `\`${projectId}.${datasetId}.auth_users\``;
}

export function validateSessionSecret() {
  const secret = process.env.SESSION_SECRET || '';
  if (Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 bytes. Generate a random secret and add it to .env.');
  }
}

export async function addUser({ username, password, role, clientSlug = null }) {
  const normalizedUsername = normalizeUsername(username);
  validateAccount(normalizedUsername, role, clientSlug);
  validatePassword(password);

  const existing = await findUser(normalizedUsername);
  if (existing) throw new AccountManagementError(`User "${normalizedUsername}" already exists.`, 409);

  if (role === 'client') await ensureClientProfile(clientSlug);

  const passwordSalt = randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(password, passwordSalt);
  const clientSlugExpression = role === 'admin' ? 'CAST(NULL AS STRING)' : '@client_slug';
  await bigquery.query({
    query: `
      INSERT INTO ${tableName}
        (username, password_salt, password_hash, role, client_slug, is_active, auth_version, created_at, updated_at)
      VALUES
        (@username, @password_salt, @password_hash, @role, ${clientSlugExpression}, TRUE, 1, CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP())
    `,
    params: {
      username: normalizedUsername,
      password_salt: passwordSalt,
      password_hash: passwordHash,
      role,
      ...(role === 'client' ? { client_slug: clientSlug } : {}),
    },
  });
  userCache.delete(normalizedUsername);
  return { username: normalizedUsername, role, client_slug: role === 'admin' ? null : clientSlug };
}

export async function listUsers() {
  const [rows] = await bigquery.query({
    query: `
      SELECT username, role, client_slug, is_active, created_at, updated_at
      FROM ${tableName}
      ORDER BY username
    `,
  });
  return rows.map(user => ({
    username: user.username,
    role: user.role,
    client_slug: user.client_slug || null,
    is_active: user.is_active,
    created_at: user.created_at,
    updated_at: user.updated_at,
  }));
}

export async function updateUser(username, changes = {}) {
  const currentUsername = normalizeUsername(username);
  const existing = await findUser(currentUsername);
  if (!existing) throw new AccountManagementError(`User "${currentUsername}" does not exist.`, 404);

  const nextUsername = normalizeUsername(changes.username ?? existing.username);
  const nextRole = changes.role ?? existing.role;
  const nextIsActive = changes.isActive ?? existing.is_active;
  const nextClientSlug = nextRole === 'admin'
    ? null
    : changes.clientSlug ?? existing.client_slug;
  if (typeof nextIsActive !== 'boolean') {
    throw new AccountManagementError('Account status must be active or inactive.');
  }
  validateAccount(nextUsername, nextRole, nextClientSlug);

  if (nextUsername !== currentUsername && await findUser(nextUsername)) {
    throw new AccountManagementError(`User "${nextUsername}" already exists.`, 409);
  }
  await ensureActiveAdminRemains(existing, nextRole, nextIsActive);

  const clientSlugExpression = nextRole === 'admin' ? 'CAST(NULL AS STRING)' : '@client_slug';
  await bigquery.query({
    query: `
      UPDATE ${tableName}
      SET username = @new_username,
          role = @role,
          client_slug = ${clientSlugExpression},
          is_active = @is_active,
          auth_version = auth_version + 1,
          updated_at = CURRENT_TIMESTAMP()
      WHERE username = @current_username
    `,
    params: {
      current_username: currentUsername,
      new_username: nextUsername,
      role: nextRole,
      is_active: nextIsActive,
      ...(nextRole === 'client' ? { client_slug: nextClientSlug } : {}),
    },
  });
  userCache.delete(currentUsername);
  userCache.delete(nextUsername);
  return { username: nextUsername, role: nextRole, client_slug: nextClientSlug };
}

export async function deleteUser(username, actorUsername) {
  const normalizedUsername = normalizeUsername(username);
  if (normalizedUsername === normalizeUsername(actorUsername)) {
    throw new AccountManagementError('You cannot delete your own account.');
  }

  const existing = await findUser(normalizedUsername);
  if (!existing) throw new AccountManagementError(`User "${normalizedUsername}" does not exist.`, 404);
  await ensureActiveAdminRemains(existing, null, false);

  await bigquery.query({
    query: `DELETE FROM ${tableName} WHERE username = @username`,
    params: { username: normalizedUsername },
  });
  userCache.delete(normalizedUsername);
}

export async function setUserActive(username, isActive) {
  const normalizedUsername = normalizeUsername(username);
  const existing = await findUser(normalizedUsername);
  if (!existing) throw new AccountManagementError(`User "${normalizedUsername}" does not exist.`, 404);
  await ensureActiveAdminRemains(existing, existing.role, isActive);

  await bigquery.query({
    query: `
      UPDATE ${tableName}
      SET is_active = @is_active,
          auth_version = auth_version + 1,
          updated_at = CURRENT_TIMESTAMP()
      WHERE username = @username
    `,
    params: { username: normalizedUsername, is_active: isActive },
  });
  userCache.delete(normalizedUsername);
}

export async function resetUserPassword(username, password) {
  const normalizedUsername = normalizeUsername(username);
  const existing = await findUser(normalizedUsername);
  if (!existing) throw new AccountManagementError(`User "${normalizedUsername}" does not exist.`, 404);
  validatePassword(password);

  const passwordSalt = randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(password, passwordSalt);
  await bigquery.query({
    query: `
      UPDATE ${tableName}
      SET password_salt = @password_salt,
          password_hash = @password_hash,
          auth_version = auth_version + 1,
          updated_at = CURRENT_TIMESTAMP()
      WHERE username = @username
    `,
    params: {
      username: normalizedUsername,
      password_salt: passwordSalt,
      password_hash: passwordHash,
    },
  });
  userCache.delete(normalizedUsername);
}

export async function authenticateCredentials(username, password) {
  const normalizedUsername = normalizeUsername(username);
  const usableUsername = /^[a-z0-9._@+-]{1,254}$/.test(normalizedUsername);
  const user = usableUsername ? await findUser(normalizedUsername) : null;
  const suppliedPassword = typeof password === 'string' && Buffer.byteLength(password, 'utf8') <= 1024
    ? password
    : '';
  const salt = user?.password_salt || DUMMY_SALT.toString('hex');
  const expectedHash = user?.password_hash
    ? Buffer.from(user.password_hash, 'hex')
    : DUMMY_HASH;
  const actualHash = await scrypt(suppliedPassword, Buffer.from(salt, 'hex'), PASSWORD_BYTES);
  const matches = expectedHash.length === actualHash.length && timingSafeEqual(expectedHash, actualHash);

  if (!user || !user.is_active || !matches) return null;
  userCache.set(normalizedUsername, { user, checkedAt: Date.now() });
  return { ...publicUser(user), sessionVersion: Number(user.auth_version) };
}

export function canAccessClient(user, clientSlug) {
  return user?.role === 'admin' || (user?.role === 'client' && user.client_slug === clientSlug);
}

export function createSessionToken(user, now = Date.now()) {
  validateSessionSecret();
  const payload = {
    sub: user.username,
    ver: user.sessionVersion,
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token, now = Date.now()) {
  if (typeof token !== 'string') return null;
  const [encoded, suppliedSignature, extra] = token.split('.');
  if (!encoded || !suppliedSignature || extra !== undefined) return null;

  const expectedSignature = Buffer.from(sign(encoded), 'base64url');
  const actualSignature = Buffer.from(suppliedSignature, 'base64url');
  if (actualSignature.length !== expectedSignature.length ||
      !timingSafeEqual(actualSignature, expectedSignature)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (typeof payload.sub !== 'string' ||
        typeof payload.ver !== 'number' ||
        typeof payload.exp !== 'number' ||
        payload.exp <= Math.floor(now / 1000)) return null;
    return { username: payload.sub, sessionVersion: payload.ver };
  } catch {
    return null;
  }
}

export function setSessionCookie(res, req, user) {
  const token = createSessionToken(user);
  const secure = req.secure || req.get('x-forwarded-proto') === 'https' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`
  );
}

export function clearSessionCookie(res, req) {
  const secure = req.secure || req.get('x-forwarded-proto') === 'https' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`
  );
}

export async function requireAuthentication(req, res, next) {
  try {
    const token = readCookie(req.headers.cookie, SESSION_COOKIE);
    const session = verifySessionToken(token);
    const user = session ? await getCachedUser(session.username) : null;
    if (!user ||
        !user.is_active ||
        !['admin', 'client'].includes(user.role) ||
        session.sessionVersion !== Number(user.auth_version) ||
        (user.role === 'client' && !user.client_slug)) {
      clearSessionCookie(res, req);
      return res.status(401).json({ error: 'Sign in to continue.' });
    }

    req.user = publicUser(user);
    next();
  } catch (error) {
    next(error);
  }
}

export function checkLoginRateLimit(key) {
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (!record || now - record.startedAt >= LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (record.count >= LOGIN_MAX_ATTEMPTS) return false;
  record.count += 1;
  return true;
}

export function clearLoginRateLimit(key) {
  loginAttempts.delete(key);
}

async function getCachedUser(username) {
  const cached = userCache.get(username);
  if (cached && Date.now() - cached.checkedAt < USER_CACHE_TTL_MS) return cached.user;
  const user = await findUser(username);
  userCache.set(username, { user, checkedAt: Date.now() });
  return user;
}

async function findUser(username) {
  const [rows] = await bigquery.query({
    query: `
      SELECT username, password_salt, password_hash, role, client_slug, is_active, auth_version
      FROM ${tableName}
      WHERE username = @username
      LIMIT 1
    `,
    params: { username },
  });
  return rows[0] || null;
}

async function hashPassword(password, salt) {
  return (await scrypt(password, Buffer.from(salt, 'hex'), PASSWORD_BYTES)).toString('hex');
}

function validateAccount(username, role, clientSlug) {
  if (!/^[a-z0-9._@+-]{1,254}$/.test(username)) {
    throw new AccountManagementError('Username may contain letters, numbers, and . _ @ + - characters.');
  }
  if (role !== 'admin' && role !== 'client') {
    throw new AccountManagementError('Role must be "admin" or "client".');
  }
  if (role === 'client' && !/^[a-z0-9][a-z0-9_-]{0,62}$/.test(clientSlug || '')) {
    throw new AccountManagementError('Client users need a valid client slug.');
  }
}

function validatePassword(password) {
  if (typeof password !== 'string' ||
      Buffer.byteLength(password, 'utf8') < 12 ||
      Buffer.byteLength(password, 'utf8') > 128) {
    throw new AccountManagementError('Password must be between 12 and 128 bytes.');
  }
}

async function ensureActiveAdminRemains(existing, nextRole, nextIsActive) {
  if (existing.role !== 'admin' || !existing.is_active ||
      (nextRole === 'admin' && nextIsActive)) return;

  const [rows] = await bigquery.query({
    query: `
      SELECT COUNT(*) AS active_admins
      FROM ${tableName}
      WHERE role = 'admin' AND is_active = TRUE AND username != @username
    `,
    params: { username: existing.username },
  });
  if (Number(rows[0]?.active_admins || 0) === 0) {
    throw new AccountManagementError('The last active admin account cannot be disabled, demoted, or deleted.', 409);
  }
}

function normalizeUsername(username) {
  return typeof username === 'string' ? username.trim().toLowerCase() : '';
}

function publicUser(user) {
  return {
    username: user.username,
    role: user.role,
    client_slug: user.client_slug || null,
  };
}

function sign(encoded) {
  validateSessionSecret();
  return createHmac('sha256', process.env.SESSION_SECRET).update(encoded).digest('base64url');
}

function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) {
      try {
        return decodeURIComponent(value.join('='));
      } catch {
        return null;
      }
    }
  }
  return null;
}

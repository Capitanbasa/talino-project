let currentUser = null;

export function isAuthenticated() {
  return currentUser !== null;
}

export function isAdmin() {
  return currentUser?.role === 'admin';
}

export function getCurrentUser() {
  return currentUser;
}

export async function refreshAuthentication() {
  const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
  if (response.status === 401) {
    currentUser = null;
    return null;
  }
  if (!response.ok) throw new Error(`Authentication check failed (${response.status}).`);

  const { user } = await response.json();
  currentUser = user;
  return user;
}

export async function login(username, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ username, password }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Unable to sign in.');
  currentUser = body.user;
  return currentUser;
}

export async function logout() {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error(`Sign-out failed (${response.status}).`);
  currentUser = null;
  window.location.hash = '/login';
}

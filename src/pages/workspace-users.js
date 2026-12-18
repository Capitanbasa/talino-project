import {
  changeUserPassword,
  createUser,
  deleteUser,
  getClients,
  getUsers,
  updateUser,
} from '../lib/api.js';
import { getCurrentUser, logout } from '../lib/auth.js';
import { card } from '../components/ui.js';
import { icon } from '../lib/icons.js';

const FIELD_CLASS = 'mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10';

export async function renderUserManagement(main) {
  main.innerHTML = `
    <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header class="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <a href="#/workspace" class="text-sm text-ink-muted hover:text-brand-primary">← Workspace</a>
          <h1 class="mt-3 font-display text-3xl font-bold text-ink">User management</h1>
          <p class="mt-1 text-sm text-ink-muted">Add, edit, disable, or remove accounts and reset passwords.</p>
        </div>
        <button id="show-add-user" type="button" class="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2.5 text-sm font-semibold text-[#042a2c] shadow-sm">
          ${icon.users} Add user
        </button>
      </header>

      <p id="user-management-message" class="mb-4 hidden rounded-xl border px-4 py-3 text-sm" role="status"></p>

      <section id="create-user-panel" class="mb-6 hidden">
        ${card(`
          <form id="create-user-form" class="space-y-4 p-5">
            <div class="flex items-center justify-between gap-3">
              <h2 class="font-display text-lg font-semibold text-ink">New account</h2>
              <button id="cancel-create-user" type="button" class="rounded-lg p-2 text-ink-muted hover:bg-surface-alt" aria-label="Close">${icon.x}</button>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block text-sm font-medium text-ink">Username
                <input name="username" type="text" autocomplete="username" required maxlength="254" class="${FIELD_CLASS}" />
              </label>
              <label class="block text-sm font-medium text-ink">Role
                <select name="role" class="${FIELD_CLASS}">
                  <option value="client" selected>Client</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label data-client-field class="block text-sm font-medium text-ink">Client slug
                <input name="client_slug" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="63" pattern="[a-z0-9][a-z0-9_-]{0,62}" placeholder="e.g. zyn" class="${FIELD_CLASS}" required />
                <span class="mt-1 block text-xs text-ink-muted">A missing client profile is created in BigQuery using this slug as its initial name.</span>
              </label>
              <label class="block text-sm font-medium text-ink">Password
                <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${FIELD_CLASS}" />
              </label>
              <label class="block text-sm font-medium text-ink">Confirm password
                <input name="confirm_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${FIELD_CLASS}" />
              </label>
            </div>
            <p class="text-xs text-ink-muted">Passwords must be at least 12 characters. Client accounts can access only their assigned client.</p>
            <p data-form-error class="hidden text-sm text-negative" role="alert"></p>
            <button type="submit" class="rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2.5 text-sm font-semibold text-[#042a2c]">Create account</button>
          </form>
        `)}
      </section>

      <div id="user-list" class="space-y-3">
        <div class="flex items-center justify-center py-12">
          <div class="h-8 w-8 animate-spin rounded-full border-2 border-accent-violet/30 border-t-accent-violet"></div>
        </div>
      </div>

      <div id="user-dialog-root"></div>
    </div>`;

  const userList = main.querySelector('#user-list');
  const message = main.querySelector('#user-management-message');
  const createPanel = main.querySelector('#create-user-panel');
  const createForm = main.querySelector('#create-user-form');
  const createRole = createForm.elements.role;
  const createClientField = createForm.querySelector('[data-client-field]');
  const createClientSlug = createForm.elements.client_slug;
  const currentUser = getCurrentUser();
  let clients = [];

  const setMessage = (text, isError = false) => {
    message.textContent = text;
    message.className = `mb-4 rounded-xl border px-4 py-3 text-sm ${isError
      ? 'border-negative/25 bg-negative/5 text-negative'
      : 'border-positive/25 bg-positive/5 text-positive'}`;
  };

  const clearMessage = () => {
    message.textContent = '';
    message.className = 'mb-4 hidden rounded-xl border px-4 py-3 text-sm';
  };

  const syncCreateRole = () => {
    const isClient = createRole.value === 'client';
    createClientField.classList.toggle('hidden', !isClient);
    createClientSlug.required = isClient;
  };

  function renderRows(users) {
    if (users.length === 0) {
      userList.innerHTML = card(`
        <div class="px-5 py-12 text-center">
          <span class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-accent-violet/10 text-accent-violet [&_svg]:h-6 [&_svg]:w-6">${icon.users}</span>
          <p class="text-sm text-ink-muted">No user accounts yet.</p>
        </div>`);
      return;
    }

    const clientNames = Object.fromEntries(clients.map(client => [client.slug, client.name]));
    userList.innerHTML = users.map(user => {
      const isSelf = user.username === currentUser?.username;
      const accountLabel = user.role === 'client'
        ? `Client · ${escapeHTML(clientNames[user.client_slug] || user.client_slug || 'Unassigned')}`
        : 'Admin';
      const status = user.is_active
        ? '<span class="rounded-full bg-positive/10 px-2.5 py-1 text-xs font-medium text-positive">Active</span>'
        : '<span class="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-muted">Disabled</span>';
      return card(`
        <article class="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="font-semibold text-ink">${escapeHTML(user.username)}</h2>
              ${status}
              ${isSelf ? '<span class="text-xs text-ink-faint">You</span>' : ''}
            </div>
            <p class="mt-1 text-sm text-ink-muted">${accountLabel}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-action="edit" data-username="${escapeHTML(user.username)}" ${isSelf ? 'disabled title="Another admin must edit your account details."' : ''} class="rounded-lg border border-border px-3 py-2 text-xs font-medium text-ink hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40">Edit</button>
            <button type="button" data-action="password" data-username="${escapeHTML(user.username)}" class="rounded-lg border border-border px-3 py-2 text-xs font-medium text-ink hover:bg-surface-alt">Change password</button>
            <button type="button" data-action="delete" data-username="${escapeHTML(user.username)}" ${isSelf ? 'disabled title="You cannot delete your own account."' : ''} class="rounded-lg border border-negative/25 px-3 py-2 text-xs font-medium text-negative hover:bg-negative/5 disabled:cursor-not-allowed disabled:opacity-40">Delete</button>
          </div>
        </article>`);
    }).join('');

    userList.querySelectorAll('[data-action]').forEach(button => {
      button.addEventListener('click', () => {
        const user = users.find(item => item.username === button.dataset.username);
        if (!user) return;
        if (button.dataset.action === 'edit') openEditDialog(user);
        if (button.dataset.action === 'password') openPasswordDialog(user);
        if (button.dataset.action === 'delete') removeAccount(user);
      });
    });
  }

  function fillClientOptions(select, selectedSlug = '') {
    select.innerHTML = `
      <option value="">Select a client</option>
      ${clients.map(client => `<option value="${escapeHTML(client.slug)}">${escapeHTML(client.name)} (${escapeHTML(client.slug)})</option>`).join('')}`;
    select.value = selectedSlug;
  }

  function attachRoleVisibility(form) {
    const role = form.elements.role;
    const clientField = form.querySelector('[data-client-field]');
    const clientSelect = form.elements.client_slug;
    const sync = () => {
      const isClient = role.value === 'client';
      clientField.classList.toggle('hidden', !isClient);
      clientSelect.required = isClient;
    };
    role.addEventListener('change', sync);
    sync();
  }

  async function reload() {
    clearMessage();
    const [users, clientRows] = await Promise.all([getUsers(), getClients()]);
    clients = clientRows;
    renderRows(users);
  }

  function closeDialog() {
    main.querySelector('#user-dialog-root').innerHTML = '';
  }

  function openDialog(title, body, setup) {
    const root = main.querySelector('#user-dialog-root');
    root.innerHTML = `
      <div class="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" data-dialog-backdrop>
        <section role="dialog" aria-modal="true" aria-labelledby="user-dialog-title" class="w-full max-w-lg rounded-2xl border border-border bg-surface-raised p-5 shadow-2xl">
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 id="user-dialog-title" class="font-display text-xl font-semibold text-ink">${escapeHTML(title)}</h2>
            <button type="button" data-dialog-close class="rounded-lg p-2 text-ink-muted hover:bg-surface-alt" aria-label="Close">${icon.x}</button>
          </div>
          ${body}
        </section>
      </div>`;
    root.querySelector('[data-dialog-close]').addEventListener('click', closeDialog);
    root.querySelector('[data-dialog-backdrop]').addEventListener('click', event => {
      if (event.target === event.currentTarget) closeDialog();
    });
    setup(root);
    root.querySelector('input, select, button')?.focus();
  }

  function openEditDialog(user) {
    openDialog('Edit account', `
      <form id="edit-user-form" class="space-y-4">
        <label class="block text-sm font-medium text-ink">Username
          <input name="username" type="text" required maxlength="254" class="${FIELD_CLASS}" value="${escapeHTML(user.username)}" />
        </label>
        <label class="block text-sm font-medium text-ink">Role
          <select name="role" class="${FIELD_CLASS}">
            <option value="client">Client</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label data-client-field class="block text-sm font-medium text-ink">Client
          <select name="client_slug" class="${FIELD_CLASS}" required></select>
        </label>
        <label class="flex items-center gap-3 text-sm font-medium text-ink">
          <input name="is_active" type="checkbox" class="h-4 w-4 accent-brand-primary" />
          Account active
        </label>
        <p data-form-error class="hidden text-sm text-negative" role="alert"></p>
        <div class="flex justify-end gap-2">
          <button type="button" data-dialog-close class="rounded-xl border border-border px-4 py-2 text-sm text-ink hover:bg-surface-alt">Cancel</button>
          <button type="submit" class="rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2 text-sm font-semibold text-[#042a2c]">Save changes</button>
        </div>
      </form>
    `, root => {
      const form = root.querySelector('#edit-user-form');
      form.elements.role.value = user.role;
      form.elements.is_active.checked = user.is_active;
      fillClientOptions(form.elements.client_slug, user.client_slug || '');
      attachRoleVisibility(form);
      form.querySelector('[data-dialog-close]').addEventListener('click', closeDialog);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const error = form.querySelector('[data-form-error]');
        error.classList.add('hidden');
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          await updateUser(user.username, {
            username: form.elements.username.value,
            role: form.elements.role.value,
            client_slug: form.elements.role.value === 'client' ? form.elements.client_slug.value : null,
            is_active: form.elements.is_active.checked,
          });
          closeDialog();
          await reload();
          setMessage(`Updated "${form.elements.username.value.trim()}".`);
        } catch (err) {
          error.textContent = err.message;
          error.classList.remove('hidden');
        } finally {
          submit.disabled = false;
        }
      });
    });
  }

  function openPasswordDialog(user) {
    openDialog(`Change password · ${user.username}`, `
      <form id="password-user-form" class="space-y-4">
        <p class="text-sm text-ink-muted">Password must be between 12 and 128 bytes. This will sign the user out of existing sessions.</p>
        <label class="block text-sm font-medium text-ink">New password
          <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${FIELD_CLASS}" />
        </label>
        <label class="block text-sm font-medium text-ink">Confirm new password
          <input name="confirm_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${FIELD_CLASS}" />
        </label>
        <p data-form-error class="hidden text-sm text-negative" role="alert"></p>
        <div class="flex justify-end gap-2">
          <button type="button" data-dialog-close class="rounded-xl border border-border px-4 py-2 text-sm text-ink hover:bg-surface-alt">Cancel</button>
          <button type="submit" class="rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2 text-sm font-semibold text-[#042a2c]">Change password</button>
        </div>
      </form>
    `, root => {
      const form = root.querySelector('#password-user-form');
      form.querySelector('[data-dialog-close]').addEventListener('click', closeDialog);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const error = form.querySelector('[data-form-error]');
        error.classList.add('hidden');
        const password = form.elements.password.value;
        if (password !== form.elements.confirm_password.value) {
          error.textContent = 'Passwords do not match.';
          error.classList.remove('hidden');
          return;
        }
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          await changeUserPassword(user.username, password);
          closeDialog();
          if (user.username === currentUser?.username) {
            await logout();
            return;
          }
          await reload();
          setMessage(`Password changed for "${user.username}".`);
        } catch (err) {
          error.textContent = err.message;
          error.classList.remove('hidden');
        } finally {
          submit.disabled = false;
        }
      });
    });
  }

  async function removeAccount(user) {
    if (user.username === currentUser?.username) {
      setMessage('You cannot delete your own account.', true);
      return;
    }
    if (!window.confirm(`Permanently delete the account "${user.username}"?`)) return;
    try {
      await deleteUser(user.username);
      await reload();
      setMessage(`Deleted "${user.username}".`);
    } catch (err) {
      setMessage(err.message, true);
    }
  }

  main.querySelector('#show-add-user').addEventListener('click', () => {
    clearMessage();
    createPanel.classList.toggle('hidden');
    if (!createPanel.classList.contains('hidden')) createForm.elements.username.focus();
  });
  main.querySelector('#cancel-create-user').addEventListener('click', () => {
    createForm.reset();
    syncCreateRole();
    createPanel.classList.add('hidden');
  });
  createRole.addEventListener('change', syncCreateRole);
  createForm.addEventListener('submit', async event => {
    event.preventDefault();
    const error = createForm.querySelector('[data-form-error]');
    error.classList.add('hidden');
    const password = createForm.elements.password.value;
    if (password !== createForm.elements.confirm_password.value) {
      error.textContent = 'Passwords do not match.';
      error.classList.remove('hidden');
      return;
    }
    const submit = createForm.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const role = createRole.value;
      await createUser({
        username: createForm.elements.username.value,
        role,
        client_slug: role === 'client' ? createClientSlug.value : null,
        password,
      });
      createForm.reset();
      syncCreateRole();
      createPanel.classList.add('hidden');
      await reload();
      setMessage('Account created.');
    } catch (err) {
      error.textContent = err.message;
      error.classList.remove('hidden');
    } finally {
      submit.disabled = false;
    }
  });

  syncCreateRole();
  try {
    await reload();
  } catch (err) {
    userList.textContent = err.message;
  }
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

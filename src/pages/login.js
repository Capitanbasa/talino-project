import { assetUrl } from '../lib/asset.js';
import { icon } from '../lib/icons.js';
import { login } from '../lib/auth.js';
import { navigate } from '../lib/router.js';

export function renderLogin(main) {
  main.className = 'min-h-screen';
  main.innerHTML = `
    <div class="login-page relative min-h-screen overflow-hidden px-5 py-8 sm:grid sm:place-items-center">
      <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div class="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-brand-primary/20 blur-3xl"></div>
        <div class="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-accent-violet/15 blur-3xl"></div>
      </div>

      <section class="relative z-10 w-full max-w-md rounded-3xl border border-border/80 bg-surface-raised/95 p-6 shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-8" aria-labelledby="login-title">
        <div class="mb-8 flex items-center gap-3">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-brand-primary/25 to-accent-violet/20 ring-1 ring-border">
            <img src="${assetUrl('/assets/logos/talino-mark.svg')}" alt="" class="h-9 w-9 rounded-xl" />
          </span>
          <div>
            <p class="font-display text-lg font-bold text-gradient leading-tight">TALINO</p>
            <p class="text-xs uppercase tracking-[0.18em] text-ink-faint">Client Insights</p>
          </div>
        </div>

        <h1 id="login-title" class="font-display text-2xl font-bold text-ink sm:text-3xl">Welcome back</h1>
        <p class="mt-2 text-sm text-ink-muted">Sign in to access your reports and workspace.</p>

        <form id="login-form" class="mt-7 space-y-5" novalidate>
          <div>
            <label for="login-username" class="mb-2 block text-sm font-semibold text-ink">Username</label>
            <input id="login-username" name="username" type="text" autocomplete="username" required
              class="h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10"
              placeholder="Enter your username" />
          </div>

          <div>
            <div class="mb-2 flex items-center justify-between">
              <label for="login-password" class="text-sm font-semibold text-ink">Password</label>
            </div>
            <div class="relative">
              <input id="login-password" name="password" type="password" autocomplete="current-password" required
                class="h-12 w-full rounded-xl border border-border bg-surface px-4 pr-12 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10"
                placeholder="Enter your password" />
              <button id="toggle-password" type="button"
                class="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-faint transition hover:bg-surface-alt hover:text-ink"
                aria-label="Show password">
                ${icon.eye}
              </button>
            </div>
          </div>

          <p id="login-error" class="hidden rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative" role="alert"></p>

          <button type="submit"
            class="h-12 w-full rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-5 text-sm font-bold text-[#042a2c] shadow-lg shadow-brand-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-primary/25 disabled:cursor-not-allowed disabled:opacity-60">
            Sign in
          </button>
        </form>
      </section>
    </div>
  `;

  const form = main.querySelector('#login-form');
  const username = main.querySelector('#login-username');
  const password = main.querySelector('#login-password');
  const error = main.querySelector('#login-error');
  const toggle = main.querySelector('#toggle-password');

  toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.innerHTML = show ? icon.eyeOff : icon.eye;
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!username.value.trim() || !password.value) {
      error.textContent = 'Enter both your username and password.';
      error.classList.remove('hidden');
      return;
    }

    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      await login(username.value, password.value);
      error.classList.add('hidden');
      navigate('/');
    } catch (err) {
      error.textContent = err.message;
      error.classList.remove('hidden');
      password.select();
    } finally {
      submit.disabled = false;
    }
  });

  setTimeout(() => username.focus(), 0);
  return () => {};
}

/**
 * Main entry point — sets up router, sidebar, and brand variables.
 */

import { route, startRouter, navigate } from './lib/router.js';
import { renderSidebar } from './components/sidebar.js';
import { getClients } from './lib/api.js';
import { isAdmin, isAuthenticated, isStaticDemo, refreshAuthentication } from './lib/auth.js';

// ── Apply brand colors as CSS variables ──────────────────────────────────
async function applyBrandColors() {
  try {
    const clients = await getClients();
    if (clients.length > 0) {
      const client = clients[0];
      const root = document.documentElement;
      root.style.setProperty('--client-primary', client.brand_colors?.primary || '#00D4D4');
      root.style.setProperty('--client-secondary', client.brand_colors?.secondary || '#FF6B35');
    }
  } catch (e) {
    // Use defaults
  }
}

// ── Register routes ──────────────────────────────────────────────────────
// Home
route('/', async (main) => {
  const { renderHome } = await import('./pages/home.js');
  return renderHome(main);
});

// Report view
route('/report/:id', async (main, params) => {
  const { renderReport } = await import('./pages/report.js');
  return renderReport(main, params.id);
});

// Workspace home
route('/workspace', async (main) => {
  if (!isAdmin()) {
    navigate('/');
    return;
  }
  const { renderWorkspace } = await import('./pages/workspace.js');
  return renderWorkspace(main);
});

route('/workspace/users', async (main) => {
  if (!isAdmin() || isStaticDemo()) {
    navigate('/');
    return;
  }
  const { renderUserManagement } = await import('./pages/workspace-users.js');
  return renderUserManagement(main);
});

// Import wizard
route('/workspace/import', async (main) => {
  if (!isAdmin()) {
    navigate('/');
    return;
  }
  const { renderImport } = await import('./pages/workspace-import.js');
  return renderImport(main);
});

// Report workspace
route('/workspace/report/:id', async (main, params) => {
  if (!isAdmin()) {
    navigate('/');
    return;
  }
  const { renderWorkspaceReport } = await import('./pages/workspace-report.js');
  return renderWorkspaceReport(main, params.id);
});

// Review screen
route('/workspace/report/:id/review', async (main, params) => {
  if (!isAdmin()) {
    navigate('/');
    return;
  }
  const { renderReview } = await import('./pages/workspace-review.js');
  return renderReview(main, params.id);
});

// Login
route('/login', async (main) => {
  const { renderLogin } = await import('./pages/login.js');
  return renderLogin(main);
});

function syncAuthShell() {
  const app = document.getElementById('app');
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main');
  const path = window.location.hash.slice(1) || '/';

  if (!isAuthenticated()) {
    app.className = 'min-h-screen';
    sidebar.classList.add('hidden');
    main.className = 'min-h-screen';
    if (path !== '/login') {
      window.location.hash = '/login';
    }
  } else {
    if (!isAdmin() && path.startsWith('/workspace')) {
      window.location.hash = '/';
      return;
    }

    app.className = 'flex flex-col lg:flex-row min-h-screen';
    sidebar.classList.remove('hidden');
    main.className = 'main-canvas flex-1 min-w-0';
    if (path === '/login') {
      window.location.hash = '/';
    } else {
      renderSidebar();
    }
  }
}

// ── Initialize ───────────────────────────────────────────────────────────
async function init() {
  try {
    await refreshAuthentication();
  } catch (error) {
    console.error('Authentication check failed:', error);
  }
  if (isAuthenticated()) await applyBrandColors();
  window.addEventListener('hashchange', syncAuthShell);
  syncAuthShell();
  if (isAuthenticated()) renderSidebar();
  
  startRouter();
}

init();

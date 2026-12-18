import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.VITE_STATIC_DEMO === 'true') {
    throw new Error('VITE_STATIC_DEMO is unsupported; build the authenticated API client.');
  }

  return {
    // Vite dev and production builds default to the root; builds may use a sub-path.
    base: command === 'build' ? (process.env.BASE_PATH || '/') : '/',
    plugins: [tailwindcss()],
    server: {
      port: 5173,
      open: true,
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  };
});

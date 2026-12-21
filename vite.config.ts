import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc'; // Updated to use plugin-react-swc
import path from 'path';
import { execSync } from 'child_process';

// Build identity: bake the exact commit into the bundle so production can be
// verified byte-for-commit instead of guessed at. Silent staleness (the
// deployment-gap disease) becomes one curl away. Falls back cleanly in
// environments without git (CI always has it).
function buildCommit() {
  try {
    return execSync('git rev-parse --short=10 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'unknown';
  }
}

const commit = buildCommit();

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'build-identity-meta',
      apply: 'build',
      transformIndexHtml() {
        return [
          { tag: 'meta', attrs: { name: 'build-commit', content: commit }, injectTo: 'head' },
          // Static hosts (appwrite) can't set response headers, so the CSP travels
          // inside the HTML. script-src 'self' is the real XSS defense: injected
          // inline/event-handler scripts cannot execute. Verified against the
          // production bundle: zero inline scripts, zero inline handlers.
          // frame-ancestors is ignored in meta delivery — clickjacking protection
          // still needs platform header support.
          {
            tag: 'meta',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; manifest-src 'self'",
            },
            injectTo: 'head',
          },
        ];
      },
    },
  ],
  define: {
    __BUILD_COMMIT__: JSON.stringify(buildCommit()),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});

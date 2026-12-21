import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc'; // Updated to use plugin-react-swc
import path from 'path';
import { execSync } from 'child_process';

// Build identity: bake the exact commit into the bundle so production can be
// verified byte-for-commit instead of guessed at. Silent staleness (the
// deployment-gap disease) becomes one curl away. Dirty local builds are marked
// rather than masquerading as exact commits; falls back cleanly without git.
function buildCommit() {
  try {
    const sha = execSync('git rev-parse --short=10 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    const dirty = execSync('git status --porcelain', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return dirty ? `${sha}-dirty` : sha;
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
          { tag: 'meta', attrs: { name: 'build-commit', content: commit }, injectTo: 'head-prepend' },
          // Static hosts (appwrite) can't set response headers, so the CSP travels
          // inside the HTML. script-src 'self' is the real XSS defense: injected
          // inline/event-handler scripts cannot execute. Verified against the
          // production bundle: zero inline scripts, zero inline handlers.
          // frame-ancestors is ignored in meta delivery — clickjacking protection
          // still needs platform header support. connect-src is intentionally broad:
          // API Request Tester is a user-directed arbitrary HTTP client and SEO
          // Analyzer uses a public-page proxy, so self/Supabase-only connectivity
          // would disable core product surfaces before CORS could even decide.
          // The XSS boundary remains script-src 'self'; network breadth is a
          // product requirement here, not a fallback to unsafe-inline scripts.
          {
            tag: 'meta',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' http: https: ws: wss:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; manifest-src 'self'",
            },
            injectTo: 'head-prepend',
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

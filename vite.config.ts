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
      transformIndexHtml() {
        return [
          { tag: 'meta', attrs: { name: 'build-commit', content: commit }, injectTo: 'head' },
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

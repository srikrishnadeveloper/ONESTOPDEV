import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const appSource = readFileSync(join(root, 'src/App.tsx'), 'utf8');
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');

const paths = [...new Set([...appSource.matchAll(/path="(\/[^"]*)"/g)].map((m) => m[1]))];
const PRIVATE = new Set(['/login', '/profile', '/api-vault']);
const publicPaths = paths.filter((p) => !PRIVATE.has(p) && !p.startsWith('*'));

describe('sitemap route coverage', () => {
  it('includes every public static route exactly as routed', () => {
    const missing = publicPaths.filter((p) => !sitemap.includes(`onestopdev-hub.vercel.app${p}<`));
    expect(missing).toEqual([]);
  });

  it('keeps private/account routes out of the public sitemap', () => {
    for (const p of PRIVATE) {
      expect(sitemap).not.toContain(`onestopdev-hub.vercel.app${p}<`);
    }
  });
});

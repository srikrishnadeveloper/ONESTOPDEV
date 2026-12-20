import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p: string) => readFileSync(join(here, '../../..', p), 'utf8');

function routePaths(appSource: string): Set<string> {
  return new Set([...appSource.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]));
}

function expectKnownInternalLinks(source: string, routes: Set<string>, label: string) {
  const links = [
    ...source.matchAll(/link:\s*"(\/[^"]*)"/g),
    ...source.matchAll(/https:\/\/onestopdev-hub\.vercel\.app(\/[^\s`"'<>]*)/g),
  ];
  expect(links.length, `${label} should expose internal assistant links`).toBeGreaterThan(0);
  for (const match of links) {
    const path = match[1];
    expect(routes.has(path), `${label} links to missing route ${path}`).toBe(true);
  }
}

describe('assistant route integrity', () => {
  it('every internal quick-link and Gemini system-prompt route exists in the React router', () => {
    const routes = routePaths(read('src/App.tsx'));
    expect(routes.has('/tools/html-validator')).toBe(true);
    expect(routes.has('/tools/css-formatter')).toBe(true);
    expect(routes.has('/ai-hub')).toBe(true);

    expectKnownInternalLinks(read('src/types/chat.ts'), routes, 'quick links');
    expectKnownInternalLinks(read('supabase/functions/gemini-chat/index.ts'), routes, 'Gemini system prompt');
  });

  it('does not regress to the stale assistant route names', () => {
    const combined = read('src/types/chat.ts') + read('supabase/functions/gemini-chat/index.ts');
    expect(combined).not.toContain('/tools/html-formatter');
    expect(combined).not.toContain('/tools/css-beautifier');
    expect(combined).not.toContain('/ai-tools');
  });
});

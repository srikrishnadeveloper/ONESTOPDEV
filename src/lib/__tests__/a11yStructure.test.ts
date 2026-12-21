// Static source guards for the accessibility primitives the app ships.
// If a future edit removes the skip link or reduced-motion protection,
// these fail before it reaches the public mirror.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio, parseHexColor } from '../contrastCore';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p: string) => readFileSync(join(here, '../../..', p), 'utf8');

describe('accessibility structural pins', () => {
  it('skip-navigation link present in the app shell', () => {
    const app = read('src/layouts/MainLayout.tsx');
    expect(app).toMatch(/skip-link/);
    expect(app).toMatch(/#main-content/);
  });

  it('main landmark carries the skip target id', () => {
    const app = read('src/layouts/MainLayout.tsx');
    expect(app).toMatch(/id="main-content"/);
  });

  it('skip target is focusable — id without tabIndex strands activation on <body>', () => {
    // Production-proven on the storefront: an anchor target without
    // tabIndex={-1} never receives focus, stranding keyboard users.
    const layout = read('src/layouts/MainLayout.tsx');
    expect(layout).toMatch(/id="main-content"[^>]*tabIndex/);
  });

  it('skip-link focus styles exist in the stylesheet', () => {
    const css = read('src/index.css');
    expect(css).toMatch(/\.skip-link:focus-visible/);
  });

  it('reduced-motion protection present', () => {
    const css = read('src/index.css');
    expect(css).toMatch(/prefers-reduced-motion/);
  });

  it('button-generator default primary contrast meets WCAG AA', () => {
    const page = read('src/pages/ButtonGenerator.tsx');
    const match = /backgroundColor, setBackgroundColor\] = useState\("#([0-9a-fA-F]{6})"\)/.exec(page);
    expect(match).toBeTruthy();
    const ratio = contrastRatio(parseHexColor(match![1]), parseHexColor('ffffff'));
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('regex-tester raw inputs pin theme backgrounds in dark mode', () => {
    const page = read('src/pages/RegexTester.tsx');
    for (const id of ['pattern', 'testString']) {
      const input = new RegExp(`id="${id}"[\\s\\S]*?className="([^"]+)"`).exec(page);
      expect(input?.[1]).toContain('bg-background');
      expect(input?.[1]).toContain('text-foreground');
    }
    expect(page).toMatch(/aria-label="Regex flags"[\s\S]{0,500}bg-background/);
  });

  it('error boundary mounted at the app root', () => {
    const main = read('src/main.tsx');
    expect(main).toMatch(/ErrorBoundary/);
  });
});

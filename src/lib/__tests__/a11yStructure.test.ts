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

describe('heading-order structural pins', () => {
  it('login page renders an h1 — the only page-level heading anchor', () => {
    const login = read('src/pages/Login.tsx');
    expect(login).toMatch(/<h1[^>]*>Welcome to OneStopDev<\/h1>/);
  });

  it('footer brand is not a heading — branding is not document structure', () => {
    const footer = read('src/components/Footer.tsx');
    expect(footer).not.toMatch(/<h[1-6][^>]*>[\s\S]*?OneStopDev[\s\S]*?<\/h[1-6]>/);
  });

  it('footer section headings are h2 — peer sections independent of page content depth', () => {
    const footer = read('src/components/Footer.tsx');
    expect(footer).toMatch(/<h2[^>]*>Resources<\/h2>/);
    expect(footer).toMatch(/<h2[^>]*>Categories<\/h2>/);
    expect(footer).not.toMatch(/<h[3-6]/);
  });

  it('ai tool cards keep an unbroken h2 -> h3 chain', () => {
    const card = read('src/components/ai/AiToolCard.tsx');
    expect(card).toMatch(/<h2[^>]*>\{tool\.name\}<\/h2>/);
    expect(card).not.toMatch(/<h[4-6]/);
  });

  it('ai hub filter panel keeps h2/h3 order under the page h1', () => {
    const hub = read('src/pages/AiHub.tsx');
    expect(hub).toMatch(/<h2[^>]*>Filter Tools<\/h2>/);
    expect(hub).not.toMatch(/<h4/);
  });


  it('developer api cards use h2 directly under the page h1', () => {
    const page = read('src/pages/DeveloperApis.tsx');
    expect(page).toMatch(/<h2[^>]*>\{api\.name\}<\/h2>/);
    expect(page).toMatch(/<h2[^>]*>No APIs found<\/h2>/);
    expect(page).not.toMatch(/<h[3-6][^>]*>\{api\.name\}<\/h[3-6]>/);
  });

  it('developer perk cards use h2 and never fade text-bearing cards below contrast', () => {
    const page = read('src/pages/DevPerks.tsx');
    expect(page).toMatch(/<h2[^>]*>\{perk\.name\}<\/h2>/);
    expect(page).toMatch(/<h2[^>]*>No perks found<\/h2>/);
    expect(page).not.toMatch(/perk\.comingSoon \? "opacity-75"/);
  });
});

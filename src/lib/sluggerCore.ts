// GitHub heading anchor slugs over github-slugger — the exact algorithm
// GitHub uses for README/markdown anchor links. Reimplementation attempts
// differ on unicode, punctuation deduplication, and repeated-heading
// counters; this library is extracted from GitHub's own pipeline.

import Slugger from "github-slugger";

export interface SlugEntry {
  heading: string;
  slug: string;
}

export interface SlugResult {
  entries?: SlugEntry[];
  error?: string;
}

// Mirrors GitHub's behavior across a whole document: repeated headings get
// -1, -2 suffixes because the slugger instance is stateful.
export function slugifyMarkdownHeadings(markdown: string): SlugResult {
  if (!markdown.trim()) return { error: "Paste markdown with headings" };
  const slugger = new Slugger();
  const entries: SlugEntry[] = [];
  const lines = markdown.split("\n");
  const stripInline = (raw: string) =>
    raw
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
      .replace(/[*_`~]/g, "");
  // Fenced code blocks (``` or ~~~) are literal text in markdown — a `# foo`
  // line inside one is code, not a heading, and GitHub gives it no anchor.
  // Track fence state; the closing fence must use the same character.
  let fenceChar: string | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (fenceChar === null) {
        fenceChar = fenceMatch[1][0];
      } else if (fenceMatch[1][0] === fenceChar) {
        fenceChar = null;
      }
      continue;
    }
    if (fenceChar !== null) continue;
    // ATX headings: # through ######
    const m = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (m) {
      const text = stripInline(m[2]);
      entries.push({ heading: text, slug: slugger.slug(text) });
      continue;
    }
    // Setext headings (GitHub renders them too): text underlined with === or ---
    // === is h1, --- is h2. The underline must be ONLY equals/dashes.
    if (/^\s*=+\s*$/.test(line) || /^\s*-+\s*$/.test(line)) {
      const prev = lines[i - 1];
      if (prev && prev.trim() && !/^\s{0,3}(#{1,6})\s/.test(prev) && !/^\s*(=+|-+)\s*$/.test(prev) && !/^\s{0,3}(`{3,}|~{3,})/.test(prev)) {
        const text = stripInline(prev.trim());
        entries.push({ heading: text, slug: slugger.slug(text) });
      }
    }
  }
  if (entries.length === 0) return { error: "No markdown headings found — lines starting with #" };
  return { entries };
}

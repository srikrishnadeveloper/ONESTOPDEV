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
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // ATX headings: # through ######
    const m = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (m) {
      const text = stripInline(m[2]);
      entries.push({ heading: text, slug: slugger.slug(text) });
      continue;
    }
    // Setext headings (GitHub renders them too): text underlined with === or ---
    // === is h1, --- is h2. The underline must be ONLY equals/dashes.
    if (/^\s*=+\s*$/.test(line) || /^\s*-+\s*$/.test(line)) {
      const prev = lines[i - 1];
      if (prev && prev.trim() && !/^(#{1,6})\s/.test(prev) && !/^\s*(=+|-+)\s*$/.test(prev)) {
        const text = stripInline(prev.trim());
        entries.push({ heading: text, slug: slugger.slug(text) });
      }
    }
  }
  if (entries.length === 0) return { error: "No markdown headings found — lines starting with #" };
  return { entries };
}

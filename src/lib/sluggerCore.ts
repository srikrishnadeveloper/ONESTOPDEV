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
  for (const line of markdown.split("\n")) {
    const m = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    // strip inline markdown formatting the way GitHub does for anchors:
    // emphasis/bold/code markers vanish, their text content stays
    const text = m[2]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
      .replace(/[*_`~]/g, "");
    entries.push({ heading: text, slug: slugger.slug(text) });
  }
  if (entries.length === 0) return { error: "No markdown headings found — lines starting with #" };
  return { entries };
}

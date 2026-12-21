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
export interface HeadingExtract {
  heading: string;
  depth: number;
}

// Single shared extraction implementation — fence-aware, indent-aware,
// ATX + setext. TOC generation and slug extraction must never drift apart.
export function extractMarkdownHeadings(markdown: string): HeadingExtract[] {
  const out: HeadingExtract[] = [];
  const lines = markdown.split("\n");
  const stripInline = (raw: string) =>
    raw
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "");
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
    const m = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (m) {
      out.push({ heading: stripInline(m[2]), depth: m[1].length });
      continue;
    }
    if (/^\s*=+\s*$/.test(line) || /^\s*-+\s*$/.test(line)) {
      const prev = lines[i - 1];
      if (prev && prev.trim() && !/^\s{0,3}(#{1,6})\s/.test(prev) && !/^\s*(=+|-+)\s*$/.test(prev) && !/^\s{0,3}(`{3,}|~{3,})/.test(prev)) {
        out.push({ heading: stripInline(prev.trim()), depth: line.trim()[0] === "=" ? 1 : 2 });
      }
    }
  }
  return out;
}

export function slugifyMarkdownHeadings(markdown: string): SlugResult {
  if (!markdown.trim()) return { error: "Paste markdown with headings" };
  const slugger = new Slugger();
  const entries: SlugEntry[] = extractMarkdownHeadings(markdown).map((h) => ({
    heading: h.heading,
    slug: slugger.slug(h.heading),
  }));
  if (entries.length === 0) return { error: "No markdown headings found — lines starting with #" };
  return { entries };
}

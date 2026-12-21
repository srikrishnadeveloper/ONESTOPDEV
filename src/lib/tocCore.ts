// Markdown table-of-contents generation. Heading extraction and anchor slugs
// come from the SAME implementation GitHub-compatible slugging uses
// (extractMarkdownHeadings + github-slugger) — links generated here match the
// anchors GitHub renders, because they are computed by the same code path.

import Slugger from "github-slugger";
import { extractMarkdownHeadings } from "./sluggerCore";

export interface TocOptions {
  maxDepth: number; // 1-6
  ordered: boolean;
  minDepth?: number;
}

export interface TocResult {
  toc?: string;
  count?: number;
  error?: string;
}

export function generateToc(markdown: string, opts: TocOptions): TocResult {
  if (!markdown.trim()) return { error: "Paste markdown with headings" };
  const headings = extractMarkdownHeadings(markdown);
  if (headings.length === 0) return { error: "No markdown headings found — lines starting with #" };
  const slugger = new Slugger();
  // Slugs must be assigned in document order across ALL headings — including
  // ones filtered out by depth — because GitHub's dedupe counters count every
  // heading. A repeated title at h1 and a deep h4 both consume the sequence.
  const assigned = headings.map((h) => ({ ...h, slug: slugger.slug(h.heading) }));
  const min = opts.minDepth ?? 1;
  const visible = assigned.filter((h) => h.depth <= opts.maxDepth && h.depth >= min);
  if (visible.length === 0) return { error: "No headings within the selected depth range" };
  const base = Math.min(...visible.map((h) => h.depth));
  const lines = visible.map((h) => {
    const indent = "  ".repeat(Math.max(0, h.depth - base));
    const bullet = opts.ordered ? "1." : "-";
    // Literal brackets in heading text terminate the markdown link label early;
    // escape them so a heading like "Array [x]" produces a navigable TOC entry.
    const label = h.heading.replace(/\\/g, "\\\\").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
    return `${indent}${bullet} [${label}](#${h.slug})`;
  });
  return { toc: lines.join("\n"), count: visible.length };
}

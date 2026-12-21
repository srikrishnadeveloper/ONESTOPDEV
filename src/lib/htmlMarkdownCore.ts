// HTML ↔ Markdown conversion over battle-tested libraries:
// marked (md→html) and turndown + GFM plugin (html→md).
// Honest framing: neither direction is lossless in general — Markdown has no
// representation for classes/styles/attributes, and HTML rendering normalizes
// whitespace. The UI says so; conversion notes surface what was dropped.

import { marked } from "marked";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

export function markdownToHtml(md: string): string {
  if (!md.trim()) throw new Error("Input is empty — nothing to convert.");
  const out = marked(md, { gfm: true, breaks: false });
  if (typeof out !== "string") {
    throw new Error("Unexpected async markdown parser configuration.");
  }
  return out;
}

export interface HtmlToMarkdownResult {
  markdown: string;
  notes: string[];
}

export function htmlToMarkdown(html: string): HtmlToMarkdownResult {
  if (!html.trim()) throw new Error("Input is empty — nothing to convert.");
  const notes: string[] = [];
  const td = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
  });
  td.use(gfm);
  // honestly surface dropped presentational attributes
  if (/class\s*=|style\s*=|id\s*=/i.test(html)) {
    notes.push("HTML attributes (class/style/id) have no Markdown representation and were dropped.");
  }
  if (/<script|<style/i.test(html)) {
    notes.push("Script/style elements were removed — they are not document content.");
  }
  const markdown = td.turndown(html);
  return { markdown, notes };
}

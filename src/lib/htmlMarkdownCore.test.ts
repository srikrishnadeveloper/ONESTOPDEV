import { describe, it, expect } from "vitest";
import { markdownToHtml, htmlToMarkdown } from "./htmlMarkdownCore";

describe("markdownToHtml", () => {
  it("headings, emphasis, links", () => {
    const html = markdownToHtml("# Title\n\nSome *emphasis* and a [link](https://x.dev).");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<em>emphasis</em>");
    expect(html).toContain('href="https://x.dev"');
  });
  it("GFM tables", () => {
    const html = markdownToHtml("| a | b |\n|---|---|\n| 1 | 2 |");
    expect(html).toContain("<table>");
    expect(html).toContain("<td>1</td>");
  });
  it("GFM strikethrough", () => {
    expect(markdownToHtml("~~gone~~")).toContain("<del>gone</del>");
  });
  it("fenced code blocks with language class", () => {
    const html = markdownToHtml("```js\nconst x = 1;\n```");
    expect(html).toContain("language-js");
  });
  it("raw HTML passes through (marked default) — pinned honestly", () => {
    // marked passes raw HTML through unchanged; users must know script-injection
    // into the OUTPUT is possible if they paste it — the UI warns
    expect(markdownToHtml("<div>raw</div>")).toContain("<div>raw</div>");
  });
  it("rejects empty input", () => {
    expect(() => markdownToHtml("  \n")).toThrow(/empty/);
  });
});

describe("htmlToMarkdown", () => {
  it("headings and paragraphs", () => {
    const { markdown } = htmlToMarkdown("<h1>Title</h1><p>Para</p>");
    expect(markdown).toContain("# Title");
    expect(markdown).toContain("Para");
  });
  it("links and emphasis survive", () => {
    const { markdown } = htmlToMarkdown('<p>a <a href="https://x.dev">link</a> and <em>em</em></p>');
    expect(markdown).toContain("[link](https://x.dev)");
    expect(markdown).toContain("*em*");
  });
  it("tables convert via GFM plugin", () => {
    const { markdown } = htmlToMarkdown("<table><tr><th>a</th></tr><tr><td>1</td></tr></table>");
    expect(markdown).toMatch(/\|.*a.*\|/);
  });
  it("attributes-drop note is honest", () => {
    const { notes } = htmlToMarkdown('<p class="big" style="color:red">x</p>');
    expect(notes.some(n => n.includes("dropped"))).toBe(true);
  });
  it("no notes for clean content html", () => {
    const { notes } = htmlToMarkdown("<h2>clean</h2><p>simple</p>");
    expect(notes.filter(n => n.includes("attribute"))).toEqual([]);
  });
  it("rejects empty input", () => {
    expect(() => htmlToMarkdown("")).toThrow(/empty/);
  });
});

describe("structural round-trip — honest subset", () => {
  it("simple documents round-trip structurally (not byte-exactly)", () => {
    const md = "# Hello\n\nA paragraph with **bold**.\n";
    const html = markdownToHtml(md);
    const { markdown } = htmlToMarkdown(html);
    expect(markdown).toContain("# Hello");
    expect(markdown).toContain("**bold**");
  });
});

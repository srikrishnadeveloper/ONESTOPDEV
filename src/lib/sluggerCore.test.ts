import { describe, it, expect } from "vitest";
import { slugifyMarkdownHeadings } from "./sluggerCore";

// Oracle outputs pinned against github-slugger — the same algorithm GitHub
// uses for markdown anchor links.

describe("slugifyMarkdownHeadings", () => {
  it("lowercases and hyphenates", () => {
    const r = slugifyMarkdownHeadings("# Hello World");
    expect(r.entries![0].slug).toBe("hello-world");
  });

  it("strips punctuation the GitHub way", () => {
    const r = slugifyMarkdownHeadings("# What's new: v2.0!");
    expect(r.entries![0].slug).toBe("whats-new-v20");
  });

  it("deduplicates repeated headings with numeric suffixes", () => {
    const r = slugifyMarkdownHeadings("# Intro\n## Details\n# Intro");
    expect(r.entries!.map((e) => e.slug)).toEqual(["intro", "details", "intro-1"]);
  });

  it("strips inline formatting but keeps the text", () => {
    const r = slugifyMarkdownHeadings("# Using `npm install` and **bold** words");
    expect(r.entries![0].slug).toBe("using-npm-install-and-bold-words");
  });

  it("link syntax keeps only the link text", () => {
    const r = slugifyMarkdownHeadings("# See [the docs](https://x.com) here");
    expect(r.entries![0].slug).toBe("see-the-docs-here");
  });

  it("preserves unicode letters", () => {
    const r = slugifyMarkdownHeadings("# Café Über");
    expect(r.entries![0].slug).toBe("café-über");
  });

  it("handles all six heading levels", () => {
    const md = "# a\n## b\n### c\n#### d\n##### e\n###### f";
    const r = slugifyMarkdownHeadings(md);
    expect(r.entries).toHaveLength(6);
  });

  it("ignores non-heading lines", () => {
    const r = slugifyMarkdownHeadings("paragraph text\n# Real\n#not-a-heading-no-space");
    expect(r.entries).toHaveLength(1);
  });

  it("rejects empty input honestly", () => {
    expect(slugifyMarkdownHeadings("").error).toBeTruthy();
    expect(slugifyMarkdownHeadings("no headings here").error).toBeTruthy();
  });
});

describe("setext headings — GitHub renders these too", () => {
  it("extracts === underlined headings", () => {
    const r = slugifyMarkdownHeadings("Title Text\n==========");
    expect(r.entries![0].heading).toBe("Title Text");
    expect(r.entries![0].slug).toBe("title-text");
  });

  it("extracts --- underlined headings", () => {
    const r = slugifyMarkdownHeadings("Subtitle\n--------");
    expect(r.entries![0].slug).toBe("subtitle");
  });

  it("does not treat a bare dash line as a heading without preceding text", () => {
    const r = slugifyMarkdownHeadings("# Real\n---");
    expect(r.entries).toHaveLength(1);
  });

  it("dedup counters span both heading styles", () => {
    const r = slugifyMarkdownHeadings("# Intro\nIntro\n=====");
    expect(r.entries!.map((e) => e.slug)).toEqual(["intro", "intro-1"]);
  });
});

describe("fidelity escapes — fenced code and indentation", () => {
  it("headings inside fenced code blocks are not headings on GitHub", () => {
    const r = slugifyMarkdownHeadings("# real\n\n```\n# not a heading\n## also code\n```\n\n## real too");
    const headings = r.entries!.map((e) => e.heading);
    expect(headings).toEqual(["real", "real too"]);
  });

  it("tilde fences are code too, and fences must match character", () => {
    const r = slugifyMarkdownHeadings("~~~\n# hidden\n~~~\n# visible");
    expect(r.entries!.map((e) => e.heading)).toEqual(["visible"]);
  });

  it("up to 3 leading spaces is still a heading (CommonMark)", () => {
    const r = slugifyMarkdownHeadings("  ## indented two\n   # three spaces");
    expect(r.entries!.length).toBe(2);
  });

  it("four leading spaces is an indented code block, not a heading", () => {
    const r = slugifyMarkdownHeadings("# top\n\n    # code not heading");
    expect(r.entries!.map((e) => e.heading)).toEqual(["top"]);
  });

  it("setext underline inside fence does not promote", () => {
    const r = slugifyMarkdownHeadings("```\nsome text\n---\n```\n# real");
    expect(r.entries!.map((e) => e.heading)).toEqual(["real"]);
  });
});

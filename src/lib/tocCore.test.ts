import { describe, it, expect } from "vitest";
import { generateToc } from "./tocCore";

const DOC = `# Title
## Alpha
### Alpha Deep
## Beta
## Alpha
`;

describe("generateToc", () => {
  it("indents by relative depth and links to GitHub slugs", () => {
    const r = generateToc(DOC, { maxDepth: 6, ordered: false });
    expect(r.toc).toBe([
      "- [Title](#title)",
      "  - [Alpha](#alpha)",
      "    - [Alpha Deep](#alpha-deep)",
      "  - [Beta](#beta)",
      "  - [Alpha](#alpha-1)",
    ].join("\n"));
    expect(r.count).toBe(5);
  });

  it("dedupe counters consume depth-filtered headings too", () => {
    // The deep 'Alpha Deep' duplicate is filtered out at maxDepth 2, but its
    // slug consumption must still shift later duplicates — matching GitHub.
    const doc = `# T\n## X\n### Dup\n## Dup\n`;
    const r = generateToc(doc, { maxDepth: 2, ordered: false });
    expect(r.toc).toContain("- [Dup](#dup-1)");
  });

  it("ordered style uses 1. markers", () => {
    const r = generateToc("# A\n## B\n", { maxDepth: 6, ordered: true });
    expect(r.toc).toBe("1. [A](#a)\n  1. [B](#b)");
  });

  it("skips headings inside fenced code blocks", () => {
    const r = generateToc("# Real\n```\n# fake\n```\n", { maxDepth: 6, ordered: false });
    expect(r.count).toBe(1);
    expect(r.toc).not.toContain("fake");
  });

  it("maxDepth limits inclusion", () => {
    const r = generateToc("# A\n## B\n### C\n", { maxDepth: 2, ordered: false });
    expect(r.toc).not.toContain("###");
    expect(r.toc).not.toContain("#c");
    expect(r.count).toBe(2);
  });

  it("setext headings appear with correct depth", () => {
    const r = generateToc("Title\n=====\nSub\n---\n", { maxDepth: 6, ordered: false });
    expect(r.toc).toBe("- [Title](#title)\n  - [Sub](#sub)");
  });


  it("escapes literal brackets in heading link labels", () => {
    const r = generateToc("# Array [x] options\n", { maxDepth: 6, ordered: false });
    expect(r.toc).toBe("- [Array \\[x\\] options](#array-x-options)");
  });

  it("rejects empty input and headingless docs", () => {
    expect(generateToc("", { maxDepth: 6, ordered: false }).error).toBeTruthy();
    expect(generateToc("just text", { maxDepth: 6, ordered: false }).error).toBeTruthy();
  });

  it("depth-range with no matches errors honestly", () => {
    const r = generateToc("# A\n", { maxDepth: 6, ordered: false, minDepth: 3 });
    expect(r.error).toBeTruthy();
  });
});

import { describe, it, expect } from "vitest";
import { evaluateJsonPath } from "./jsonPathCore";

const STORE = JSON.stringify({
  store: {
    book: [
      { category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
      { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
      { category: "fiction", author: "Herman Melville", title: "Moby Dick", price: 8.99 },
    ],
    bicycle: { color: "red", price: 19.95 },
  },
});

describe("evaluateJsonPath — Goessner reference examples", () => {
  it("wildcard author extraction — the canonical example", () => {
    const r = evaluateJsonPath(STORE, "$.store.book[*].author");
    expect(r.error).toBeUndefined();
    expect(r.matchCount).toBe(3);
    expect(r.matches!.map(m => m.value)).toEqual(["Nigel Rees", "Evelyn Waugh", "Herman Melville"]);
  });
  it("recursive descent finds nested keys at any depth", () => {
    const r = evaluateJsonPath(STORE, "$..price");
    expect(r.matchCount).toBe(4); // 3 books + bicycle
  });
  it("filter expression selects matching elements", () => {
    const r = evaluateJsonPath(STORE, "$.store.book[?(@.price < 9)]");
    expect(r.matchCount).toBe(2);
  });
  it("script index evaluation", () => {
    const r = evaluateJsonPath(STORE, "$.store.book[(@.length-1)].title");
    expect(r.matches![0].value).toBe("Moby Dick");
  });
  it("no matches is a valid empty result, NOT an error", () => {
    const r = evaluateJsonPath(STORE, "$.store.nonexistent[*]");
    expect(r.error).toBeUndefined();
    expect(r.matchCount).toBe(0);
  });
  it("paths in results are concrete, not the query", () => {
    const r = evaluateJsonPath(STORE, "$.store.book[0].author");
    expect(r.matches![0].path).toContain("book");
    expect(r.matches![0].path).toContain("0");
  });
});

describe("honesty boundaries", () => {
  it("invalid JSON reported distinctly from path errors", () => {
    const r = evaluateJsonPath("{not json", "$.x");
    expect(r.jsonError).toBeTruthy();
    expect(r.error).toBeUndefined();
  });
  it("empty path rejected with guidance", () => {
    expect(evaluateJsonPath("{}", "  ").error).toMatch(/Enter a JSONPath/);
  });
  it("lenient library documented: malformed expressions return empty rather than throwing", () => {
    // jsonpath-plus does NOT reject broken syntax like $[?( — it silently
    // yields zero matches. This is a real limitation the UI must disclose:
    // zero matches does not distinguish 'no data matched' from 'bad syntax'.
    const r = evaluateJsonPath("{}", "$[?(");
    expect(r.error).toBeUndefined();
    expect(r.matchCount).toBe(0);
  });
  it("scalar JSON documents do not crash: $ is the root match even when falsy", () => {
    for (const [source, value] of [["null", null], ["false", false], ["0", 0], ['""', ""]] as const) {
      const root = evaluateJsonPath(source, "$");
      expect(root.error).toBeUndefined();
      expect(root.matchCount).toBe(1);
      expect(root.matches![0]).toEqual({ path: "$", value });
      const descendant = evaluateJsonPath(source, "$.x");
      expect(descendant.error).toBeUndefined();
      expect(descendant.matchCount).toBe(0);
    }
  });
  it("constructor-chain escape blocked even though filters work", () => {
    // safe-eval mode: filters/scripts enabled, constructor access blocked
    const r = evaluateJsonPath('{"a":1}', "$..[?(@.constructor.constructor('return 1')())]");
    expect(typeof r.error === "string" || r.matchCount === 0).toBe(true);
    // but legitimate filters DO evaluate — regression pin that safe mode is not over-restrictive
    const ok = evaluateJsonPath('{"items":[{"p":1},{"p":5}]}', "$.items[?(@.p > 2)]");
    expect(ok.matchCount).toBe(1);
  });
});

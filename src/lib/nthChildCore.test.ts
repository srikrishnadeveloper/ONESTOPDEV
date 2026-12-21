import { describe, it, expect } from "vitest";
import { parseNth, nthMatches, nthMatchesIn, explainNth } from "./nthChildCore";

describe("parseNth", () => {
  // spec reference forms
  it.each([
    ["odd", { a: 2, b: 1 }],
    ["even", { a: 2, b: 0 }],
    ["3", { a: 0, b: 3 }],
    ["-2", { a: 0, b: -2 }],
    ["n", { a: 1, b: 0 }],
    ["-n", { a: -1, b: 0 }],
    ["2n", { a: 2, b: 0 }],
    ["2n+1", { a: 2, b: 1 }],
    ["2n-1", { a: 2, b: -1 }],
    ["-n+3", { a: -1, b: 3 }],
    ["3n-2", { a: 3, b: -2 }],
    ["+3n", { a: 3, b: 0 }],
    [" 2n + 1 ", { a: 2, b: 1 }],  // whitespace tolerant
    ["ODD", { a: 2, b: 1 }],         // case insensitive
  ])("parses %s", (input, expected) => {
    expect(parseNth(input)).toEqual(expected);
  });

  it.each(["", "x", "n+", "2nn", "n++1", "1.5n", "0.5", "n+1.5", "foo(n)", "2 n", "+ 2n"])(
    "rejects invalid %s",
    (input) => {
      expect(() => parseNth(input)).toThrow();
    }
  );
  it("names the valid but unsupported `of selector` form honestly", () => {
    expect(() => parseNth("2n of .item")).toThrow(/not supported/);
  });
});

describe("nthMatches — W3C spec examples", () => {
  it("odd matches 1,3,5 not 2,4", () => {
    const e = parseNth("odd");
    expect([1, 3, 5].every(i => nthMatches(e, i))).toBe(true);
    expect([2, 4].some(i => nthMatches(e, i))).toBe(false);
  });
  it("-n+3 selects first three only", () => {
    const e = parseNth("-n+3");
    expect(nthMatchesIn(e, 10)).toEqual([1, 2, 3]);
  });
  it("2n+1 over 7 children", () => {
    expect(nthMatchesIn(parseNth("2n+1"), 7)).toEqual([1, 3, 5, 7]);
  });
  it("3n over 10", () => {
    expect(nthMatchesIn(parseNth("3n"), 10)).toEqual([3, 6, 9]);
  });
  it("integer 5 matches only index 5", () => {
    const e = parseNth("5");
    expect(nthMatches(e, 5)).toBe(true);
    expect(nthMatches(e, 4)).toBe(false);
    expect(nthMatches(e, 6)).toBe(false);
  });
  it("negative-only integer matches nothing valid", () => {
    expect(nthMatchesIn(parseNth("-2"), 10)).toEqual([]);
  });
  it("rejects invalid indices", () => {
    const e = parseNth("n");
    expect(nthMatches(e, 0)).toBe(false);
    expect(nthMatches(e, 1.5)).toBe(false);
  });
  it("n+3 starts at 3", () => {
    expect(nthMatchesIn(parseNth("n+3"), 6)).toEqual([3, 4, 5, 6]);
  });
  it("n with a=0 b=0 selects nothing", () => {
    expect(nthMatchesIn({ a: 0, b: 0 }, 5)).toEqual([]);
  });
});

describe("explainNth", () => {
  it("explains even/odd in plain words", () => {
    expect(explainNth(parseNth("even"))).toContain("even");
    expect(explainNth(parseNth("odd"))).toContain("odd");
  });
  it("explains -n+3 as first-three", () => {
    expect(explainNth(parseNth("-n+3"))).toBe("Selects the first 3 children.");
  });
  it("honest about nonexistent child", () => {
    expect(explainNth(parseNth("0"))).toContain("Selects nothing");
  });
  it("every child for n", () => {
    expect(explainNth(parseNth("n"))).toBe("Selects every child.");
  });
});

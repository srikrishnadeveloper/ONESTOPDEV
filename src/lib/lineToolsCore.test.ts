import { describe, it, expect } from "vitest";
import { applyLineOp, splitLines } from "./lineToolsCore";

describe("splitLines", () => {
  it("normalizes CRLF and lone CR", () => {
    expect(splitLines("a\r\nb\rc\nd")).toEqual(["a", "b", "c", "d"]);
  });
});

describe("splitLines trailing-newline semantics", () => {
  it("a trailing newline terminates rather than creating a phantom line", () => {
    expect(splitLines("a\nb\n")).toEqual(["a", "b"]);
  });
  it("an intentional trailing blank line survives", () => {
    expect(splitLines("a\n\n")).toEqual(["a", ""]);
  });
  it("sorting newline-terminated input emits no spurious blank first line", () => {
    expect(applyLineOp("b\na\n", "sort-asc").output).toBe("a\nb");
  });
});

describe("applyLineOp", () => {
  it("sorts ascending with localeCompare semantics", () => {
    const r = applyLineOp("banana\napple\ncherry", "sort-asc");
    expect(r.output).toBe("apple\nbanana\ncherry");
  });

  it("sorts descending", () => {
    expect(applyLineOp("a\nc\nb", "sort-desc").output).toBe("c\nb\na");
  });

  it("dedupe preserves first occurrence order", () => {
    expect(applyLineOp("x\ny\nx\nz\ny", "dedupe").output).toBe("x\ny\nz");
  });

  it("case-insensitive dedupe keeps the first-seen casing", () => {
    expect(applyLineOp("Apple\napple\nAPPLE\nbanana", "dedupe-case").output).toBe("Apple\nbanana");
  });

  it("reverse flips order exactly", () => {
    expect(applyLineOp("1\n2\n3", "reverse").output).toBe("3\n2\n1");
  });

  it("shuffle is a permutation — same multiset, possibly different order", () => {
    const input = Array.from({ length: 20 }, (_, i) => `line${i}`).join("\n");
    const r = applyLineOp(input, "shuffle", 42);
    expect(r.output!.split("\n").sort().join("\n")).toBe(input.split("\n").sort().join("\n"));
    expect(r.afterCount).toBe(20);
  });

  it("shuffle is deterministic per seed and differs across seeds", () => {
    const input = "a\nb\nc\nd\ne\nf\ng\nh";
    const a1 = applyLineOp(input, "shuffle", 7).output;
    const a2 = applyLineOp(input, "shuffle", 7).output;
    const b = applyLineOp(input, "shuffle", 8).output;
    expect(a1).toBe(a2);
    expect(a1).not.toBe(b);
  });

  it("trim strips each line but preserves line count", () => {
    const r = applyLineOp("  a  \n\tb\t", "trim");
    expect(r.output).toBe("a\nb");
    expect(r.afterCount).toBe(2);
  });

  it("remove-empty drops blank lines and reports counts honestly", () => {
    const r = applyLineOp("a\n\n  \nb", "remove-empty");
    expect(r.output).toBe("a\nb");
    expect(r.beforeCount).toBe(4);
    expect(r.afterCount).toBe(2);
  });

  it("CRLF input does not glue stray \\r into sorted output", () => {
    const r = applyLineOp("b\r\na", "sort-asc");
    expect(r.output).toBe("a\nb");
  });

  it("rejects empty input", () => {
    expect(applyLineOp("   ", "sort-asc").error).toBeTruthy();
  });
});

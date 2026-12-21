import { describe, it, expect } from "vitest";
import { analyzeCommit } from "./conventionalCommitCore";

describe("analyzeCommit — valid forms", () => {
  it.each([
    "feat: add login",
    "fix(api): handle null users",
    "feat!: drop v1 support",
    "feat(api)!: remove endpoint",
    "docs: update readme",
    "chore(deps): bump semver",
  ])("valid: %s", (msg) => {
    const r = analyzeCommit(msg);
    expect(r.errors).toEqual([]);
    expect(r.valid).toBe(true);
  });
  it("parses structure correctly", () => {
    const r = analyzeCommit("feat(auth)!: add oauth");
    expect(r).toMatchObject({ type: "feat", scope: "auth", breaking: true, description: "add oauth" });
  });
  it("no scope is null not empty", () => {
    expect(analyzeCommit("fix: typo").scope).toBeNull();
  });
  it("BREAKING CHANGE footer marks breaking without bang", () => {
    const r = analyzeCommit("feat: change api\n\nBREAKING CHANGE: the field was removed");
    expect(r.breaking).toBe(true);
  });
});

describe("analyzeCommit — invalid forms rejected with guidance", () => {
  it.each([
    ["missing colon-space", "feat:add x"],
    ["capitalized type header", "Feat: add x"],
    ["no type at all", "add x"],
    ["empty", ""],
  ])("rejects %s", (_label, msg) => {
    expect(analyzeCommit(msg).valid).toBe(false);
  });
  it("empty scope is an error", () => {
    expect(analyzeCommit("feat(): x").errors.some(e => e.includes("empty"))).toBe(true);
  });
  it("uppercase type inside parseable header is an error", () => {
    expect(analyzeCommit("FEAT: add x").valid).toBe(false);
  });
});

describe("analyzeCommit — warnings are honest not fatal", () => {
  it("trailing period warns but stays valid", () => {
    const r = analyzeCommit("fix: correct the typo.");
    expect(r.valid).toBe(true);
    expect(r.warnings.some(w => w.includes("period"))).toBe(true);
  });
  it("nonstandard type warns but stays valid", () => {
    const r = analyzeCommit("wip: half-done experiment");
    expect(r.valid).toBe(true);
    expect(r.warnings.some(w => w.includes("wip"))).toBe(true);
  });
  it("long header warns with exact count", () => {
    const r = analyzeCommit("fix: " + "x".repeat(80));
    expect(r.warnings.some(w => w.includes("84") || w.includes("chars"))).toBe(true);
  });
});

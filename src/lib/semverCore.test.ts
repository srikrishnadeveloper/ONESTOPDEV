import { describe, it, expect } from "vitest";
import { parseVersion, compareVersions, satisfiesRange, filterSatisfying } from "./semverCore";

describe("parseVersion", () => {
  it("parses basic versions", () => {
    expect(parseVersion("1.2.3")).toMatchObject({ major: 1, minor: 2, patch: 3, prerelease: [] });
    expect(parseVersion("v2.0.0")).toMatchObject({ major: 2 });
  });
  it("parses prerelease with numeric and alphanumeric identifiers", () => {
    expect(parseVersion("1.0.0-alpha.1").prerelease).toEqual(["alpha", 1]);
    expect(parseVersion("1.0.0-rc.1").prerelease).toEqual(["rc", 1]);
  });
  it("ignores build metadata", () => {
    expect(parseVersion("1.0.0+build.5").prerelease).toEqual([]);
  });
  it.each(["1.2", "1", "1.2.3.4", "01.2.3", "1.2.x", "abc", "", "1.2.3-"])("rejects %s", (v) => {
    expect(() => parseVersion(v)).toThrow();
  });
});

describe("compareVersions — semver.org §11 official precedence chain", () => {
  const chain = [
    "1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta",
    "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0",
  ];
  it("the full official chain is strictly increasing", () => {
    for (let i = 0; i < chain.length - 1; i++) {
      expect(compareVersions(parseVersion(chain[i]), parseVersion(chain[i + 1])), `${chain[i]} < ${chain[i + 1]}`).toBe(-1);
      expect(compareVersions(parseVersion(chain[i + 1]), parseVersion(chain[i]))).toBe(1);
    }
  });
  it("equal versions compare 0, build metadata ignored", () => {
    expect(compareVersions(parseVersion("1.0.0"), parseVersion("1.0.0+sha.1"))).toBe(0);
  });
  it("numeric identifiers compare numerically not lexically", () => {
    // beta.11 > beta.2 — the lexicographic trap
    expect(compareVersions(parseVersion("1.0.0-beta.11"), parseVersion("1.0.0-beta.2"))).toBe(1);
  });
  it("numeric identifiers are lower than alphanumeric", () => {
    expect(compareVersions(parseVersion("1.0.0-1"), parseVersion("1.0.0-alpha"))).toBe(-1);
  });
});

describe("satisfiesRange — npm documented examples", () => {
  it.each([
    ["1.2.3", "1.2.3", true],
    ["1.2.4", "1.2.3", false],
    ["1.2.3", ">1.2.2", true],
    ["1.2.2", ">1.2.2", false],
    ["1.2.3", ">=1.2.2 <2.0.0", true],
    ["2.0.0", ">=1.2.2 <2.0.0", false],
    ["1.2.9", "^1.2.3", true],
    ["1.9.0", "^1.2.3", true],
    ["2.0.0", "^1.2.3", false],
    ["1.2.2", "^1.2.3", false],
    // caret with 0.x — npm's documented special behavior
    ["0.2.5", "^0.2.3", true],
    ["0.3.0", "^0.2.3", false],
    ["0.0.3", "^0.0.3", true],
    ["0.0.4", "^0.0.3", false],
    ["1.0.0", "^0.2.3", false],
    // tilde
    ["1.2.5", "~1.2.3", true],
    ["1.3.0", "~1.2.3", false],
    ["1.2.9", "~1.2", true],
    ["1.3.0", "~1.2", false],
    ["1.5.0", "~1", true],
    ["2.0.0", "~1", false],
    // wildcards
    ["1.2.7", "1.2.x", true],
    ["1.3.0", "1.2.x", false],
    ["1.9.9", "1.x", true],
    ["2.0.0", "1.x", false],
    ["5.5.5", "*", true],
    ["3.0.0", "", true],
    // OR ranges
    ["1.0.0", "<1.0.0 || >2.0.0", false],
    ["3.0.0", "<1.0.0 || >2.0.0", true],
    ["0.5.0", "<1.0.0 || >2.0.0", true],
    // prerelease ordering inside ranges
    ["1.0.0-rc.1", "<1.0.0", true],
    ["1.0.0", "<1.0.0-rc.1", false],
  ])("%s satisfies %s → %s", (v, r, expected) => {
    expect(satisfiesRange(v, r)).toBe(expected);
  });

  it("rejects hyphen ranges honestly rather than guessing", () => {
    expect(() => satisfiesRange("1.5.0", "1.2.3 - 2.0.0")).toThrow(/[Hh]yphen/);
  });
  it("rejects malformed versions honestly", () => {
    expect(() => satisfiesRange("not-a-version", "^1.0.0")).toThrow();
  });
});

describe("filterSatisfying — the tester shape", () => {
  it("marks each version honestly", () => {
    const out = filterSatisfying(["1.2.3", "2.0.0", "garbage"], "^1.0.0");
    expect(out).toEqual([
      { version: "1.2.3", satisfies: true },
      { version: "2.0.0", satisfies: false },
      { version: "garbage", satisfies: false },
    ]);
  });
});

// Semantic versioning parse/compare/range-satisfaction — backed by the battle-tested
// `semver` package (the same library npm itself uses), because hand-rolled spec
// parsers diverge in exactly the corners that matter (prerelease exclusion rules,
// hyphen ranges, 0.x caret behavior). These wrappers give the UI a strict,
// honestly-erroring shape over the library.

import semver from "semver";

export interface Semver {
  major: number;
  minor: number;
  patch: number;
  prerelease: (string | number)[];
  raw: string;
}

export function parseVersion(input: string): Semver {
  const raw = input.trim().replace(/^v/, "");
  const parsed = semver.parse(raw);  // strict mode is the default
  if (!parsed) {
    throw new Error(`"${input}" is not a valid semantic version (expected MAJOR.MINOR.PATCH, e.g. 1.2.3).`);
  }
  return {
    major: parsed.major,
    minor: parsed.minor,
    patch: parsed.patch,
    prerelease: parsed.prerelease as (string | number)[],
    raw,
  };
}

// -1 / 0 / 1 per semver.org §11 precedence rules (build metadata ignored per spec).
export function compareVersions(a: Semver, b: Semver): number {
  return semver.compare(a.raw, b.raw) as -1 | 0 | 1;
}

// npm-semantics range satisfaction, including the prerelease-exclusion rule:
// versions carrying a prerelease tag only satisfy when the range names a
// prerelease in the same [major, minor, patch] tuple — exactly what npm does
// when resolving package.json ranges. Hyphen ranges (1.2.3 - 2.0.0) are supported.
export function satisfiesRange(versionInput: string, range: string): boolean {
  const raw = versionInput.trim().replace(/^v/, "");
  if (!semver.valid(raw)) {
    throw new Error(`"${versionInput}" is not a valid semantic version.`);
  }
  let validRange: string | null;
  try {
    validRange = semver.validRange(range);
  } catch {
    throw new Error(`"${range}" is not a valid npm-style range.`);
  }
  if (validRange === null) {
    throw new Error(`"${range}" is not a valid npm-style range.`);
  }
  return semver.satisfies(raw, range);
}

// Which of the given versions satisfy the range — the tester UI shape.
export function filterSatisfying(versions: string[], range: string): { version: string; satisfies: boolean }[] {
  return versions.map(v => {
    try {
      return { version: v, satisfies: satisfiesRange(v, range) };
    } catch {
      return { version: v, satisfies: false };
    }
  });
}

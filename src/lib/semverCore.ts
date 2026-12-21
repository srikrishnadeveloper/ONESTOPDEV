// Semantic versioning parse/compare/range-satisfaction — spec: https://semver.org
// Range syntax follows npm's documented subset: exact, =, >, >=, <, <=, ^, ~,
// wildcards (x/*/empty), space-separated AND, || OR. Hyphen ranges deliberately
// unsupported — reported honestly rather than guessed.

export interface Semver {
  major: number;
  minor: number;
  patch: number;
  prerelease: (string | number)[];
  raw: string;
}

const VERSION_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/;

export function parseVersion(input: string): Semver {
  const raw = input.trim().replace(/^v/, "");
  const m = VERSION_RE.exec(raw);
  if (!m) {
    throw new Error(`"${input}" is not a valid semantic version (expected MAJOR.MINOR.PATCH, e.g. 1.2.3).`);
  }
  const prerelease = m[4]
    ? m[4].split(".").map(p => (/^\d+$/.test(p) ? parseInt(p, 10) : p))
    : [];
  return { major: +m[1], minor: +m[2], patch: +m[3], prerelease, raw };
}

// -1 / 0 / 1 per semver.org §11 precedence rules.
export function compareVersions(a: Semver, b: Semver): number {
  for (const key of ["major", "minor", "patch"] as const) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
  }
  const ap = a.prerelease, bp = b.prerelease;
  if (ap.length === 0 && bp.length === 0) return 0;
  if (ap.length === 0) return 1;  // no prerelease > has prerelease
  if (bp.length === 0) return -1;
  const len = Math.max(ap.length, bp.length);
  for (let i = 0; i < len; i++) {
    if (i >= ap.length) return -1;  // shorter set < longer set when prefix-equal
    if (i >= bp.length) return 1;
    const x = ap[i], y = bp[i];
    if (x === y) continue;
    const xn = typeof x === "number", yn = typeof y === "number";
    if (xn && yn) return x < y ? -1 : 1;
    if (xn) return -1;  // numeric < alphanumeric
    if (yn) return 1;
    return x < y ? -1 : 1;
  }
  return 0;
}

interface Comparator { op: string; version: Semver }

function parsePartial(partial: string): { major?: number; minor?: number; patch?: number; prerelease: (string | number)[] } {
  const parts = partial.trim().replace(/^v/, "").split("-");
  const core = parts[0].split(".");
  const wild = (s: string | undefined) => s === undefined || s === "" || s === "x" || s === "X" || s === "*";
  return {
    major: wild(core[0]) ? undefined : +core[0],
    minor: wild(core[1]) ? undefined : +core[1],
    patch: wild(core[2]) ? undefined : +core[2],
    prerelease: parts[1] ? parts[1].split(".").map(p => (/^\d+$/.test(p) ? parseInt(p, 10) : p)) : [],
  };
}

function bumpToFloor(p: ReturnType<typeof parsePartial>): Semver {
  return { major: p.major ?? 0, minor: p.minor ?? 0, patch: p.patch ?? 0, prerelease: p.prerelease, raw: "" };
}

function bumpCeiling(p: ReturnType<typeof parsePartial>): Semver {
  // first missing component increments the level above → exclusive upper bound
  if (p.major === undefined) return { major: Infinity, minor: Infinity, patch: Infinity, prerelease: [], raw: "" };
  if (p.minor === undefined) return { major: p.major + 1, minor: 0, patch: 0, prerelease: [], raw: "" };
  if (p.patch === undefined) return { major: p.major, minor: p.minor + 1, patch: 0, prerelease: [], raw: "" };
  // fully specified: exact
  return { major: p.major, minor: p.minor, patch: p.patch, prerelease: [], raw: "" };
}

function caretBounds(p: ReturnType<typeof parsePartial>): [Semver, Semver] {
  const floor = bumpToFloor(p);
  const major = p.major ?? 0;
  let upper: Semver;
  if (p.major === undefined) upper = { major: Infinity, minor: Infinity, patch: Infinity, prerelease: [], raw: "" };
  else if (major > 0) upper = { major: major + 1, minor: 0, patch: 0, prerelease: [], raw: "" };
  else if ((p.minor ?? 0) > 0) upper = { major: 0, minor: (p.minor ?? 0) + 1, patch: 0, prerelease: [], raw: "" };
  else if (p.patch === undefined) upper = { major: 0, minor: 1, patch: 0, prerelease: [], raw: "" };
  else upper = { major: 0, minor: 0, patch: (p.patch ?? 0) + 1, prerelease: [], raw: "" };
  return [floor, upper];
}

function tildeBounds(p: ReturnType<typeof parsePartial>): [Semver, Semver] {
  const floor = bumpToFloor(p);
  let upper: Semver;
  if (p.major === undefined) upper = { major: Infinity, minor: Infinity, patch: Infinity, prerelease: [], raw: "" };
  else if (p.minor === undefined) upper = { major: p.major + 1, minor: 0, patch: 0, prerelease: [], raw: "" };
  else upper = { major: p.major, minor: p.minor + 1, patch: 0, prerelease: [], raw: "" };
  return [floor, upper];
}

function cmpOp(version: Semver, op: string, target: Semver): boolean {
  const c = compareVersions(version, target);
  switch (op) {
    case "": case "=": return c === 0;
    case ">": return c > 0;
    case ">=": return c >= 0;
    case "<": return c < 0;
    case "<=": return c <= 0;
    default: throw new Error(`Unknown operator "${op}".`);
  }
}

// One AND-chain (a single ||-branch).
function satisfiesAnd(version: Semver, chain: string): boolean {
  const tokens = chain.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;  // empty chain = any
  for (const tok of tokens) {
    const m = /^(\^|~|>=|<=|>|<|=)?(.+)$/.exec(tok);
    if (!m) throw new Error(`Cannot parse range token "${tok}".`);
    const [, op = "", rest] = m;
    if (rest.includes("*") && rest !== "*" && !/^[\d.*xX]+$/.test(rest)) {
      throw new Error(`Unsupported wildcard form "${rest}".`);
    }
    if (op === "^") {
      const [floor, upper] = caretBounds(parsePartial(rest));
      if (!(compareVersions(version, floor) >= 0 && compareVersions(version, upper) < 0)) return false;
      continue;
    }
    if (op === "~") {
      const [floor, upper] = tildeBounds(parsePartial(rest));
      if (!(compareVersions(version, floor) >= 0 && compareVersions(version, upper) < 0)) return false;
      continue;
    }
    // wildcards / partials without operator
    const partial = parsePartial(rest);
    const isPartial = partial.major === undefined || partial.minor === undefined || partial.patch === undefined;
    if ((op === "" || op === "=") && isPartial) {
      if (partial.major !== undefined && version.major !== partial.major) return false;
      if (partial.minor !== undefined && version.minor !== partial.minor) return false;
      if (partial.patch !== undefined && version.patch !== partial.patch) return false;
      continue;
    }
    if (op === "" || op === "=") {
      // exact — prerelease counts
      if (compareVersions(version, bumpToFloor(partial)) !== 0) return false;
      continue;
    }
    // inequality operators need a full version target; partial floors are used honestly
    if (!cmpOp(version, op, bumpToFloor(partial))) return false;
  }
  return true;
}

export function satisfiesRange(versionInput: string, range: string): boolean {
  const version = typeof versionInput === "string" ? parseVersion(versionInput) : versionInput;
  const trimmed = range.trim();
  if (trimmed === "" || trimmed === "*" || trimmed === "x") return true;
  if (/(\d\.\d\.\d\s+-\s+\d\.\d\.\d)/.test(trimmed) || /^\S+\s+-\s+\S+$/.test(trimmed)) {
    throw new Error("Hyphen ranges (1.2.3 - 2.0.0) are not supported — write them as >=1.2.3 <2.0.0 instead.");
  }
  const branches = trimmed.split("||");
  return branches.some(branch => satisfiesAnd(version, branch));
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

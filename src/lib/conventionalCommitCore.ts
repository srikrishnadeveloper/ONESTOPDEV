// Conventional Commits v1.0.0 validation — spec: https://www.conventionalcommits.org
// Format: type(scope)!: description — with body/footer rules and BREAKING CHANGE notes.

export interface CommitAnalysis {
  valid: boolean;
  errors: string[];
  warnings: string[];
  type?: string;
  scope?: string | null;
  breaking?: boolean;
  description?: string;
}

const HEADER_RE = /^([a-zA-Z]+)(\(([^()]*)\))?(!)?: (.+)$/;

// The spec does not constrain the type vocabulary, but the community-standard
// set is what commitlint enforces by default — warn (not error) outside it.
const STANDARD_TYPES = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"];

export function analyzeCommit(message: string): CommitAnalysis {
  const errors: string[] = [];
  const warnings: string[] = [];
  const lines = message.split("\n");
  const header = lines[0];

  if (!header.trim()) {
    return { valid: false, errors: ["The commit message is empty."], warnings };
  }
  const m = HEADER_RE.exec(header);
  if (!m) {
    errors.push(
      "Header must be `type(optional-scope)!: description` — e.g. `feat(auth): add login`. " +
      "Common causes: missing colon-space after the type, or a capitalized type."
    );
    if (/^[A-Z]/.test(header)) {
      warnings.push("Types are lowercase by convention — `Feat:` should be `feat:`.");
    }
    if (!header.includes(": ")) {
      warnings.push("The `: ` separator (colon + space) is required — `feat:x` is invalid, `feat: x` is valid.");
    }
    return { valid: false, errors, warnings };
  }
  const [, type, , scope, bang, description] = m;
  if (!STANDARD_TYPES.includes(type.toLowerCase())) {
    warnings.push(`"${type}" is outside the standard types (${STANDARD_TYPES.join(", ")}) — legal per spec, but many tools won't recognize it.`);
  }
  if (type !== type.toLowerCase()) {
    errors.push(`Type "${type}" must be lowercase.`);
  }
  if (scope === "") {
    errors.push("Scope may not be empty — write `feat:` not `feat():`.");
  }
  if (description.trim() === "") {
    errors.push("Description may not be empty.");
  }
  if (/^[\s]*[A-Z]/.test(description)) {
    warnings.push("Descriptions conventionally start lowercase (imperative mood): `add x` not `Add x`.");
  }
  if (description.endsWith(".")) {
    warnings.push("Descriptions conventionally omit the trailing period.");
  }
  if (header.length > 72) {
    warnings.push(`Header is ${header.length} chars — over the 72-char conventional guideline for readable git logs.`);
  }
  const breaking = !!bang || lines.some(l => /^BREAKING[ -]CHANGE/.test(l));
  if (bang && lines.some(l => /^BREAKING[ -]CHANGE/.test(l))) {
    warnings.push("Breaking change indicated twice (`!` and footer) — legal but redundant.");
  }
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    type: type.toLowerCase(),
    scope: scope ?? null,
    breaking,
    description,
  };
}

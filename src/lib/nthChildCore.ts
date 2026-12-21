// CSS :nth-child(an+b) parsing and matching — spec: https://www.w3.org/TR/selectors-4/#the-nth-child-pseudo-class

export interface NthExpr {
  a: number;
  b: number;
}

export function parseNth(input: string): NthExpr {
  const raw = input.trim().toLowerCase().replace(/\s+/g, "");
  if (raw === "even") return { a: 2, b: 0 };
  if (raw === "odd") return { a: 2, b: 1 };
  // integer only: "3", "-2"
  if (/^[+-]?\d+$/.test(raw)) return { a: 0, b: parseInt(raw, 10) };
  // an+b forms — the n must be present; coefficient optional (n, -n, 2n, +3n, -2n+4, n-1)
  const m = /^([+-]?\d*)n(?:([+-]\d+))?$/.exec(raw);
  if (!m) {
    throw new Error(`Invalid nth expression: "${input}". Use forms like 3, odd, even, n, 2n+1, -n+3.`);
  }
  let a: number;
  if (m[1] === "" || m[1] === "+") a = 1;
  else if (m[1] === "-") a = -1;
  else a = parseInt(m[1], 10);
  const b = m[2] ? parseInt(m[2], 10) : 0;
  return { a, b };
}

// Is the 1-based index selected by the expression? Elements match when
// index = a*k + b for some integer k >= 0.
export function nthMatches(expr: NthExpr, index: number): boolean {
  if (!Number.isInteger(index) || index < 1) return false;
  const { a, b } = expr;
  if (a === 0) return index === b;
  const k = (index - b) / a;
  return Number.isInteger(k) && k >= 0;
}

// All matching indices within `count` children, 1-based.
export function nthMatchesIn(expr: NthExpr, count: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= count; i++) {
    if (nthMatches(expr, i)) out.push(i);
  }
  return out;
}

// Human explanation, honest about edge cases.
export function explainNth(expr: NthExpr): string {
  const { a, b } = expr;
  if (a === 0) {
    return b < 1
      ? `Selects nothing — child ${b} does not exist (counting starts at 1).`
      : `Selects only child ${b}.`;
  }
  if (a === 1 && b === 0) return "Selects every child.";
  if (a === 2 && b === 0) return "Selects every even-numbered child (2nd, 4th, 6th…).";
  if (a === 2 && b === 1) return "Selects every odd-numbered child (1st, 3rd, 5th…).";
  const step = Math.abs(a);
  const direction = a > 0 ? "forward through all children" : "backward, so the selection stops growing once the counting passes child 1";
  const start = b >= 1 ? `starting at child ${b}` : b === 0 ? `starting at the first child` : `with offset ${b}`;
  if (a > 0) return `Selects every ${step === 1 ? "child" : `${step}th child`} ${start}, counting ${direction}.`;
  // a < 0: -n+3 means first 3
  if (a === -1 && b > 0) return b === 1 ? "Selects only the first child." : `Selects the first ${b} children.`;
  return `Selects children counting backward in steps of ${step} ${start} (${direction}).`;
}

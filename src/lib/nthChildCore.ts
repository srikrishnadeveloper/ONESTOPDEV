// CSS :nth-child(an+b) parsing and matching — spec: https://www.w3.org/TR/selectors-4/#the-nth-child-pseudo-class
// Parsing is delegated to css-tree because nth is a real CSS grammar whose
// whitespace/sign tokenization is easy to get subtly wrong by hand.

import parseSelector from "css-tree/selector-parser";

export interface NthExpr {
  a: number;
  b: number;
}

export function parseNth(input: string): NthExpr {
  const invalid = () => new Error(`Invalid nth expression: "${input}". Use forms like 3, odd, even, n, 2n+1, -n+3.`);
  const raw = input.trim();
  if (!raw) throw invalid();
  try {
    const list = parseSelector(`:nth-child(${raw})`);
    if (list.type !== "SelectorList") throw invalid();
    const selectors = list.children.toArray();
    if (selectors.length !== 1 || selectors[0].type !== "Selector") throw invalid();
    const parts = selectors[0].children.toArray();
    if (parts.length !== 1) throw invalid();
    const pseudo = parts[0];
    if (!pseudo || pseudo.type !== "PseudoClassSelector" || pseudo.name.toLowerCase() !== "nth-child") throw invalid();
    const pseudoChildren = pseudo.children?.toArray() ?? [];
    if (pseudoChildren.length !== 1) throw invalid();
    const nthNode = pseudoChildren[0];
    if (!nthNode || nthNode.type !== "Nth") throw invalid();
    if (nthNode.selector) {
      throw new Error("The Selectors Level 4 `of selector` form is valid CSS but is not supported by this visual child-index tester.");
    }
    const nth = nthNode.nth;
    if (nth.type === "Identifier") {
      const name = nth.name.toLowerCase();
      if (name === "even") return { a: 2, b: 0 };
      if (name === "odd") return { a: 2, b: 1 };
      throw invalid();
    }
    const a = nth.a === null ? 0 : parseInt(nth.a, 10);
    const b = nth.b === null ? 0 : parseInt(nth.b, 10);
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
      throw new Error("nth coefficients are too large for exact integer matching.");
    }
    return { a, b };
  } catch (e) {
    if (e instanceof Error && (e.message.startsWith("Invalid nth expression") || e.message.includes("not supported") || e.message.includes("too large"))) throw e;
    throw invalid();
  }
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

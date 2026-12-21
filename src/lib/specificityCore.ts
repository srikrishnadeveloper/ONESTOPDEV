// CSS specificity calculation per the Selectors Level 4 spec.
// (a, b, c) = (ID selectors, class/attribute/pseudo-class, type/pseudo-element).
// Key exactness rules pinned from the spec:
//   :where() contributes zero; :is()/:not()/:has() contribute their most
//   specific argument; pseudo-elements count in (c); the universal selector
//   and combinators contribute nothing; pseudo-classes with no arguments
//   count in (b).

export interface Specificity {
  a: number;
  b: number;
  c: number;
}

export interface SelectorBreakdown {
  selector: string;
  specificity: Specificity;
  parts: { token: string; kind: 'id' | 'class' | 'attribute' | 'pseudo-class' | 'pseudo-element' | 'type' | 'universal' | 'combinator' | 'ignored'; contribution: string }[];
  error?: string;
}

const PSEUDO_ELEMENTS_ALWAYS = new Set([
  'before', 'after', 'first-line', 'first-letter', 'selection', 'backdrop',
  'marker', 'placeholder', 'file-selector-button', 'cue', 'part', 'slotted',
  'grammar-error', 'spelling-error', 'target-text', 'highlight',
]);

// pseudo-classes that take a selector-list argument and inherit max specificity
const NESTING_PSEUDO_CLASSES = new Set(['is', 'not', 'has', 'where', 'matches', 'any']);

export function compareSpecificity(x: Specificity, y: Specificity): number {
  if (x.a !== y.a) return x.a - y.a;
  if (x.b !== y.b) return x.b - y.b;
  return x.c - y.c;
}

export function formatSpecificity(s: Specificity): string {
  return `(${s.a},${s.b},${s.c})`;
}

function add(x: Specificity, y: Specificity): Specificity {
  return { a: x.a + y.a, b: x.b + y.b, c: x.c + y.c };
}

// split a selector list on top-level commas (not inside parens/brackets)
function splitTopLevel(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of input) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim() !== '') parts.push(current);
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

export function analyzeSelector(selector: string): SelectorBreakdown {
  const input = selector.trim();
  if (input === '') {
    return { selector, specificity: { a: 0, b: 0, c: 0 }, parts: [], error: 'Empty selector.' };
  }
  try {
    const parts: SelectorBreakdown['parts'] = [];
    const total = scanSelector(input, parts);
    return { selector, specificity: total, parts };
  } catch (e) {
    return {
      selector,
      specificity: { a: 0, b: 0, c: 0 },
      parts: [],
      error: e instanceof Error ? e.message : 'Unparseable selector.',
    };
  }
}

function scanSelector(input: string, parts: SelectorBreakdown['parts']): Specificity {
  let spec: Specificity = { a: 0, b: 0, c: 0 };
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i];

    // combinators and whitespace — zero contribution
    if (ch === ' ' || ch === '>' || ch === '+' || ch === '~' || ch === '\t' || ch === '\n') {
      i++;
      continue;
    }

    // ID selectors
    if (ch === '#') {
      const m = /^#(-?[_a-zA-Z][\w-]*)/.exec(input.slice(i));
      if (!m) throw new Error(`Malformed ID selector at position ${i}.`);
      parts.push({ token: m[0], kind: 'id', contribution: '+1 a' });
      spec.a++;
      i += m[0].length;
      continue;
    }

    // classes
    if (ch === '.') {
      const m = /^\.(-?[_a-zA-Z][\w-]*)/.exec(input.slice(i));
      if (!m) throw new Error(`Malformed class selector at position ${i}.`);
      parts.push({ token: m[0], kind: 'class', contribution: '+1 b' });
      spec.b++;
      i += m[0].length;
      continue;
    }

    // attribute selectors — scan to matching ] respecting quotes
    if (ch === '[') {
      let j = i + 1;
      let quote: string | null = null;
      while (j < n) {
        const c = input[j];
        if (quote) {
          if (c === quote) quote = null;
        } else if (c === '"' || c === "'") {
          quote = c;
        } else if (c === ']') {
          break;
        }
        j++;
      }
      if (j >= n) throw new Error(`Unclosed attribute selector at position ${i}.`);
      const token = input.slice(i, j + 1);
      parts.push({ token, kind: 'attribute', contribution: '+1 b' });
      spec.b++;
      i = j + 1;
      continue;
    }

    // pseudo-classes and pseudo-elements
    if (ch === ':') {
      const isDoubleColon = input[i + 1] === ':';
      const nameStart = i + (isDoubleColon ? 2 : 1);
      const m = /^[a-zA-Z-][\w-]*/.exec(input.slice(nameStart));
      if (!m) throw new Error(`Malformed pseudo selector at position ${i}.`);
      const name = m[0].toLowerCase();
      let j = nameStart + m[0].length;

      // does it take an argument?
      let argument = '';
      if (input[j] === '(') {
        let depth = 0;
        let k = j;
        while (k < n) {
          if (input[k] === '(') depth++;
          if (input[k] === ')') {
            depth--;
            if (depth === 0) break;
          }
          k++;
        }
        if (k >= n) throw new Error(`Unclosed parenthesis in :${name}() at position ${i}.`);
        argument = input.slice(j + 1, k);
        j = k + 1;
      }

      const token = input.slice(i, j);

      if (isDoubleColon || PSEUDO_ELEMENTS_ALWAYS.has(name)) {
        // double-colon is always a pseudo-element; single-colon legacy names too
        parts.push({ token, kind: 'pseudo-element', contribution: '+1 c' });
        spec.c++;
      } else if (NESTING_PSEUDO_CLASSES.has(name) && argument !== '') {
        if (name === 'where') {
          parts.push({ token, kind: 'pseudo-class', contribution: 'zero (:where)' });
          // :where contributes nothing, regardless of argument
        } else {
          // :is/:not/:has — the pseudo-class itself contributes nothing,
          // but its MOST SPECIFIC argument does
          let best: Specificity = { a: 0, b: 0, c: 0 };
          for (const arg of splitTopLevel(argument)) {
            const subParts: SelectorBreakdown['parts'] = [];
            const sub = scanSelector(arg, subParts);
            if (compareSpecificity(sub, best) > 0) best = sub;
          }
          parts.push({ token, kind: 'pseudo-class', contribution: `max of args ${formatSpecificity(best)}` });
          spec = add(spec, best);
        }
      } else {
        // functional pseudo-classes with non-selector arguments (nth-child etc.)
        // and plain pseudo-classes both count in (b) — the pseudo-class itself
        parts.push({ token, kind: 'pseudo-class', contribution: '+1 b' });
        spec.b++;
      }
      i = j;
      continue;
    }

    // universal selector
    if (ch === '*') {
      parts.push({ token: '*', kind: 'universal', contribution: 'zero' });
      i++;
      continue;
    }

    // type selector
    const tm = /^[a-zA-Z][\w-]*/.exec(input.slice(i));
    if (tm) {
      parts.push({ token: tm[0], kind: 'type', contribution: '+1 c' });
      spec.c++;
      i += tm[0].length;
      continue;
    }

    throw new Error(`Unexpected character '${ch}' at position ${i}.`);
  }
  return spec;
}

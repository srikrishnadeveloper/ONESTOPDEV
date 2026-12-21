// CSS specificity calculation per the Selectors Level 4 spec.
// Parsing and tuple calculation are delegated to @bramus/specificity (backed by
// css-tree); this module adds the UI-facing token breakdown and input errors.

import Specificity from '@bramus/specificity';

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

interface AstList {
  first?: AstNode;
  forEach(callback: (node: AstNode) => void): void;
}

interface AstNode {
  type: string;
  name?: string | { name?: string };
  children?: AstList | null;
  matcher?: string | null;
  value?: { type?: string; value?: string; name?: string } | null;
  flags?: string | null;
  nth?: { type?: string; name?: string; a?: string | null; b?: string | null } | null;
  selector?: AstNode | null;
}

const NESTING_PSEUDO_CLASSES = new Set(['is', 'not', 'has', 'where', 'matches', 'any']);

export function compareSpecificity(x: Specificity, y: Specificity): number {
  if (x.a !== y.a) return x.a - y.a;
  if (x.b !== y.b) return x.b - y.b;
  return x.c - y.c;
}

export function formatSpecificity(s: Specificity): string {
  return `(${s.a},${s.b},${s.c})`;
}

function listNodes(list: AstList | null | undefined): AstNode[] {
  const nodes: AstNode[] = [];
  list?.forEach((node) => nodes.push(node));
  return nodes;
}

function nodeName(node: AstNode | undefined): string {
  if (!node) return '';
  if (typeof node.name === 'string') return node.name;
  return node.name?.name ?? '';
}

function serializeSelector(node: AstNode): string {
  return listNodes(node.children).map(serializeNode).join('');
}

function serializeNth(node: AstNode): string {
  let base = '';
  if (node.nth?.type === 'Identifier') {
    base = node.nth.name ?? '';
  } else if (node.nth?.type === 'AnPlusB') {
    const a = node.nth.a;
    const b = node.nth.b;
    const aText = a === '1' ? 'n' : a === '-1' ? '-n' : `${a ?? ''}n`;
    if (a && b) base = `${aText}${b.startsWith('-') ? '' : '+'}${b}`;
    else if (a) base = aText;
    else base = b ?? '';
  }
  if (node.selector) return `${base} of ${serializeNode(node.selector)}`;
  return base;
}

function serializeNode(node: AstNode): string {
  switch (node.type) {
    case 'Selector':
      return serializeSelector(node);
    case 'SelectorList':
      return listNodes(node.children).map(serializeSelector).join(', ');
    case 'TypeSelector':
    case 'UniversalSelector':
      return String(node.name ?? '*');
    case 'IdSelector':
      return `#${nodeName(node)}`;
    case 'ClassSelector':
      return `.${nodeName(node)}`;
    case 'Combinator':
      return node.name === ' ' ? ' ' : ` ${node.name ?? ''} `;
    case 'AttributeSelector': {
      let value = '';
      if (node.value) {
        const raw = node.value.type === 'String' ? JSON.stringify(node.value.value ?? '') : (node.value.name ?? node.value.value ?? '');
        value = `${node.matcher ?? ''}${raw}`;
      }
      return `[${nodeName(node)}${value}${node.flags ? ` ${node.flags}` : ''}]`;
    }
    case 'PseudoClassSelector':
    case 'PseudoElementSelector': {
      const colon = node.type === 'PseudoElementSelector' ? '::' : ':';
      const args = listNodes(node.children).map(serializeNode).join('');
      return `${colon}${nodeName(node)}${node.children ? `(${args})` : ''}`;
    }
    case 'Nth':
      return serializeNth(node);
    case 'Raw':
      return String(node.value?.value ?? '');
    case 'Identifier':
      return String(node.name ?? '');
    default:
      return String(node.name ?? node.value?.value ?? node.value?.name ?? node.type);
  }
}

function firstChild(node: AstNode): AstNode | undefined {
  return listNodes(node.children)[0];
}

function maxOfSelectorList(selectorList: AstNode): Specificity {
  const calculated = Specificity.calculate(selectorList as object);
  let best: Specificity = { a: 0, b: 0, c: 0 };
  for (const item of calculated) {
    const value = item.toObject();
    if (compareSpecificity(value, best) > 0) best = value;
  }
  return best;
}

function pseudoContribution(node: AstNode): string {
  const name = nodeName(node).toLowerCase();
  const child = firstChild(node);
  if (node.type === 'PseudoClassSelector') {
    if (NESTING_PSEUDO_CLASSES.has(name) && child?.type === 'SelectorList') {
      if (name === 'where') return 'zero (:where)';
      return `max of args ${formatSpecificity(maxOfSelectorList(child))}`;
    }
    if ((name === 'nth-child' || name === 'nth-last-child') && child?.type === 'Nth' && child.selector) {
      return `+1 b plus max of args ${formatSpecificity(maxOfSelectorList(child.selector))}`;
    }
    return '+1 b';
  }
  if (child?.type === 'Selector') {
    const argument = Specificity.calculateForAST(child as object).toObject();
    return `+1 c plus argument ${formatSpecificity(argument)}`;
  }
  return '+1 c';
}

function breakdownParts(selectorAst: AstNode): SelectorBreakdown['parts'] {
  const parts: SelectorBreakdown['parts'] = [];
  for (const node of listNodes(selectorAst.children)) {
    const token = serializeNode(node);
    if (node.type === 'IdSelector') {
      parts.push({ token, kind: 'id', contribution: '+1 a' });
    } else if (node.type === 'ClassSelector') {
      parts.push({ token, kind: 'class', contribution: '+1 b' });
    } else if (node.type === 'AttributeSelector') {
      parts.push({ token, kind: 'attribute', contribution: '+1 b' });
    } else if (node.type === 'PseudoClassSelector') {
      parts.push({ token, kind: 'pseudo-class', contribution: pseudoContribution(node) });
    } else if (node.type === 'PseudoElementSelector') {
      parts.push({ token, kind: 'pseudo-element', contribution: pseudoContribution(node) });
    } else if (node.type === 'TypeSelector') {
      if (node.name === '*') parts.push({ token, kind: 'universal', contribution: 'zero' });
      else parts.push({ token, kind: 'type', contribution: '+1 c' });
    } else if (node.type === 'UniversalSelector') {
      parts.push({ token, kind: 'universal', contribution: 'zero' });
    }
  }
  return parts;
}

export function analyzeSelector(selector: string): SelectorBreakdown {
  const input = selector.trim();
  if (input === '') {
    return { selector, specificity: { a: 0, b: 0, c: 0 }, parts: [], error: 'Empty selector.' };
  }
  try {
    const calculated = Specificity.calculate(input);
    if (calculated.length !== 1) {
      return {
        selector,
        specificity: { a: 0, b: 0, c: 0 },
        parts: [],
        error: 'Enter one selector per line; comma-separated selector lists are not combined.',
      };
    }
    const result = calculated[0];
    return {
      selector,
      specificity: result.toObject(),
      parts: breakdownParts(result.selector as AstNode),
    };
  } catch (e) {
    const raw = e instanceof Error ? e.message : 'Unparseable selector.';
    const detail = raw.includes(' to SelectorList: ') ? raw.slice(raw.indexOf(' to SelectorList: ') + ' to SelectorList: '.length) : raw;
    return {
      selector,
      specificity: { a: 0, b: 0, c: 0 },
      parts: [],
      error: `Invalid selector: ${detail}`,
    };
  }
}

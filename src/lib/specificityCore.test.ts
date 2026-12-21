import { describe, it, expect } from 'vitest';
import { analyzeSelector, compareSpecificity, formatSpecificity } from './specificityCore';

// reference values from the CSS Selectors Level 4 spec examples
describe('spec reference examples', () => {
  const cases: [string, number, number, number][] = [
    // from w3.org/TR/selectors-4/#specificity-rules
    ['*', 0, 0, 0],
    ['li', 0, 0, 1],
    ['ul li', 0, 0, 2],
    ['ul ol+li', 0, 0, 3],
    ['h1 + *[rel=up]', 0, 1, 1],
    ['ul ol li.red', 0, 1, 3],
    ['li.red.level', 0, 2, 1],
    ['#x34y', 1, 0, 0],
    ['#s12:not(foo)', 1, 0, 1],
  ];
  for (const [sel, a, b, c] of cases) {
    it(`${sel} → (${a},${b},${c})`, () => {
      const r = analyzeSelector(sel);
      expect(r.error).toBeUndefined();
      expect(r.specificity).toEqual({ a, b, c });
    });
  }
});

describe(':where() zero contribution', () => {
  it(':where with highly specific argument still contributes zero', () => {
    const r = analyzeSelector(':where(#id.class) div');
    expect(r.specificity).toEqual({ a: 0, b: 0, c: 1 });
  });
  it(':where nested inside :is — outer takes max of args including zero', () => {
    // :is(:where(#x), .y) — args are zero and (0,1,0); max is (0,1,0)
    const r = analyzeSelector(':is(:where(#x), .y)');
    expect(r.specificity).toEqual({ a: 0, b: 1, c: 0 });
  });
});

describe(':is()/:not() take most specific argument', () => {
  it(':is picks the max of its argument list', () => {
    const r = analyzeSelector(':is(#id, .class, div)');
    expect(r.specificity).toEqual({ a: 1, b: 0, c: 0 });
  });
  it(':not with list argument picks max', () => {
    const r = analyzeSelector(':not(.a, #b)');
    expect(r.specificity).toEqual({ a: 1, b: 0, c: 0 });
  });
  it(':has counts its argument', () => {
    const r = analyzeSelector('div:has(> img)');
    expect(r.specificity).toEqual({ a: 0, b: 0, c: 2 });
  });
});

describe('pseudo-elements vs pseudo-classes', () => {
  it('double-colon pseudo-elements count in c', () => {
    const r = analyzeSelector('p::before');
    expect(r.specificity).toEqual({ a: 0, b: 0, c: 2 });
  });
  it('legacy single-colon pseudo-elements count in c', () => {
    const r = analyzeSelector('p:before');
    expect(r.specificity).toEqual({ a: 0, b: 0, c: 2 });
  });
  it('pseudo-classes count in b', () => {
    const r = analyzeSelector('a:hover');
    expect(r.specificity).toEqual({ a: 0, b: 1, c: 1 });
  });
  it('nth-child functional pseudo-class counts in b once', () => {
    const r = analyzeSelector('li:nth-child(2n+1)');
    expect(r.specificity).toEqual({ a: 0, b: 1, c: 1 });
  });
});

describe('comparison and formatting', () => {
  it('compare orders by a then b then c', () => {
    expect(compareSpecificity({ a: 1, b: 0, c: 0 }, { a: 0, b: 10, c: 10 })).toBeGreaterThan(0);
    expect(compareSpecificity({ a: 0, b: 1, c: 0 }, { a: 0, b: 0, c: 5 })).toBeGreaterThan(0);
  });
  it('formats as (a,b,c)', () => {
    expect(formatSpecificity({ a: 1, b: 2, c: 3 })).toBe('(1,2,3)');
  });
});

describe('adversarial input handling', () => {
  it('rejects empty input honestly', () => {
    expect(analyzeSelector('  ').error).toBeTruthy();
  });
  it('rejects unclosed attribute bracket', () => {
    expect(analyzeSelector('div[class="x').error).toMatch(/invalid selector/i);
  });
  it('rejects unclosed pseudo parenthesis', () => {
    expect(analyzeSelector(':not(.a').error).toMatch(/invalid selector/i);
  });
  it('handles quoted brackets inside attribute selectors', () => {
    const r = analyzeSelector('[data-x="]"]');
    expect(r.error).toBeUndefined();
    expect(r.specificity).toEqual({ a: 0, b: 1, c: 0 });
  });
  it('nested parens inside :not do not confuse depth counting', () => {
    const r = analyzeSelector(':not(:is(.a))');
    expect(r.error).toBeUndefined();
    expect(r.specificity).toEqual({ a: 0, b: 1, c: 0 });
  });
  it('accepts valid escaped identifiers', () => {
    expect(analyzeSelector('.\\31 23').specificity).toEqual({ a: 0, b: 1, c: 0 });
    expect(analyzeSelector('.caf\\e9').specificity).toEqual({ a: 0, b: 1, c: 0 });
  });
  it('accepts valid Unicode identifiers', () => {
    expect(analyzeSelector('#उदाहरण').specificity).toEqual({ a: 1, b: 0, c: 0 });
  });
  it('accepts namespace type selectors', () => {
    expect(analyzeSelector('svg|a').specificity).toEqual({ a: 0, b: 0, c: 1 });
  });
  it('counts slotted pseudo-element arguments', () => {
    expect(analyzeSelector('::slotted(span)').specificity).toEqual({ a: 0, b: 0, c: 2 });
  });
  it('counts nth-child of-selector arguments', () => {
    expect(analyzeSelector('li:nth-child(2n+1 of .x,#y)').specificity).toEqual({ a: 1, b: 1, c: 1 });
  });
  it('serializes negative nth coefficients without malformed signs', () => {
    const r = analyzeSelector('li:nth-child(2n-1)');
    expect(r.error).toBeUndefined();
    expect(r.parts.some((part) => part.token.includes('2n-1'))).toBe(true);
  });
  it('rejects comma-separated selector lists rather than combining them', () => {
    expect(analyzeSelector('div, span').error).toMatch(/one selector per line/i);
  });
});

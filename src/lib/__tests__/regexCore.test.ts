import { describe, it, expect } from 'vitest';
import { highlightSegments, testRegex, codePointAt } from '../regexCore';

function reassemble(segments: { text: string }[]): string {
  return segments.map((s) => s.text).join('');
}

function countLoneSurrogates(segments: { text: string }[]): number {
  let lone = 0;
  for (const s of segments) {
    for (let i = 0; i < s.text.length; i++) {
      const c = s.text.charCodeAt(i);
      const isHigh = c >= 0xd800 && c <= 0xdbff;
      const isLow = c >= 0xdc00 && c <= 0xdfff;
      if (isHigh) {
        const next = i + 1 < s.text.length ? s.text.charCodeAt(i + 1) : 0;
        if (next < 0xdc00 || next > 0xdfff) lone++;
      } else if (isLow) {
        const prev = i > 0 ? s.text.charCodeAt(i - 1) : 0;
        if (prev < 0xd800 || prev > 0xdbff) lone++;
      }
    }
  }
  return lone;
}

describe('highlightSegments — reassembly invariant', () => {
  const cases: Array<[string, string, string]> = [
    ['a*', '', 'aaa'],
    ['a*', '', 'bbb'],
    ['^', '', 'abc'],
    ['$', '', 'abc'],
    ['\\b', '', 'hello world'],
    ['x?', '', 'axbx'],
    ['', '', 'abc'],
    ['a*', 'g', 'aaa'],
    ['(?:)', '', 'ab'],
    ['\\d*', '', 'a1b22c'],
    ['x*', 'g', 'a😀b'],
    ['\\b', 'g', '😀 test 🎉'],
    ['a?', 'g', '😀😀😀'],
    ['.', 'g', 'abc'],
    ['l', 'g', 'hello world'],
  ];
  for (const [pattern, flags, input] of cases) {
    it(`/${pattern}/${flags} on ${JSON.stringify(input)} reassembles exactly`, () => {
      const segs = highlightSegments(pattern, flags, input);
      expect(reassemble(segs)).toBe(input);
    });
  }
});

describe('highlightSegments — surrogate integrity', () => {
  it('never emits lone surrogate halves for zero-width patterns with g', () => {
    // regression pin: before the fix, x*/g on emoji text split the pair
    // across segment boundaries — the exactness tool corrupted its display
    const segs = highlightSegments('x*', 'g', 'a😀b');
    expect(countLoneSurrogates(segs)).toBe(0);
  });
  it('keeps matched astral characters whole', () => {
    const segs = highlightSegments('😀', 'g', 'x😀y');
    const matched = segs.filter((s) => s.matched);
    expect(matched.length).toBe(1);
    expect(matched[0].text).toBe('😀');
  });
});

describe('highlightSegments — match correctness', () => {
  it('marks actual matches as matched', () => {
    const segs = highlightSegments('l', 'g', 'hello');
    const matchedText = segs.filter((s) => s.matched).map((s) => s.text).join('');
    expect(matchedText).toBe('ll');
  });
  it('single-match mode without g stops at the first match', () => {
    const segs = highlightSegments('l', '', 'hello');
    const matchedCount = segs.filter((s) => s.matched && s.text.length > 0).length;
    expect(matchedCount).toBe(1);
  });
  it('invalid patterns fall back to unmatched plaintext rather than throwing', () => {
    const segs = highlightSegments('([', 'g', 'abc');
    expect(reassemble(segs)).toBe('abc');
    expect(segs.every((s) => !s.matched)).toBe(true);
  });
});

describe('codePointAt', () => {
  it('returns two units for a surrogate pair', () => {
    expect(codePointAt('😀b', 0)).toBe('😀');
    expect(codePointAt('😀b', 0).length).toBe(2);
  });
  it('returns one unit for BMP characters', () => {
    expect(codePointAt('ab', 0)).toBe('a');
  });
  it('does not invent a pair for a genuine lone high surrogate', () => {
    expect(codePointAt('\ud83dx', 0)).toBe('\ud83d');
  });
});

describe('testRegex', () => {
  it('returns all matches with g, first-match array without', () => {
    expect(testRegex('l', 'g', 'hello').matches).toEqual(['l', 'l']);
    const single = testRegex('l', '', 'hello');
    expect(single.matches[0]).toBe('l');
  });
  it('reports compile errors as error strings, never throws', () => {
    const r = testRegex('([', '', 'x');
    expect(r.error).toBeTruthy();
    expect(r.matches).toEqual([]);
  });
  it('empty pattern is a no-op, not an error', () => {
    expect(testRegex('', 'g', 'abc')).toEqual({ matches: [], error: null });
  });
});

import { describe, it, expect } from 'vitest';
import { formatJson } from '../jsonCore';

describe('jsonCore exactness', () => {
  it('beautifies with exactly two-space indentation', () => {
    const r = formatJson('{"a":1,"b":[1,2]}');
    expect(r.error).toBeNull();
    expect(r.formatted).toBe('{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
  });

  it('empty input is neither formatted nor an error', () => {
    expect(formatJson('')).toEqual({ formatted: '', error: null });
    expect(formatJson('   ')).toEqual({ formatted: '', error: null });
  });

  it('key order and unicode survive the round-trip byte-exactly', () => {
    const r = formatJson('{"z":"இ","a":"🚀"}');
    expect(r.formatted).toContain('"z": "இ"');
    expect(r.formatted).toContain('"a": "🚀"');
    // z before a — input order preserved, not sorted
    expect(r.formatted.indexOf('"z"')).toBeLessThan(r.formatted.indexOf('"a"'));
  });

  it('invalid JSON reports the line the error is around', () => {
    const r = formatJson('{\n"a": 1,\n"b": broken\n}');
    expect(r.error).toBeTruthy();
    expect(r.error).toMatch(/around line 3/);
  });

  it('error on the first line reports line 1, never 0 or negative', () => {
    const r = formatJson('{broken');
    expect(r.error).toMatch(/around line 1/);
  });

  it('never throws — malformed input always returns the error channel', () => {
    for (const bad of ['{', '[1,', '{"a":}', 'undefined', "{'single'}", '{"a":1} trailing']) {
      const r = formatJson(bad);
      expect(r.error).toBeTruthy();
      expect(r.formatted).toBe('');
    }
  });
});

describe('locateJsonErrorOffset cross-validation', () => {
  it('agrees with JSON.parse on validity across an adversarial corpus', async () => {
    const { locateJsonErrorOffset } = await import('../jsonCore');
    const corpus = [
      '{"a":1}', '[1,2,3]', '"str"', '42', '-3.14e+10', 'true', 'false', 'null',
      '{"nested":{"deep":[1,{"x":null}]}}', '[]', '{}', '"\\u00e9"',
      // invalid:
      '{', '[', '{"a"}', '{"a":}', '{"a":1,}', '[1,]', '[1 2]', '{"a" 1}',
      'tru', 'nul', '01', '+1', '.5', '1e', '{"a":1}x', '"unterminated',
      "{'single'}", '{a:1}', '[}', '{]', '', '   ', 'undefined', 'NaN',
      '{"a":1,"b":2} trailing', '"\\x"', '1.2.3', '--1',
    ];
    for (const c of corpus) {
      let parseValid = true;
      try { JSON.parse(c); } catch { parseValid = false; }
      const scannerValid = locateJsonErrorOffset(c) === -1;
      // the scanner may reject inputs JSON.parse accepts only if it has a bug —
      // and vice versa. They implement the same grammar; disagreement = defect.
      expect(scannerValid, `corpus entry ${JSON.stringify(c)}: scanner=${scannerValid} parse=${parseValid}`).toBe(parseValid);
    }
  });

  it('rejects unescaped control characters inside strings exactly where JSON.parse does', async () => {
    const { locateJsonErrorOffset } = await import('../jsonCore');
    // Literal control characters inside a JSON string are invalid — the scanner
    // previously passed them through, so the line enrichment silently died for
    // exactly this input class (regression pin for the 2026-12-19 fix).
    for (const src of ['{"a": "x\ty"}', '{"a": "x\ny"}', '{"a": "x\u0007y"}'.replace('\\u0007', '\u0007')]) {
      let parseValid = true;
      try { JSON.parse(src); } catch { parseValid = false; }
      expect(parseValid).toBe(false); // sanity: the corpus entries really are invalid
      expect(locateJsonErrorOffset(src), JSON.stringify(src)).toBeGreaterThanOrEqual(0);
    }
    // and the escaped forms remain valid on both sides
    expect(locateJsonErrorOffset('{"a": "x\\ty"}')).toBe(-1);
    expect(locateJsonErrorOffset('{"a": "x\\ny"}')).toBe(-1);
  });

  it('error offsets land on the exact error line for multi-line inputs', async () => {
    const { locateJsonErrorOffset } = await import('../jsonCore');
    const cases: Array<[string, number]> = [
      ['{\n"a": 1,\n"b": broken\n}', 3],
      ['{\n  "a": 1\n  "b": 2\n}', 3],   // missing comma — error at the '"' opening line 3
      ['[\n1,\n2,\n]', 4],               // trailing comma — error at the ']' on line 4
    ];
    for (const [src, line] of cases) {
      const off = locateJsonErrorOffset(src);
      expect(off).toBeGreaterThanOrEqual(0);
      expect(src.substring(0, off).split('\n').length, JSON.stringify(src)).toBe(line);
    }
  });
});

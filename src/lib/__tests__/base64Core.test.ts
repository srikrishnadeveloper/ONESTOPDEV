import { describe, it, expect } from 'vitest';
import {
  bytesToBase64,
  base64ToBytes,
  encodeTextToBase64,
  decodeBase64ToText,
  isValidBase64,
} from '../base64Core';

describe('base64Core exactness', () => {
  it('encodes ASCII exactly per RFC 4648', () => {
    expect(encodeTextToBase64('hello world')).toBe('aGVsbG8gd29ybGQ=');
    expect(encodeTextToBase64('')).toBe('');
    expect(encodeTextToBase64('f')).toBe('Zg==');
    expect(encodeTextToBase64('fo')).toBe('Zm8=');
    expect(encodeTextToBase64('foo')).toBe('Zm9v');
  });

  it('handles Unicode through the UTF-8 contract — raw btoa would throw', () => {
    // 'இ' (Tamil) is U+0B87 — outside latin1. UTF-8 bytes E0 AE 87 → 4K6H
    expect(encodeTextToBase64('இ')).toBe('4K6H');
    expect(decodeBase64ToText('4K6H')).toBe('இ');
  });

  it('round-trips emoji and mixed scripts byte-exactly', () => {
    const samples = ['🚀 launch', 'café — naïve', '', 'a'.repeat(5000)];
    for (const s of samples) {
      expect(decodeBase64ToText(encodeTextToBase64(s))).toBe(s);
    }
  });

  it('byte-level round-trip preserves arbitrary binary', () => {
    const bytes = new Uint8Array(256);
    for (let i = 0; i < 256; i++) bytes[i] = i;
    const out = base64ToBytes(bytesToBase64(bytes));
    expect(out.length).toBe(256);
    for (let i = 0; i < 256; i++) expect(out[i]).toBe(i);
  });

  it('large inputs survive the chunked encoding path (chunk boundary at 0x8000)', () => {
    const bytes = new Uint8Array(0x8000 + 10).fill(65);
    const out = base64ToBytes(bytesToBase64(bytes));
    expect(out.length).toBe(0x8000 + 10);
    expect(out[0]).toBe(65);
    expect(out[0x8000]).toBe(65);
  });

  it('validates base64 alphabet honestly', () => {
    expect(isValidBase64('aGVsbG8=')).toBe(true);
    expect(isValidBase64('not valid!')).toBe(false);
    expect(isValidBase64('has space')).toBe(false);
  });
});

describe('isValidBase64 exactness (agrees with atob)', () => {
  // The validator must agree with the decoder it gates — a validity oracle
  // that disagrees with atob is how "valid" input crashes decoding.
  const cases: Array<[string, boolean]> = [
    ['ab==cd', false],   // padding in the middle
    ['a', false],        // length 1 — impossible quantum
    ['abcde', false],    // not a multiple of 4
    ['=abc', false],     // leading padding
    ['ab=c', false],     // interior padding + bad length
    ['a===', false],     // three padding chars
    ['QQ==', true],
    ['QQQ=', true],
    ['QQQQ', true],
    ['aGVsbG8=', true],
  ];
  it.each(cases)('isValidBase64(%j) === %s', (input, expected) => {
    expect(isValidBase64(input)).toBe(expected);
    let atobOk = true;
    try { atob(input); } catch { atobOk = false; }
    expect(atobOk).toBe(expected);
  });
});

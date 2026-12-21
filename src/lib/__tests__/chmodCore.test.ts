import { describe, it, expect } from 'vitest';
import { parseOctal, toOctal, toSymbolic, parseSymbolic } from '../chmodCore';

describe('parseOctal', () => {
  it('parses 755 as owner rwx, group/other r-x', () => {
    const r = parseOctal('755');
    if ('error' in r) throw new Error(r.error);
    expect(r.bits.owner).toEqual({ r: true, w: true, x: true });
    expect(r.bits.group).toEqual({ r: true, w: false, x: true });
    expect(r.bits.other).toEqual({ r: true, w: false, x: true });
    expect(r.special).toBe(0);
  });

  it('parses four-digit octal with special bits', () => {
    const r = parseOctal('4755');
    if ('error' in r) throw new Error(r.error);
    expect(r.special).toBe(4);
  });

  it('rejects non-octal and wrong lengths honestly', () => {
    expect('error' in parseOctal('888')).toBe(true);
    expect('error' in parseOctal('75')).toBe(true);
    expect('error' in parseOctal('')).toBe(true);
    expect('error' in parseOctal('abcd')).toBe(true);
  });
});

describe('toOctal/toSymbolic round trips', () => {
  it('octal -> bits -> octal is identity for all 512 permission combos', () => {
    for (let n = 0; n < 512; n++) {
      const oct = n.toString(8).padStart(3, '0');
      const parsed = parseOctal(oct);
      if ('error' in parsed) throw new Error(parsed.error);
      expect(toOctal(parsed.bits)).toBe(oct);
    }
  });

  it('renders 755 as rwxr-xr-x', () => {
    const parsed = parseOctal('755');
    if ('error' in parsed) throw new Error(parsed.error);
    expect(toSymbolic(parsed.bits, parsed.special)).toBe('rwxr-xr-x');
  });

  it('renders 644 as rw-r--r--', () => {
    const parsed = parseOctal('644');
    if ('error' in parsed) throw new Error(parsed.error);
    expect(toSymbolic(parsed.bits, parsed.special)).toBe('rw-r--r--');
  });

  it('renders setuid/setgid/sticky ls-style over execute positions', () => {
    // 4755 -> rwsr-xr-x ; 1777 -> rwxrwxrwt ; 4750-ish with no owner x -> rwS
    const setuid = parseOctal('4755');
    if ('error' in setuid) throw new Error(setuid.error);
    expect(toSymbolic(setuid.bits, setuid.special)).toBe('rwsr-xr-x');
    const sticky = parseOctal('1777');
    if ('error' in sticky) throw new Error(sticky.error);
    expect(toSymbolic(sticky.bits, sticky.special)).toBe('rwxrwxrwt');
    const noExec = parseOctal('4644');
    if ('error' in noExec) throw new Error(noExec.error);
    expect(toSymbolic(noExec.bits, noExec.special)[2]).toBe('S');
  });

  it('symbolic round-trips through octal', () => {
    const r = parseSymbolic('rwxr-xr-x');
    if ('error' in r) throw new Error(r.error);
    expect(toOctal(r.bits)).toBe('755');
  });

  it('symbolic parsing extracts special bits', () => {
    const r = parseSymbolic('rwxrwxrwt');
    if ('error' in r) throw new Error(r.error);
    expect(r.special).toBe(1);
    expect(r.bits.other.x).toBe(true);
  });

  it('rejects malformed symbolic honestly', () => {
    expect('error' in parseSymbolic('rwxr-xr')).toBe(true);
    expect('error' in parseSymbolic('rwxr-xr-x!')).toBe(true);
  });

  it('rejects impossible special-bit placements instead of silently dropping them', () => {
    expect('error' in parseSymbolic('swxr-xr-x')).toBe(true);
    expect('error' in parseSymbolic('rwxr-xrws')).toBe(true);
    expect('error' in parseSymbolic('rwtr-xr-x')).toBe(true);
    expect('error' in parseSymbolic('rwxr-xrwT')).toBe(true);
  });
});

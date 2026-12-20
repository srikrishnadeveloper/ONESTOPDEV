import { describe, it, expect } from 'vitest';
import { parseHexColor, contrastRatio, evaluateContrast, suggestFallback, relativeLuminance } from '../contrastCore';

describe('parseHexColor', () => {
  it('parses six-digit hex with or without the hash', () => {
    expect(parseHexColor('#1a2b3c')).toEqual({ r: 26, g: 43, b: 60 });
    expect(parseHexColor('1a2b3c')).toEqual({ r: 26, g: 43, b: 60 });
  });
  it('expands three-digit shorthand', () => {
    expect(parseHexColor('#abc')).toEqual({ r: 170, g: 187, b: 204 });
  });
  it('rejects malformed input honestly', () => {
    expect(() => parseHexColor('red')).toThrow();
    expect(() => parseHexColor('#12345')).toThrow();
  });
});

describe('contrastRatio — the reference values are the WCAG spec examples', () => {
  it('black on white is exactly 21:1', () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 0);
  });
  it('identical colors are exactly 1:1', () => {
    expect(contrastRatio({ r: 100, g: 100, b: 100 }, { r: 100, g: 100, b: 100 })).toBeCloseTo(1, 5);
  });
  it('is symmetric — order does not matter', () => {
    const a = { r: 30, g: 60, b: 90 };
    const b = { r: 200, g: 210, b: 220 };
    expect(contrastRatio(a, b)).toBeCloseTo(contrastRatio(b, a), 8);
  });
  it('white luminance is 1 and black is 0', () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
  });
});

describe('evaluateContrast', () => {
  it('applies the WCAG thresholds correctly', () => {
    const pass = evaluateContrast(7.1);
    expect(pass.aaaNormal).toBe(true);
    const mid = evaluateContrast(4.6);
    expect(mid.aaNormal).toBe(true);
    expect(mid.aaaNormal).toBe(false);
    const large = evaluateContrast(3.5);
    expect(large.aaNormal).toBe(false);
    expect(large.aaLarge).toBe(true);
    const fail = evaluateContrast(2);
    expect(fail.aaLarge).toBe(false);
  });
});

describe('suggestFallback', () => {
  it('recommends the higher-contrast partner for a given color', () => {
    // dark input pairs best with white; light input pairs best with black
    expect(suggestFallback({ r: 20, g: 20, b: 30 })).toBe('white');
    expect(suggestFallback({ r: 240, g: 240, b: 230 })).toBe('black');
  });
});

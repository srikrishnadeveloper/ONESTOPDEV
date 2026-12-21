import { describe, it, expect } from 'vitest';
import { slugify, analyzeSlug } from './slugifyCore';

describe('slugify basics', () => {
  it('lowercases and hyphenates whitespace', () => {
    expect(slugify('Hello World Example')).toBe('hello-world-example');
  });
  it('strips punctuation', () => {
    expect(slugify("It's a test! (really)")).toBe('its-a-test-really');
  });
  it('collapses repeated whitespace and hyphens', () => {
    expect(slugify('too   many---spaces')).toBe('too-many-spaces');
  });
  it('trims leading and trailing separators', () => {
    expect(slugify('  --padded--  ')).toBe('padded');
  });
  it('handles empty input', () => {
    expect(slugify('')).toBe('');
    expect(slugify('   ')).toBe('');
  });
});

describe('diacritic folding', () => {
  it('folds common Latin diacritics', () => {
    expect(slugify('Café au lait')).toBe('cafe-au-lait');
  });
  it('folds ß to ss', () => {
    expect(slugify('Weiß')).toBe('weiss');
  });
  it('folds ligatures', () => {
    expect(slugify('Æsop')).toBe('aesop');
  });
});

describe('Unicode handling', () => {
  it('preserves non-Latin scripts by default', () => {
    expect(slugify('हिन्दी शीर्षक')).toBe('हिन्दी-शीर्षक');
  });
  it('strips them in asciiOnly mode', () => {
    expect(slugify('हिन्दी test', { asciiOnly: true })).toBe('test');
  });
  it('preserves numbers', () => {
    expect(slugify('Top 10 Tips')).toBe('top-10-tips');
  });
});

describe('maxLength truncation', () => {
  it('never cuts mid-word when close to a boundary', () => {
    const r = slugify('alpha beta gamma delta', { maxLength: 14 });
    expect(r.length).toBeLessThanOrEqual(14);
    expect(r.endsWith('-')).toBe(false);
    // 'alpha beta g' would cut mid-'gamma' — must drop back to 'alpha-beta'
    expect(r).toBe('alpha-beta');
  });
  it('truncates exactly when no word boundary helps', () => {
    const r = slugify('abcdefghijklmnop', { maxLength: 8 });
    expect(r).toBe('abcdefgh');
  });
});

describe('analyzeSlug honesty', () => {
  it('counts characters in code points not UTF-16 units', () => {
    const r = analyzeSlug('🎉 party');
    expect(r.charsIn).toBe(7); // emoji(1) + space(1) + party(5) — emoji counted as one code point, not two UTF-16 units
  });
  it('reports folded characters', () => {
    const r = analyzeSlug('café');
    expect(r.folded).toBe(1);
  });
});

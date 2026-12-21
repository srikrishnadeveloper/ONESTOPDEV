import { describe, it, expect } from 'vitest';
import { encodeEntities, decodeEntities, analyzeEntities } from './htmlEntitiesCore';

describe('encodeEntities minimal mode', () => {
  it('encodes the five structural characters', () => {
    expect(encodeEntities('<a href="x">&\'')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  });
  it('leaves ordinary text untouched', () => {
    expect(encodeEntities('hello world')).toBe('hello world');
  });
  it('leaves Unicode untouched in minimal mode', () => {
    expect(encodeEntities('हिन्दी')).toBe('हिन्दी');
  });
});

describe('encodeEntities numeric mode', () => {
  it('encodes non-ASCII as decimal numeric entities', () => {
    expect(encodeEntities('é', 'numeric')).toBe('&#233;');
  });
  it('encodes astral characters as single entities — not surrogate pairs', () => {
    // 🎉 is U+1F389 — a broken implementation emits two entities from UTF-16 units
    expect(encodeEntities('🎉', 'numeric')).toBe('&#127881;');
  });
});

describe('decodeEntities', () => {
  it('decodes named entities', () => {
    expect(decodeEntities('&lt;div&gt;&amp;')).toBe('<div>&');
  });
  it('decodes decimal numeric entities', () => {
    expect(decodeEntities('&#233;')).toBe('é');
  });
  it('decodes hex numeric entities', () => {
    expect(decodeEntities('&#x1F389;')).toBe('🎉');
  });
  it('decodes astral decimal to correct single character', () => {
    expect(decodeEntities('&#127881;')).toBe('🎉');
  });
  it('round-trips minimal encode losslessly', () => {
    const original = '<script>alert("x&y")</script>';
    expect(decodeEntities(encodeEntities(original))).toBe(original);
  });
  it('round-trips numeric mode losslessly for mixed Unicode', () => {
    const original = 'தமிழ் <b> 🎉 & "quoted"';
    expect(decodeEntities(encodeEntities(original, 'numeric'))).toBe(original);
  });
  it('leaves unknown entities literally — never guesses', () => {
    expect(decodeEntities('&bogus; &notrealentity;')).toBe('&bogus; &notrealentity;');
  });
  it('leaves invalid code points literally', () => {
    // 0xD800 is a lone surrogate — not a valid scalar value
    expect(decodeEntities('&#55296;')).toBe('&#55296;');
    expect(decodeEntities('&#99999999;')).toBe('&#99999999;');
  });
  it('does not double-decode ampersand-first sequences', () => {
    // '&amp;lt;' decodes to '&lt;' — a literal entity reference, NOT '<'
    expect(decodeEntities('&amp;lt;')).toBe('&lt;');
  });
});

describe('analyzeEntities', () => {
  it('counts entities and unknowns', () => {
    const r = analyzeEntities('&lt; &bogus; &#233;');
    expect(r.entities).toBe(3);
    expect(r.unknown).toBe(1);
    expect(r.decoded).toBe('< &bogus; é');
  });
});

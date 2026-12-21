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
  it('decodes uppercase hexadecimal references', () => {
    expect(decodeEntities('&#X1F389;')).toBe('🎉');
  });
  it('decodes the complete HTML named-reference table', () => {
    expect(decodeEntities('&CounterClockwiseContourIntegral;')).toBe('∳');
    expect(decodeEntities('&bigtriangleup;')).toBe('△');
  });
  it('replaces malformed numeric scalar values per HTML rules', () => {
    // 0xD800 is a lone surrogate and 99999999 is beyond Unicode's range.
    // HTML does not silently pass those through as if they were valid.
    expect(decodeEntities('&#55296;')).toBe('�');
    expect(decodeEntities('&#99999999;')).toBe('�');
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
    expect(r.replaced).toBe(0);
    expect(r.decoded).toBe('< &bogus; é');
  });
  it('counts malformed numeric replacements separately', () => {
    const r = analyzeEntities('&#55296; &#128512;');
    expect(r.entities).toBe(2);
    expect(r.unknown).toBe(0);
    expect(r.replaced).toBe(1);
    expect(r.decoded).toBe('� 😀');
  });
});

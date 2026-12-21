import { describe, it, expect } from 'vitest';
import { scanInvisible, visualizeInvisible, stripInvisible } from '../invisibleCharsCore';

describe('scanInvisible', () => {
  it('finds nothing in clean text', () => {
    expect(scanInvisible('hello world 123')).toEqual([]);
  });

  it('keeps normal whitespace visible (space, tab, newline, cr)', () => {
    expect(scanInvisible('a b\tc\nd\re')).toEqual([]);
  });

  it('detects zero-width space with correct count and position', () => {
    const hits = scanInvisible('ab\u200bcd');
    expect(hits).toHaveLength(1);
    expect(hits[0].codePoint).toBe(0x200b);
    expect(hits[0].name).toBe('zero width space');
    expect(hits[0].count).toBe(1);
    expect(hits[0].positions).toEqual([2]);
  });

  it('aggregates repeated occurrences and caps positions', () => {
    const text = '\u00a0'.repeat(80);
    const hits = scanInvisible(text);
    expect(hits).toHaveLength(1);
    expect(hits[0].count).toBe(80);
    expect(hits[0].positions.length).toBe(50);
  });

  it('detects the BOM / zero width no-break space', () => {
    const hits = scanInvisible('\ufeffhello');
    expect(hits[0].codePoint).toBe(0xfeff);
    expect(hits[0].positions).toEqual([0]);
  });

  it('detects non-breaking space (the classic copy-paste breaker)', () => {
    expect(scanInvisible('a\u00a0b').map(h => h.name)).toContain('no-break space');
  });

  it('detects directional override characters (trojan-source class)', () => {
    const hits = scanInvisible('x\u202ey');
    expect(hits.map(h => h.name)).toContain('right-to-left override');
  });

  it('detects control characters below 0x20 except structural whitespace', () => {
    const hits = scanInvisible('a\x07b'); // BEL
    expect(hits).toHaveLength(1);
    expect(hits[0].codePoint).toBe(7);
  });

  it('detects ideographic space', () => {
    expect(scanInvisible('\u3000').map(h => h.codePoint)).toContain(0x3000);
  });

  it('sorts hits by descending count', () => {
    const hits = scanInvisible('\u200b\u200b\u00a0');
    expect(hits[0].codePoint).toBe(0x200b);
    expect(hits[1].codePoint).toBe(0x00a0);
  });

  it('handles astral-plane characters without corrupting offsets', () => {
    // emoji is 2 UTF-16 units: the ZWJ inside family emoji must be found
    const hits = scanInvisible('a😀\u200db');
    expect(hits[0].positions[0]).toBe(3); // 1 + 2 (surrogate pair width)
  });

  it('empty string scans clean', () => {
    expect(scanInvisible('')).toEqual([]);
  });
});

describe('visualizeInvisible', () => {
  it('replaces invisible chars with visible U+ markers', () => {
    expect(visualizeInvisible('a\u200bb')).toBe('a[U+200B]b');
  });

  it('leaves clean text untouched', () => {
    expect(visualizeInvisible('plain text')).toBe('plain text');
  });

  it('pads hex to 4 digits', () => {
    expect(visualizeInvisible('\x07')).toBe('[U+0007]');
  });
});

describe('stripInvisible', () => {
  it('round-trips clean text', () => {
    expect(stripInvisible('nothing to strip')).toBe('nothing to strip');
  });

  it('removes exactly the invisible characters', () => {
    expect(stripInvisible('a\u200bb\u00a0c')).toBe('abc');
  });

  it('strip then scan is clean', () => {
    const dirty = 'x\u200b\u00a0\ufeffy';
    expect(scanInvisible(stripInvisible(dirty))).toEqual([]);
  });
});

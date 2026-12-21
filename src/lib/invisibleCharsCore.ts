// Invisible-character inspection. Zero-width and whitespace look-alikes cause
// real bugs (copy-pasted tokens failing equality, broken parsing) — this core
// reports exactly which invisible or non-printing characters appear, where,
// and how many times.

export interface InvisibleHit {
  codePoint: number;
  name: string;
  count: number;
  positions: number[]; // character offsets, capped at MAX_POSITIONS
}

const MAX_POSITIONS = 50;

const NAMED: Record<number, string> = {
  0x00a0: 'no-break space',
  0x00ad: 'soft hyphen',
  0x034f: 'combining grapheme joiner',
  0x061c: 'arabic letter mark',
  0x115f: 'hangul choseong filler',
  0x1160: 'hangul jungseong filler',
  0x17b4: 'khmer vowel inherent aq',
  0x17b5: 'khmer vowel inherent aa',
  0x180e: 'mongolian vowel separator',
  0x2000: 'en quad',
  0x2001: 'em quad',
  0x2002: 'en space',
  0x2003: 'em space',
  0x2004: 'three-per-em space',
  0x2005: 'four-per-em space',
  0x2006: 'six-per-em space',
  0x2007: 'figure space',
  0x2008: 'punctuation space',
  0x2009: 'thin space',
  0x200a: 'hair space',
  0x200b: 'zero width space',
  0x200c: 'zero width non-joiner',
  0x200d: 'zero width joiner',
  0x200e: 'left-to-right mark',
  0x200f: 'right-to-left mark',
  0x2028: 'line separator',
  0x2029: 'paragraph separator',
  0x202a: 'left-to-right embedding',
  0x202b: 'right-to-left embedding',
  0x202c: 'pop directional formatting',
  0x202d: 'left-to-right override',
  0x202e: 'right-to-left override',
  0x205f: 'medium mathematical space',
  0x2060: 'word joiner',
  0x2061: 'function application',
  0x2062: 'invisible times',
  0x2063: 'invisible separator',
  0x2064: 'invisible plus',
  0x2066: 'left-to-right isolate',
  0x2067: 'right-to-left isolate',
  0x2068: 'first strong isolate',
  0x2069: 'pop directional isolate',
  0x206a: 'inhibit symmetric swapping',
  0x206b: 'activate symmetric swapping',
  0x206c: 'inhibit arabic form shaping',
  0x206d: 'activate arabic form shaping',
  0x206e: 'national digit shapes',
  0x206f: 'nominal digit shapes',
  0x3000: 'ideographic space',
  0xfeff: 'zero width no-break space (BOM)',
};

function isInvisible(cp: number): boolean {
  if (NAMED[cp] !== undefined) return true;
  // Other control chars except tab/lf/cr which are visible-as-structure.
  if (cp < 0x20 && cp !== 0x09 && cp !== 0x0a && cp !== 0x0d) return true;
  if (cp >= 0x7f && cp <= 0x9f) return true;
  // Unicode variation selectors and tags blocks are invisible by design.
  if (cp >= 0xfe00 && cp <= 0xfe0f) return true;
  if (cp >= 0xe0000 && cp <= 0xe01ef) return true;
  return false;
}

export function scanInvisible(text: string): InvisibleHit[] {
  const hits = new Map<number, InvisibleHit>();
  let offset = 0;
  for (const char of text) {
    const cp = char.codePointAt(0)!;
    if (isInvisible(cp)) {
      const existing = hits.get(cp);
      if (existing) {
        existing.count += 1;
        if (existing.positions.length < MAX_POSITIONS) existing.positions.push(offset);
      } else {
        hits.set(cp, {
          codePoint: cp,
          name: NAMED[cp] ?? `control character`,
          count: 1,
          positions: [offset],
        });
      }
    }
    offset += char.length; // UTF-16 length so offsets match JS string indexing
  }
  return [...hits.values()].sort((a, b) => b.count - a.count);
}

// Visualizes text with invisible characters replaced by visible markers,
// making copy-paste debugging immediate.
export function visualizeInvisible(text: string): string {
  let out = '';
  for (const char of text) {
    const cp = char.codePointAt(0)!;
    if (isInvisible(cp)) {
      const hex = cp.toString(16).toUpperCase().padStart(4, '0');
      out += `[U+${hex}]`;
    } else {
      out += char;
    }
  }
  return out;
}

export function stripInvisible(text: string): string {
  let out = '';
  for (const char of text) {
    if (!isInvisible(char.codePointAt(0)!)) out += char;
  }
  return out;
}

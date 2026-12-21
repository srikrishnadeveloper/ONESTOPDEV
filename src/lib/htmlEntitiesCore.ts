// HTML entity encode/decode with lossless round-trip guarantee.
// Encode is text → entities; decode reverses named + numeric entities.

const NAMED_ENCODE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// complete inverse map for decode; &#39; is canonical for apostrophe
const NAMED_DECODE: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  nbsp: ' ', copy: '©', reg: '®', trade: '™',
  hellip: '…', mdash: '—', ndash: '–', lsquo: '\u2018', rsquo: '\u2019',
  ldquo: '\u201c', rdquo: '\u201d', laquo: '«', raquo: '»',
  times: '×', divide: '÷', plusmn: '±', deg: '°', micro: 'µ',
  para: '¶', sect: '§', middot: '·', bull: '•', dagger: '†', Dagger: '‡',
  permil: '‰', prime: '′', Prime: '″', euro: '€', pound: '£', yen: '¥', cent: '¢',
  larr: '←', uarr: '↑', rarr: '→', darr: '↓', harr: '↔',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', pi: 'π', sigma: 'σ', omega: 'ω',
  Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Pi: 'Π',
  infin: '∞', ne: '≠', le: '≤', ge: '≥', asymp: '≈', sum: '∑', prod: '∏', radic: '√',
};

export type EncodeMode = 'minimal' | 'numeric' | 'all';

export function encodeEntities(input: string, mode: EncodeMode = 'minimal'): string {
  let out = '';
  // spread iterates by code point, not UTF-16 unit — astral characters survive intact
  for (const ch of input) {
    if (NAMED_ENCODE[ch] !== undefined) {
      out += NAMED_ENCODE[ch];
    } else if (mode === 'numeric' && ch.codePointAt(0)! > 127) {
      out += `&#${ch.codePointAt(0)};`;
    } else if (mode === 'all' && ch !== '\n' && ch !== '\t' && ch !== ' ') {
      out += `&#${ch.codePointAt(0)};`;
    } else {
      out += ch;
    }
  }
  return out;
}

export function decodeEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (whole, body: string) => {
    if (body.startsWith('#x') || body.startsWith('#X')) {
      const cp = parseInt(body.slice(2), 16);
      return validCodePoint(cp) ? String.fromCodePoint(cp) : whole;
    }
    if (body.startsWith('#')) {
      const cp = parseInt(body.slice(1), 10);
      return validCodePoint(cp) ? String.fromCodePoint(cp) : whole;
    }
    return NAMED_DECODE[body] !== undefined ? NAMED_DECODE[body] : whole;
  });
}

function validCodePoint(cp: number): boolean {
  // surrogates are never valid scalar values; beyond-Unicode max is invalid too
  return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff);
}

// how decode must treat unknown entities: leave them literally — never guess
export function analyzeEntities(input: string): { entities: number; unknown: number; decoded: string } {
  let entities = 0;
  let unknown = 0;
  const decoded = input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (whole, body: string) => {
    entities++;
    if (body.startsWith('#')) {
      const cp = body.startsWith('#x') || body.startsWith('#X')
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      if (validCodePoint(cp)) return String.fromCodePoint(cp);
      unknown++;
      return whole;
    }
    if (NAMED_DECODE[body] !== undefined) return NAMED_DECODE[body];
    unknown++;
    return whole;
  });
  return { entities, unknown, decoded };
}

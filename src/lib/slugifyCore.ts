// URL-slug generation with honest Unicode handling.
// ASCII transliteration covers common Latin diacritics; non-Latin scripts are
// preserved by default (modern URLs handle Unicode) with an ASCII-strict option.

const DIACRITIC_FOLD: Record<string, string> = {
  à: 'a', á: 'a', â: 'a', ã: 'a', ä: 'a', å: 'a', æ: 'ae',
  ç: 'c', č: 'c', ć: 'c',
  è: 'e', é: 'e', ê: 'e', ë: 'e',
  ì: 'i', í: 'i', î: 'i', ï: 'i',
  ð: 'd', ñ: 'n',
  ò: 'o', ó: 'o', ô: 'o', õ: 'o', ö: 'o', ø: 'o', œ: 'oe',
  ù: 'u', ú: 'u', û: 'u', ü: 'u',
  ý: 'y', ÿ: 'y',
  š: 's', ž: 'z', ß: 'ss',
  ł: 'l', đ: 'd', þ: 'th',
};

export interface SlugOptions {
  asciiOnly?: boolean;   // strip everything that can't fold to ASCII
  separator?: string;    // default '-'
  maxLength?: number;    // 0 = unlimited; counted in user-visible code points
}

interface SlugBuild {
  slug: string;
  folded: number;
  stripped: number;
}

function removeWhere(input: string, keep: (ch: string) => boolean): { text: string; removed: number } {
  let text = '';
  let removed = 0;
  for (const ch of input) {
    if (keep(ch)) text += ch;
    else removed++;
  }
  return { text, removed };
}

function codePointSlice(input: string, end: number): string {
  return [...input].slice(0, end).join('');
}

function buildSlug(input: string, options: SlugOptions = {}): SlugBuild {
  const sep = options.separator ?? '-';
  let s = input.trim().toLowerCase();
  let folded = 0;
  let stripped = 0;

  // fold diacritics character by character (spread = code-point safe)
  s = [...s].map((ch) => {
    const replacement = DIACRITIC_FOLD[ch];
    if (replacement !== undefined) folded++;
    return replacement ?? ch;
  }).join('');

  // Unicode-normalize remaining composed forms. Only the Latin combining
  // diacritic block is stripped here; combining marks outside U+0300–U+036F are
  // semantic letters in scripts such as Devanagari and must survive below.
  const latinMarks = removeWhere(s.normalize('NFD'), (ch) => {
    const cp = ch.codePointAt(0)!;
    return cp < 0x0300 || cp > 0x036f;
  });
  s = latinMarks.text;
  stripped += latinMarks.removed;

  if (options.asciiOnly) {
    const filtered = removeWhere(s, (ch) => /[a-z0-9\s-]/.test(ch));
    s = filtered.text;
    stripped += filtered.removed;
  } else {
    // Keep unicode letters/numbers/MARKS — \p{M} is essential: Devanagari and
    // other Indic scripts encode vowels and conjuncts as combining marks, and
    // stripping them silently corrupts the text (हिन्दी → हनद).
    const filtered = removeWhere(s, (ch) => /[\p{L}\p{N}\p{M}\s-]/u.test(ch));
    s = filtered.text;
    stripped += filtered.removed;
  }

  // whitespace runs and hyphens collapse to the separator
  s = s.replace(/[\s-]+/g, sep);
  // strip leading/trailing separators
  const esc = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  s = s.replace(new RegExp(`^${esc}+|${esc}+$`, 'g'), '');

  if (options.maxLength && options.maxLength > 0 && [...s].length > options.maxLength) {
    // maxLength is user-visible characters, not UTF-16 units; slicing UTF-16
    // units can leave a lone surrogate half for astral letters.
    const cut = codePointSlice(s, options.maxLength);
    // don't end mid-word: drop a trailing partial segment
    const lastSep = cut.lastIndexOf(sep);
    s = lastSep > 0 && cut.length - lastSep < 12 ? cut.slice(0, lastSep) : cut;
    s = s.replace(new RegExp(`${esc}+$`, 'g'), '');
  }
  return { slug: s, folded, stripped };
}

export function slugify(input: string, options: SlugOptions = {}): string {
  return buildSlug(input, options).slug;
}

export interface SlugAnalysis {
  slug: string;
  charsIn: number;   // counted in code points, not UTF-16 units
  charsOut: number;
  folded: number;    // input characters changed by diacritic folding
  stripped: number;  // code points removed by filtering/normalization, not separator collapse or truncation
}

export function analyzeSlug(input: string, options: SlugOptions = {}): SlugAnalysis {
  const built = buildSlug(input, options);
  return {
    slug: built.slug,
    charsIn: [...input.trim()].length,
    charsOut: [...built.slug].length,
    folded: built.folded,
    stripped: built.stripped,
  };
}

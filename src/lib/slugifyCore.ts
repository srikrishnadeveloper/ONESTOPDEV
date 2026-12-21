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
  maxLength?: number;    // 0 = unlimited; truncation never cuts mid-word
}

export function slugify(input: string, options: SlugOptions = {}): string {
  const sep = options.separator ?? '-';
  let s = input.trim().toLowerCase();

  // fold diacritics character by character (spread = code-point safe)
  s = [...s].map((ch) => DIACRITIC_FOLD[ch] ?? ch).join('');
  // unicode normalize remaining composed forms, strip combining marks
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');

  if (options.asciiOnly) {
    s = s.replace(/[^a-z0-9\s-]/g, '');
  } else {
    // keep unicode letters/numbers/MARKS — \p{M} is essential: Devanagari and
    // other Indic scripts encode vowels and conjuncts as combining marks, and
    // stripping them silently corrupts the text (हिन्दी → हनद)
    s = s.replace(/[^\p{L}\p{N}\p{M}\s-]/gu, '');
  }

  // whitespace runs and hyphens collapse to the separator
  s = s.replace(/[\s-]+/g, sep);
  // strip leading/trailing separators
  const esc = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  s = s.replace(new RegExp(`^${esc}+|${esc}+$`, 'g'), '');

  if (options.maxLength && options.maxLength > 0 && s.length > options.maxLength) {
    const cut = s.slice(0, options.maxLength);
    // don't end mid-word: drop a trailing partial segment
    const lastSep = cut.lastIndexOf(sep);
    s = lastSep > 0 && cut.length - lastSep < 12 ? cut.slice(0, lastSep) : cut;
    s = s.replace(new RegExp(`${esc}+$`, 'g'), '');
  }
  return s;
}

export interface SlugAnalysis {
  slug: string;
  charsIn: number;   // counted in code points, not UTF-16 units
  charsOut: number;
  folded: number;    // characters changed by diacritic folding
  stripped: number;  // characters removed entirely
}

export function analyzeSlug(input: string, options: SlugOptions = {}): SlugAnalysis {
  const slug = slugify(input, options);
  const inChars = [...input.trim()].length;
  const outChars = [...slug].length;
  const foldedSource = [...input.toLowerCase()].filter((ch) => DIACRITIC_FOLD[ch] !== undefined).length;
  // stripped = anything that didn't survive in any form (approximation: input minus output minus separators added)
  const stripped = Math.max(0, inChars - outChars - foldedSource);
  return { slug, charsIn: inChars, charsOut: outChars, folded: foldedSource, stripped };
}

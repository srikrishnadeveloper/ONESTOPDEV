// Text statistics: counts, reading time, and readability estimates.
// Honest labeling: syllable counting in English is heuristic — the
// Flesch-Kincaid outputs are approximations, not exact measurements,
// and the UI says so.

export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number; // at 200 wpm
  speakingTimeMinutes: number; // at 130 wpm
  avgWordLength: number;
  avgSentenceLength: number;
  longestWord: string;
  fleschReadingEase: number | null;
  fleschKincaidGrade: number | null;
}

type GraphemeSegmenter = { segment(text: string): Iterable<unknown> };

function countCharacters(text: string): number {
  const SegmenterCtor = (Intl as unknown as {
    Segmenter?: new (locales?: string | string[], options?: { granularity: 'grapheme' }) => GraphemeSegmenter;
  }).Segmenter;
  if (SegmenterCtor) {
    return [...new SegmenterCtor(undefined, { granularity: 'grapheme' }).segment(text)].length;
  }
  return [...text].length;
}

export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  // count vowel groups, subtract silent-e and common endings
  const groups = w.replace(/e$/, '').match(/[aeiouy]+/g);
  let count = groups ? groups.length : 1;
  // Final consonant+le is its own syllable (ta-ble, syl-la-ble, puz-zle):
  // stripping the silent e erases it from the vowel-group count entirely.
  // Vowel+le endings (vile, mobile) already count through the vowel group.
  if (/[^aeiouy]le$/.test(w)) count += 1;
  return Math.max(1, count);
}

export function analyzeText(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)) : [];
  const sentences = trimmed
    ? trimmed.split(/[.!?…]+(?:\s|$)/).map((s) => s.trim()).filter((s) => s.length > 0)
    : [];
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0) : [];

  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const totalLetters = words.reduce((n, w) => n + w.replace(/[^\p{L}\p{N}]/gu, '').length, 0);
  const syllables = words.reduce((n, w) => n + countSyllables(w), 0);

  let fleschReadingEase: number | null = null;
  let fleschKincaidGrade: number | null = null;
  if (wordCount > 0 && sentenceCount > 0) {
    const wps = wordCount / sentenceCount;
    const spw = syllables / wordCount;
    fleschReadingEase = 206.835 - 1.015 * wps - 84.6 * spw;
    fleschKincaidGrade = 0.39 * wps + 11.8 * spw - 15.59;
  }

  const longestWord = words.reduce((best, w) => ([...w].length > [...best].length ? w : best), '');

  return {
    // User-facing character counts mean what a person sees as characters,
    // not JavaScript UTF-16 code units (astral emoji would otherwise count twice).
    characters: countCharacters(text),
    charactersNoSpaces: countCharacters(text.replace(/\s/g, '')),
    words: wordCount,
    sentences: sentenceCount,
    paragraphs: paragraphs.length,
    readingTimeMinutes: wordCount / 200,
    speakingTimeMinutes: wordCount / 130,
    avgWordLength: wordCount > 0 ? totalLetters / wordCount : 0,
    avgSentenceLength: sentenceCount > 0 ? wordCount / sentenceCount : 0,
    longestWord,
    fleschReadingEase,
    fleschKincaidGrade,
  };
}

export function fleschLabel(score: number | null): string {
  if (score === null) return 'n/a';
  if (score >= 90) return 'very easy';
  if (score >= 80) return 'easy';
  if (score >= 70) return 'fairly easy';
  if (score >= 60) return 'standard';
  if (score >= 50) return 'fairly difficult';
  if (score >= 30) return 'difficult';
  return 'very difficult';
}

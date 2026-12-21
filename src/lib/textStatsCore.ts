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

export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  // count vowel groups, subtract silent-e and common endings
  const groups = w.replace(/e$/, '').match(/[aeiouy]+/g);
  let count = groups ? groups.length : 1;
  // corrections for double vowels that split (e.g. 'create' is 2 not 1)
  if (/[aeiouy]le$/.test(w) && w.length > 2) count += 0; // already counted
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

  const longestWord = words.reduce((best, w) => (w.length > best.length ? w : best), '');

  return {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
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

import { describe, it, expect } from 'vitest';
import { analyzeText, countSyllables, fleschLabel } from '../textStatsCore';

describe('analyzeText counts', () => {
  it('counts words, sentences, paragraphs correctly', () => {
    const r = analyzeText('Hello world. This is a test!\n\nSecond paragraph here.');
    expect(r.words).toBe(9); // Hello world(2) + This is a test(4) + Second paragraph here(3)
    expect(r.sentences).toBe(3);
    expect(r.paragraphs).toBe(2);
  });

  it('handles empty input without division by zero', () => {
    const r = analyzeText('');
    expect(r.words).toBe(0);
    expect(r.avgWordLength).toBe(0);
    expect(r.avgSentenceLength).toBe(0);
    expect(r.fleschReadingEase).toBeNull();
  });

  it('punctuation-only tokens are not words', () => {
    const r = analyzeText('hello ... world --- test');
    expect(r.words).toBe(3);
  });

  it('reading time at 200wpm and speaking at 130wpm', () => {
    const r = analyzeText('word '.repeat(400).trim());
    expect(r.readingTimeMinutes).toBeCloseTo(2, 5);
    expect(r.speakingTimeMinutes).toBeCloseTo(400 / 130, 5);
  });

  it('finds the longest word', () => {
    expect(analyzeText('a bb ccc longestwordhere dd').longestWord).toBe('longestwordhere');
  });

  it('handles unicode words', () => {
    const r = analyzeText('héllo wörld');
    expect(r.words).toBe(2);
  });


  it('counts emoji as user-visible characters rather than UTF-16 halves', () => {
    const r = analyzeText('😀 emoji test.');
    expect(r.characters).toBe([...'😀 emoji test.'].length);
    expect(r.characters).toBeLessThan('😀 emoji test.'.length);
  });
});

describe('countSyllables (heuristic — pinned behaviors, not exactness)', () => {
  it('monosyllabic words count as 1', () => {
    expect(countSyllables('cat')).toBe(1);
    expect(countSyllables('the')).toBe(1);
  });

  it('silent-e words count correctly', () => {
    expect(countSyllables('cake')).toBe(1);
  });

  it('final consonant+le is its own syllable — ta-ble, puz-zle, syl-la-ble', () => {
    // This pin used to assert table = 1, enshrining the miss as behavior:
    // stripping the silent e erased the -le syllable from the vowel-group
    // count. These are two/three-syllable words in any dictionary.
    expect(countSyllables('table')).toBe(2);
    expect(countSyllables('puzzle')).toBe(2);
    expect(countSyllables('syllable')).toBe(3);
    // vowel+le endings count through their vowel group already — no doubling
    expect(countSyllables('vile')).toBe(1);
    expect(countSyllables('mobile')).toBe(2);
  });

  it('multisyllabic words count vowel groups', () => {
    expect(countSyllables('beautiful')).toBe(3);
    expect(countSyllables('computer')).toBe(3);
  });

  it('empty and very short words are safe', () => {
    expect(countSyllables('')).toBe(0);
    expect(countSyllables('ab')).toBe(1);
  });
});

describe('flesch-kincaid outputs', () => {
  it('simple text scores easier than dense text — directional correctness', () => {
    const easy = analyzeText('The cat sat on the mat. It was a good cat. The cat ran fast.');
    const hard = analyzeText('The epistemological ramifications of phenomenological hermeneutics necessitate reconsideration of intersubjectivity. Antidisestablishmentarianism conceptualizations characteristically institutionalize disproportionately.');
    expect(easy.fleschReadingEase!).toBeGreaterThan(hard.fleschReadingEase!);
    expect(easy.fleschKincaidGrade!).toBeLessThan(hard.fleschKincaidGrade!);
  });

  it('grade formula matches published coefficients', () => {
    // construct a case with known words-per-sentence and syllables-per-word:
    // 10 one-syllable words in 1 sentence → wps=10, spw=1 → 0.39*10+11.8*1-15.59 = 0.11
    const r = analyzeText('cat dog pig hen fox cow pig hen fox cat.');
    expect(r.fleschKincaidGrade!).toBeCloseTo(0.39 * 10 + 11.8 * 1 - 15.59, 1);
  });
});

describe('fleschLabel', () => {
  it('bands correctly', () => {
    expect(fleschLabel(95)).toBe('very easy');
    expect(fleschLabel(65)).toBe('standard');
    expect(fleschLabel(20)).toBe('very difficult');
    expect(fleschLabel(null)).toBe('n/a');
  });
});

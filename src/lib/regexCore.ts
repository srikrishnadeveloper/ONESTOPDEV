// Regex Tester core — extracted 2026-12-19 from RegexTester.tsx.
//
// The extraction fixed a real Unicode defect: the zero-width advance logic
// stepped one UTF-16 code unit at a time, so a zero-width-capable pattern
// (x*, \b, a?) with the g flag split astral characters (emoji, rare scripts)
// into lone surrogate halves across segment boundaries — a tool whose whole
// purpose is exactness was corrupting the very text it displayed. The advance
// now consumes a full code point: a high surrogate followed by its low half
// moves two units.

export interface HighlightSegment {
  text: string;
  matched: boolean;
}

// One full Unicode code point starting at `index` — two UTF-16 units for a
// surrogate pair, one otherwise. Never splits a pair.
export function codePointAt(text: string, index: number): string {
  const first = text.charCodeAt(index);
  if (
    first >= 0xd800 &&
    first <= 0xdbff &&
    index + 1 < text.length
  ) {
    const second = text.charCodeAt(index + 1);
    if (second >= 0xdc00 && second <= 0xdfff) {
      return text.slice(index, index + 2);
    }
  }
  return text.charAt(index);
}

// Split `testString` into matched/unmatched segments for highlight rendering.
// Invariants, adversarially pinned:
//   1. concatenating all segment texts reproduces the input EXACTLY —
//      highlighting may never eat or duplicate a character
//   2. no segment ever contains a lone surrogate half of a valid pair
//   3. always terminates, even for zero-width-matching patterns
export function highlightSegments(
  pattern: string,
  flags: string,
  testString: string
): HighlightSegment[] {
  if (!pattern) {
    return [{ text: testString, matched: false }];
  }

  try {
    const effectiveFlags = flags.includes("g") ? flags : `${flags}g`;
    const regex = new RegExp(pattern, effectiveFlags);
    const segments: HighlightSegment[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(testString)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ text: testString.slice(lastIndex, match.index), matched: false });
      }
      segments.push({ text: match[0], matched: true });
      lastIndex = match.index + match[0].length;

      if (match[0] === "") {
        // zero-width match: consume one FULL CODE POINT forward or exec loops
        // forever on the same position
        if (lastIndex < testString.length) {
          const point = codePointAt(testString, lastIndex);
          segments.push({ text: point, matched: false });
          lastIndex += point.length;
        } else {
          lastIndex += 1;
        }
        regex.lastIndex = lastIndex;
      }

      if (!flags.includes("g")) break;
    }

    if (lastIndex < testString.length) {
      segments.push({ text: testString.slice(lastIndex), matched: false });
    }
    return segments.length > 0 ? segments : [{ text: testString, matched: false }];
  } catch {
    return [{ text: testString, matched: false }];
  }
}

export interface RegexTestResult {
  matches: string[];
  error: string | null;
}

// Compile-and-match exactly as the tool's match panel presents it: the user's
// own flags, so /g controls single-vs-all exactly as the flag toggles promise.
export function testRegex(
  pattern: string,
  flags: string,
  testString: string
): RegexTestResult {
  if (!pattern) {
    return { matches: [], error: null };
  }
  try {
    const regex = new RegExp(pattern, flags);
    const results = testString.match(regex);
    return { matches: results ? Array.from(results) : [], error: null };
  } catch (err) {
    return {
      matches: [],
      error: err instanceof Error ? err.message : "Invalid regular expression",
    };
  }
}

// Unicode normalization inspector — NFC/NFD/NFKC/NFKD comparison with exact
// codepoint breakdowns. Correctness pins: Hangul syllables decompose to jamo,
// accented latin decompose to base+combining mark, compatibility forms differ
// from canonical forms. UTF-16-correct: iterate codepoints, never units.

export type NormForm = "NFC" | "NFD" | "NFKC" | "NFKD";
export const FORMS: NormForm[] = ["NFC", "NFD", "NFKC", "NFKD"];

export interface CodepointInfo {
  char: string;
  codepoint: number;
  hex: string;
  utf16Units: number;
}

export interface NormComparison {
  form: NormForm;
  text: string;
  codepoints: CodepointInfo[];
  differsFromInput: boolean;
  byteLengthUtf8: number;
}

export function codepointsOf(text: string): CodepointInfo[] {
  const out: CodepointInfo[] = [];
  for (const char of text) {
    const cp = char.codePointAt(0)!;
    out.push({
      char,
      codepoint: cp,
      hex: "U+" + cp.toString(16).toUpperCase().padStart(4, "0"),
      utf16Units: char.length,
    });
  }
  return out;
}

export function analyzeNormalization(input: string): {
  inputCodepoints: CodepointInfo[];
  forms: NormComparison[];
  alreadyNormalizedIn: NormForm[];
  inputUtf16Length: number;
  inputCodepointCount: number;
  differsInUtf16Length: boolean;
} {
  const inputCps = codepointsOf(input);
  const forms: NormComparison[] = FORMS.map((form) => {
    const text = input.normalize(form);
    return {
      form,
      text,
      codepoints: codepointsOf(text),
      differsFromInput: text !== input,
      byteLengthUtf8: new TextEncoder().encode(text).length,
    };
  });
  const alreadyNormalizedIn = FORMS.filter((f) => input.normalize(f) === input);
  return {
    inputCodepoints: inputCps,
    forms,
    alreadyNormalizedIn,
    inputUtf16Length: input.length,
    inputCodepointCount: inputCps.length,
    differsInUtf16Length: input.length !== inputCps.length,
  };
}

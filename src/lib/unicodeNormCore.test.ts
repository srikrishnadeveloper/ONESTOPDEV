import { describe, it, expect } from "vitest";
import { analyzeNormalization, codepointsOf } from "./unicodeNormCore";

describe("analyzeNormalization — spec-pinned reference cases", () => {
  it("e-acute: precomposed vs combining are canonically equal but not identical", () => {
    const precomposed = "é";      // single codepoint
    const combining = "é";   // two codepoints
    expect(precomposed).not.toBe(combining);
    const r = analyzeNormalization(combining);
    const nfc = r.forms.find(f => f.form === "NFC")!;
    expect(nfc.text).toBe(precomposed);
    expect(nfc.codepoints).toHaveLength(1);
    expect(nfc.differsFromInput).toBe(true);
  });
  it("NFD decomposes precomposed into base + combining mark", () => {
    const r = analyzeNormalization("é");
    const nfd = r.forms.find(f => f.form === "NFD")!;
    expect(nfd.codepoints).toHaveLength(2);
    expect(nfd.codepoints[0].char).toBe("e");
    expect(nfd.codepoints[1].hex).toBe("U+0301");
  });
  it("Hangul syllable decomposes into exactly 3 jamo under NFD", () => {
    const r = analyzeNormalization("한");
    const nfd = r.forms.find(f => f.form === "NFD")!;
    expect(nfd.codepoints).toHaveLength(3);
    // and NFC recomposes to the identical syllable
    const nfc = r.forms.find(f => f.form === "NFC")!;
    expect(nfc.codepoints).toHaveLength(1);
    expect(nfc.text).toBe("한");
  });
  it("compatibility forms: ﬁ ligature unchanged by NFC, decomposed by NFKC", () => {
    const r = analyzeNormalization("ﬁ");
    const nfc = r.forms.find(f => f.form === "NFC")!;
    expect(nfc.differsFromInput).toBe(false);
    const nfkc = r.forms.find(f => f.form === "NFKC")!;
    expect(nfkc.text).toBe("fi");
    expect(nfkc.differsFromInput).toBe(true);
  });
  it("superscript digits: ² NFKC-normalizes to 2", () => {
    const r = analyzeNormalization("x²");
    expect(r.forms.find(f => f.form === "NFKC")!.text).toBe("x2");
    expect(r.forms.find(f => f.form === "NFC")!.text).toBe("x²");
  });
  it("ascii is invariant under all forms", () => {
    const r = analyzeNormalization("hello world");
    expect(r.alreadyNormalizedIn).toHaveLength(4);
    for (const f of r.forms) expect(f.differsFromInput).toBe(false);
  });
  it("alreadyNormalizedIn is exact, not approximate", () => {
    const r = analyzeNormalization("é");
    // combining sequence is already in NFD and NFKD but NOT NFC/NFKC
    expect(r.alreadyNormalizedIn).toContain("NFD");
    expect(r.alreadyNormalizedIn).not.toContain("NFC");
  });
});

describe("codepointsOf — UTF-16 correctness", () => {
  it("astral characters count as one codepoint, two UTF-16 units", () => {
    const cps = codepointsOf("💪");
    expect(cps).toHaveLength(1);
    expect(cps[0].utf16Units).toBe(2);
    expect(cps[0].hex).toBe("U+1F4AA");
  });
  it("flags are TWO regional indicators — honest counting", () => {
    expect(codepointsOf("🇮🇳")).toHaveLength(2);
  });
  it("mixed astral+BMP ordering preserved", () => {
    const cps = codepointsOf("a💪b");
    expect(cps.map(c => c.char)).toEqual(["a", "💪", "b"]);
  });
});

describe("utf16 vs codepoint divergence reporting", () => {
  it("differsInUtf16Length true only when astral chars present", () => {
    expect(analyzeNormalization("abc").differsInUtf16Length).toBe(false);
    expect(analyzeNormalization("ab💪").differsInUtf16Length).toBe(true);
  });
});

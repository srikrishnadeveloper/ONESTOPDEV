import { describe, it, expect } from "vitest";
import { encodeUtf8Manual, analyzeString, totalUtf8Bytes, formatBytes } from "./utf8Core";

describe("encodeUtf8Manual — cross-checked against platform TextEncoder (independent oracle)", () => {
  it.each([
    ["A", 0x41],
    ["z", 0x7a],
    ["é", 0xe9],           // 2 bytes
    ["ह", 0x939],          // Devanagari — 3 bytes
    ["😀", 0x1f600],       // astral — 4 bytes
    ["\u4e2d", 0x4e2d],
    ["€", 0x20ac],
    ["\x00", 0x00],        // null
    ["\x7f", 0x7f],        // boundary 1-byte
    ["\u0080", 0x80],      // boundary 2-byte start
    ["\u07ff", 0x7ff],     // boundary 2-byte end
    ["\u0800", 0x800],     // boundary 3-byte start
    ["\uffff", 0xffff],    // boundary 3-byte end
    ["\u{10000}", 0x10000], // boundary 4-byte start
    ["\u{10ffff}", 0x10ffff], // max valid
  ])("%s (U+%s) matches TextEncoder", (char, cp) => {
    const manual = encodeUtf8Manual(cp);
    const platform = [...new TextEncoder().encode(char)];
    expect(manual).toEqual(platform);
  });

  it("known reference encodings", () => {
    expect(encodeUtf8Manual(0xe9)).toEqual([0xc3, 0xa9]);           // é
    expect(encodeUtf8Manual(0x1f600)).toEqual([0xf0, 0x9f, 0x98, 0x80]); // 😀
    expect(encodeUtf8Manual(0x20ac)).toEqual([0xe2, 0x82, 0xac]);   // €
  });

  it("rejects surrogates and out-of-range honestly", () => {
    expect(() => encodeUtf8Manual(0xd800)).toThrow();
    expect(() => encodeUtf8Manual(0x110000)).toThrow();
    expect(() => encodeUtf8Manual(-1)).toThrow();
  });
});

describe("analyzeString", () => {
  it("iterates by code point not UTF-16 unit — emoji count as one", () => {
    const info = analyzeString("😀");
    expect(info).toHaveLength(1);
    expect(info[0].isAstral).toBe(true);
    expect(info[0].utf16Units).toHaveLength(2);  // honest: shows the surrogate pair
    expect(info[0].utf8ByteCount).toBe(4);
  });
  it("mixed string analysis", () => {
    const info = analyzeString("aé😀");
    expect(info.map(i => i.utf8ByteCount)).toEqual([1, 2, 4]);
    expect(info.map(i => i.char)).toEqual(["a", "é", "😀"]);
  });
  it("empty string yields empty analysis", () => {
    expect(analyzeString("")).toEqual([]);
  });
  it("codePointHex formatting", () => {
    expect(analyzeString("A")[0].codePointHex).toBe("U+0041");
    expect(analyzeString("😀")[0].codePointHex).toBe("U+1F600");
  });
});

describe("totalUtf8Bytes", () => {
  it("counts correctly for mixed scripts", () => {
    expect(totalUtf8Bytes("hello")).toBe(5);
    expect(totalUtf8Bytes("café")).toBe(5);  // c+a+f+é(2)
    expect(totalUtf8Bytes("हिन्दी")).toBe(18); // 6 code points × 3 bytes
  });
});

describe("formatBytes", () => {
  it("hex formatting", () => {
    expect(formatBytes([0xc3, 0xa9])).toBe("0xC3 0xA9");
  });
});

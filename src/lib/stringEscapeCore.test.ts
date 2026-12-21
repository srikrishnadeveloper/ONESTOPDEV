import { describe, it, expect } from "vitest";
import { escapeString, unescapeString, escapeRegex, toStringLiteral } from "./stringEscapeCore";

describe("escapeString", () => {
  it("escapes backslashes and quotes", () => {
    expect(escapeString('a\\b"c')).toBe('a\\\\b\\"c');
    expect(escapeString("it's", "'")).toBe("it\\'s");
  });
  it("escapes control characters with short forms", () => {
    expect(escapeString("a\nb\tc\r")).toBe("a\\nb\\tc\\r");
  });
  it("escapes other control chars as \\u", () => {
    expect(escapeString("a\x01b")).toBe("a\\u0001b");
    expect(escapeString("\x7f")).toBe("\\u007f");
  });
  it("leaves unicode literal by default", () => {
    expect(escapeString("café")).toBe("café");
  });
  it("escapes unicode when asked, BMP and astral", () => {
    expect(escapeString("café", '"', true)).toBe("caf\\u00e9");
    // 😀 = U+1F600 = surrogates D83D DE00
    expect(escapeString("😀", '"', true)).toBe("\\ud83d\\ude00");
  });
});

describe("unescapeString — malformed input rejected, never guessed", () => {
  it.each([
    ["dangling", "abc\\"],
    ["unknown", "\\q"],
    ["short-u", "\\u12"],
    ["nonhex-u", "\\uzzzz"],
    ["unclosed-brace", "\\u{1f600"],
    ["empty-brace", "\\u{}"],
    ["over-max", "\\u{110000}"],
    ["short-x", "\\x4"],
    ["digit-after-null", "\\01"],
  ])("rejects %s", (_label, input) => {
    expect(() => unescapeString(input)).toThrow();
  });

  it("parses all simple escapes", () => {
    expect(unescapeString("\\\\ \\\" \\' \\` \\/ \\b \\t \\n \\f \\r \\v \\0")).toBe(
      "\\ \" ' ` / \b \t \n \f \r \v \0"
    );
  });
  it("parses \\u forms", () => {
    expect(unescapeString("\\u00e9")).toBe("é");
    expect(unescapeString("\\u{1f600}")).toBe("😀");
  });
  it("parses \\x", () => {
    expect(unescapeString("\\x41")).toBe("A");
  });
});

describe("round-trip losslessness — the core contract", () => {
  it.each([
    "plain ascii",
    'quotes "and" \'both\'',
    "back\\slash everywhere\\\\",
    "newlines\nand\ttabs",
    "unicode café  हिन्दी",
    "emoji 😀🎉 astral",
    "control \x00\x01\x1f chars",
    "mixed \"\\\nunicode é end",
  ])("round-trips: %s", (input) => {
    expect(unescapeString(escapeString(input))).toBe(input);
    expect(unescapeString(escapeString(input, '"', true))).toBe(input);
  });
});

describe("escapeRegex", () => {
  it("escapes all metacharacters", () => {
    expect(escapeRegex("a.b*c+d?e")).toBe("a\\.b\\*c\\+d\\?e");
    expect(escapeRegex("(x)[y]{z}|^$")).toBe("\\(x\\)\\[y\\]\\{z\\}\\|\\^\\$");
  });
  it("escaped result matches literally when used in RegExp", () => {
    const needle = "price: $5.00 (net)";
    const re = new RegExp(escapeRegex(needle));
    expect(re.test("the price: $5.00 (net) today")).toBe(true);
    expect(re.test("the price: $5x00 (net) today")).toBe(false);
  });
});

describe("toStringLiteral", () => {
  it("produces a literal eval-equivalent without eval", () => {
    expect(toStringLiteral('he said "hi"')).toBe('"he said \\"hi\\""');
    // verify with JSON.parse for double-quoted — a real parser, not ourselves
    const literal = toStringLiteral("line\nbreak é 😀");
    expect(JSON.parse(literal)).toBe("line\nbreak é 😀");
  });
  it("template literals escape interpolation and backticks losslessly", () => {
    const input = "price ${notCode} and `tick`";
    const literal = toStringLiteral(input, "`");
    expect(literal).toBe("`price \\${notCode} and \\`tick\\``");
    expect(eval(literal)).toBe(input); // static test literal only: verifies real JS semantics
    expect(unescapeString(escapeString(input, "`"))).toBe(input);
  });
});

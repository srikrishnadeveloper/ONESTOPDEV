import { describe, it, expect } from "vitest";
import { parse as referenceDotenvParse } from "dotenv";
import { parseDotenv } from "./dotenvCore";

// expectations are checked against the installed reference dotenv library;
// the implementation must match the oracle, not our intuition about the spec.

describe("parseDotenv — oracle-pinned reference behavior", () => {
  const parse1 = (input: string) => {
    const r = parseDotenv(input);
    const out: Record<string, string> = {};
    for (const e of r.entries) out[e.key] = e.value;
    return { out, r };
  };

  it("bare keys are DROPPED, not empty-valued", () => {
    const { out, r } = parse1("W");
    expect(out.W).toBeUndefined();
    expect(r.droppedBareKeys).toEqual(["W"]);
  });
  it("empty explicit value kept", () => {
    expect(parse1("FOO=").out.FOO).toBe("");
  });
  it("basic + comments + quoting matrix", () => {
    expect(parse1("FOO=bar").out.FOO).toBe("bar");
    expect(parse1("FOO='abc'").out.FOO).toBe("abc");
    expect(parse1('FOO="a\\nb"').out.FOO).toBe("a\nb");
    expect(parse1("FOO='a\\nb'").out.FOO).toBe("a\\nb");
    expect(parse1("FOO=bar # c").out.FOO).toBe("bar");
    expect(parse1('FOO="a # b"').out.FOO).toBe("a # b");
    expect(parse1("export FOO=bar").out.FOO).toBe("bar");
    expect(parse1("FOO  =  bar").out.FOO).toBe("bar");
  });
  it("backtick quoting supported", () => {
    expect(parse1("FOO=`abc`").out.FOO).toBe("abc");
  });
  it("multiline double-quoted values supported", () => {
    expect(parse1('FOO="a\nb"').out.FOO).toBe("a\nb");
  });
  it("unterminated quote kept LITERALLY, not an error", () => {
    expect(parse1('FOO="abc').out.FOO).toBe('"abc');
  });
  it("colon syntax supported", () => {
    expect(parse1("FOO: bar").out.FOO).toBe("bar");
  });
  it("duplicate keys: last wins, duplicate reported with first line", () => {
    const { out, r } = parse1("FOO=1\nBAR=2\nFOO=3");
    expect(out.FOO).toBe("3"); // last wins — oracle-verified reference behavior
    expect(r.duplicateKeys).toEqual(["FOO"]);
    expect(r.entries.find(e => e.line === 3)!.issue).toContain("line 1");
  });
  it("invalid bare lines flagged but not fatal", () => {
    const { r } = parse1("hello world");
    expect(r.errors.length).toBe(1);
  });
  it("keys with dots and dashes accepted", () => {
    expect(parse1("my.key=1").out["my.key"]).toBe("1");
    expect(parse1("my-key=1").out["my-key"]).toBe("1");
  });
  it("CRLF normalized", () => {
    const { out } = parse1("FOO=bar\r\nBAZ=1");
    expect(out.FOO).toBe("bar");
    expect(out.BAZ).toBe("1");
  });
  it("line numbers accurate for multi-line files", () => {
    const { r } = parse1("# c\n\nFOO=1\nBAR=2");
    expect(r.entries.find(e => e.key === "FOO")!.line).toBe(3);
    expect(r.entries.find(e => e.key === "BAR")!.line).toBe(4);
  });
  it("whitespace inside matching quotes is preserved exactly like the reference oracle", () => {
    const corpus = [
      'FOO=" a "',
      'FOO=  " a "  ',
      'FOO="  "',
      "FOO=` x `",
      "FOO=' y '",
      'FOO=" a "  # trailing comment',
    ];
    for (const input of corpus) {
      const parsed = parse1(input);
      const oracle = referenceDotenvParse(input);
      expect(parsed.out.FOO, input).toBe(oracle.FOO);
    }
    expect(parse1('FOO=  " a "  ').r.entries[0].quoted).toBe("double");
  });
});

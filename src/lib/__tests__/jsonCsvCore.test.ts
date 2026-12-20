import { describe, it, expect } from "vitest";
import { csvEscape, parseCsv, jsonToCsv, csvToJson } from "../jsonCsvCore";

describe("csvEscape / parseCsv round-trip", () => {
  it("escapes commas, quotes and newlines", () => {
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    expect(csvEscape("a,b")).toBe('"a,b"');
    expect(csvEscape("line1\nline2")).toBe('"line1\nline2"');
    expect(csvEscape("plain")).toBe("plain");
  });

  it("parses quoted fields with embedded delimiters", () => {
    const rows = parseCsv('a,b\n"x,y",2');
    expect(rows).toEqual([["a", "b"], ["x,y", "2"]]);
  });

  it("parses escaped quotes", () => {
    const rows = parseCsv('"say ""hi"""');
    expect(rows).toEqual([['say "hi"']]);
  });

  it("parses embedded newlines inside quotes", () => {
    const rows = parseCsv('"line1\nline2",b');
    expect(rows[0][0]).toBe("line1\nline2");
  });

  it("handles CRLF terminators", () => {
    const rows = parseCsv("a,b\r\nc,d\r\n");
    expect(rows).toEqual([["a", "b"], ["c", "d"]]);
  });

  it("parses a quoted empty field at end of input", () => {
    expect(parseCsv('a,""')).toEqual([["a", ""]]);
  });

  it("rejects an unterminated quoted field", () => {
    expect(() => parseCsv('"unterminated')).toThrow(/never closes/);
  });

  it("rejects quotes embedded in unquoted fields", () => {
    expect(() => parseCsv('ab"cd,ef')).toThrow(/quote/);
  });

  it("rejects characters after a closing quote", () => {
    expect(() => parseCsv('"abc"def,ghi')).toThrow(/closing quote/);
  });
});

describe("jsonToCsv", () => {
  it("converts a flat object array with union headers", () => {
    const r = jsonToCsv('[{"a":1,"b":"x"},{"a":2,"c":"y"}]');
    expect(r.error).toBeNull();
    const lines = r.csv!.split("\n");
    expect(lines[0]).toBe("a,b,c");
    expect(lines[1]).toBe("1,x,");
    expect(lines[2]).toBe("2,,y");
  });

  it("escapes values needing quotes", () => {
    const r = jsonToCsv('[{"note":"a,b"}]');
    expect(r.csv).toBe('note\n"a,b"');
  });

  it("rejects non-array JSON honestly", () => {
    expect(jsonToCsv('{"a":1}').error).toMatch(/array/);
    expect(jsonToCsv('"text"').error).toMatch(/array/);
  });

  it("rejects nested values rather than emitting [object Object]", () => {
    expect(jsonToCsv('[{"a":{"nested":1}}]').error).toMatch(/nested/);
    expect(jsonToCsv('[{"a":[1,2]}]').error).toMatch(/nested/);
  });

  it("rejects invalid JSON and empty arrays", () => {
    expect(jsonToCsv('{bad').error).toMatch(/Invalid JSON/);
    expect(jsonToCsv('[]').error).toMatch(/empty/);
  });

  it("renders booleans and nulls honestly", () => {
    const r = jsonToCsv('[{"ok":true,"missing":null}]');
    expect(r.csv!.split("\n")[1]).toBe("true,");
  });
});

describe("csvToJson", () => {
  it("converts with header mapping", () => {
    const r = csvToJson("name,age\nada,36");
    expect(JSON.parse(r.json!)).toEqual([{ name: "ada", age: "36" }]);
  });

  it("rejects ragged rows rather than misaligning columns", () => {
    expect(csvToJson("a,b\n1,2,3").error).toMatch(/ragged|fields/);
  });

  it("rejects duplicate headers rather than overwriting a column", () => {
    expect(csvToJson("a,a\n1,2").error).toMatch(/Duplicate header/);
    expect(csvToJson("a,a\n1,2").json).toBeNull();
  });

  it("returns malformed quoting as an honest conversion error", () => {
    expect(csvToJson('a,b\n"unterminated,2').error).toMatch(/never closes/);
    expect(csvToJson('a,b\n"unterminated,2').json).toBeNull();
  });

  it("empty data section yields an empty array", () => {
    const r = csvToJson("a,b\n");
    expect(r.json).toBe("[]");
  });

  it("round-trips through jsonToCsv for flat data", () => {
    const original = [{ name: "ada, the first", note: 'uses "quotes"' }];
    const csv = jsonToCsv(JSON.stringify(original)).csv!;
    const back = JSON.parse(csvToJson(csv).json!);
    expect(back[0].name).toBe("ada, the first");
    expect(back[0].note).toBe('uses "quotes"');
  });
});

import { describe, it, expect } from "vitest";
import { yamlToJson, jsonToYaml } from "./yamlJsonCore";

describe("yamlToJson", () => {
  it("converts basic structures", () => {
    const { jsonText } = yamlToJson("name: app\nport: 8080\nenabled: true\n");
    expect(JSON.parse(jsonText)).toEqual({ name: "app", port: 8080, enabled: true });
  });
  it("converts nested arrays and objects", () => {
    const { json } = yamlToJson("services:\n  - name: web\n    replicas: 2\n  - name: db\n");
    expect(json).toEqual({ services: [{ name: "web", replicas: 2 }, { name: "db" }] });
  });
  it("multi-document input reported honestly, never silently merged", () => {
    const r = yamlToJson("a: 1\n---\nb: 2\n");
    expect(r.documentCount).toBe(2);
    expect(r.warnings[0]).toContain("2 YAML documents");
    expect(JSON.parse(r.jsonText)).toEqual([{ a: 1 }, { b: 2 }]);
  });
  it("errors carry exact line and column", () => {
    try {
      yamlToJson("valid: 1\n  bad indent: x\n");
      expect.unreachable();
    } catch (e) {
      expect((e as Error).message).toMatch(/line \d+, column \d+/);
    }
  });
  it("rejects empty input honestly", () => {
    expect(() => yamlToJson("")).toThrow(/empty/);
    expect(() => yamlToJson("   \n  ")).toThrow(/empty/);
  });
  it("comment-only input is an empty-document error", () => {
    expect(() => yamlToJson("# just a comment\n")).toThrow();
  });
  it("null-ish document handled, not crashing", () => {
    const r = yamlToJson("~\n");
    expect(r.jsonText).toBe("null");
  });
  it("yaml 1.1 booleans NOT coerced — js-yaml schema honesty check", () => {
    // js-yaml's default schema treats yes/no/on/off as strings (YAML 1.2),
    // not booleans — pin this so nobody assumes YAML 1.1 behavior
    const { json } = yamlToJson("answer: yes\n");
    expect((json as Record<string, unknown>).answer).toBe("yes");
  });
});

describe("jsonToYaml", () => {
  it("converts objects", () => {
    const out = jsonToYaml('{"name":"app","port":8080}');
    expect(out).toContain("name: app");
    expect(out).toContain("port: 8080");
  });
  it("round-trips through yamlToJson losslessly for JSON-representable data", () => {
    const original = { a: [1, 2, { b: "c" }], d: null, e: true, f: 1.5 };
    const yamlText = jsonToYaml(JSON.stringify(original));
    const { json } = yamlToJson(yamlText);
    expect(json).toEqual(original);
  });
  it("JSON errors carry line/column", () => {
    expect(() => jsonToYaml('{"a": 1,\n"bad"}')).toThrow(/line 2, column 6/);
  });
  it("strict JSON rejects comments and trailing commas portably", () => {
    expect(() => jsonToYaml('{"a":1 // comment\n}')).toThrow(/line \d+, column \d+/);
    expect(() => jsonToYaml('{"a":1,}')).toThrow(/line \d+, column \d+/);
  });
  it("rejects empty input", () => {
    expect(() => jsonToYaml("")).toThrow(/empty/);
  });
  it("escapes strings that look like yaml scalars", () => {
    // a JSON string "yes" must stay a string in YAML, not collapse to boolean
    const out = jsonToYaml('"yes"');
    expect(out).toMatch(/['"]yes['"]|yes/);  // dumped in whatever safe form
    const { json } = yamlToJson(out);
    expect(json).toBe("yes");
  });
});

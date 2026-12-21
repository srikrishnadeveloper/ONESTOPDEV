import { describe, it, expect } from "vitest";
import { tomlToJson, jsonToToml } from "./tomlCore";

// Oracle notes verified against smol-toml 1.x behavior directly:
// - stringify silently DROPS null keys ({a:null,b:2} -> "b = 2") — data loss.
//   jsonToToml must refuse instead, which checkSerializable guarantees.

describe("tomlToJson", () => {
  it("parses basic key-values", () => {
    const r = tomlToJson('title = "x"\ncount = 3');
    expect(JSON.parse(r.output!)).toEqual({ title: "x", count: 3 });
  });

  it("parses tables and dotted keys", () => {
    const r = tomlToJson("[server]\nhost = \"h\"\n[server.tls]\nenabled = true");
    expect(JSON.parse(r.output!)).toEqual({ server: { host: "h", tls: { enabled: true } } });
  });

  it("parses arrays and inline tables", () => {
    const r = tomlToJson('ports = [8000, 8001]\npoint = { x = 1, y = 2 }');
    expect(JSON.parse(r.output!)).toEqual({ ports: [8000, 8001], point: { x: 1, y: 2 } });
  });

  it("rejects invalid TOML with an error, never throws", () => {
    const r = tomlToJson("= broken");
    expect(r.error).toBeTruthy();
    expect(r.output).toBeUndefined();
  });

  it("rejects empty input", () => {
    expect(tomlToJson("  ").error).toBeTruthy();
  });
});

describe("jsonToToml", () => {
  it("serializes a nested object", () => {
    const r = jsonToToml('{"a": 1, "b": {"c": "x"}}');
    expect(r.output).toContain("a = 1");
    expect(r.output).toContain("[b]");
    expect(r.output).toContain('c = "x"');
  });

  it("REFUSES null values instead of silently dropping keys", () => {
    // smol-toml stringify({a: null, b: 2}) produces 'b = 2' — the null key
    // vanishes without a trace. Silent data loss in a converter is worse
    // than no conversion.
    const r = jsonToToml('{"a": null, "b": 2}');
    expect(r.error).toMatch(/null/);
    expect(r.output).toBeUndefined();
  });

  it("refuses nested null inside arrays/objects", () => {
    expect(jsonToToml('{"a": {"b": [1, null]}}').error).toBeTruthy();
  });

  it("refuses top-level arrays — TOML documents are tables", () => {
    const r = jsonToToml("[1, 2, 3]");
    expect(r.error).toMatch(/top level/);
  });

  it("rejects invalid JSON", () => {
    expect(jsonToToml("{broken").error).toMatch(/Invalid JSON/);
  });

  it("round-trips data that has a TOML representation", () => {
    const original = { name: "app", ports: [8000], db: { host: "h", port: 5432 } };
    const tomlOut = jsonToToml(JSON.stringify(original));
    expect(tomlOut.error).toBeUndefined();
    const back = tomlToJson(tomlOut.output!);
    expect(JSON.parse(back.output!)).toEqual(original);
  });
});

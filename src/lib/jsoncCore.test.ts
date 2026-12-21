import { describe, it, expect } from "vitest";
import { jsoncToJson } from "./jsoncCore";

describe("jsoncToJson", () => {
  it("strips line comments", () => {
    const r = jsoncToJson('{\n  // compiler options\n  "strict": true\n}');
    expect(r.error).toBeUndefined();
    expect(JSON.parse(r.json!)).toEqual({ strict: true });
  });

  it("strips block comments", () => {
    const r = jsoncToJson('{/* multi\nline */"a": 1}');
    expect(JSON.parse(r.json!)).toEqual({ a: 1 });
  });

  it("removes trailing commas", () => {
    const r = jsoncToJson('{"a": 1, "b": [1, 2,],}');
    expect(JSON.parse(r.json!)).toEqual({ a: 1, b: [1, 2] });
    // output must be STRICT json — no trailing comma survives
    expect(r.json).not.toMatch(/,\s*[}\]]/);
  });

  it("preserves comment-like text inside strings — the hand-rolled trap", () => {
    const r = jsoncToJson('{"url": "https://example.com//path", "regex": "a/*b"}');
    const v = JSON.parse(r.json!);
    expect(v.url).toBe("https://example.com//path");
    expect(v.regex).toBe("a/*b");
  });

  it("preserves key order for string keys", () => {
    const r = jsoncToJson('{"zebra": 1, "apple": 2, "mango": 3}');
    expect(Object.keys(JSON.parse(r.json!))).toEqual(["zebra", "apple", "mango"]);
  });

  it("honest error with offset on malformed input", () => {
    const r = jsoncToJson('{"a": }');
    expect(r.error).toMatch(/offset/);
  });

  it("rejects empty input", () => {
    expect(jsoncToJson("").error).toBeTruthy();
  });

  it("output round-trips through strict JSON.parse", () => {
    const input = `{
      // vs code settings style
      "editor.tabSize": 2,
      "editor.fontSize": 14, // px
      "workbench.colorTheme": "Dark+",
      "files.exclude": {
        "**/node_modules": true,
      },
    }`;
    const r = jsoncToJson(input);
    expect(r.error).toBeUndefined();
    const v = JSON.parse(r.json!); // strict parse must not throw
    expect(v["editor.tabSize"]).toBe(2);
    expect(v["files.exclude"]["**/node_modules"]).toBe(true);
  });
});

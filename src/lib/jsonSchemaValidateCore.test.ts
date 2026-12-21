import { describe, it, expect } from "vitest";
import { validateJson } from "./jsonSchemaValidateCore";

const SCHEMA = JSON.stringify({
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    age: { type: "integer", minimum: 0 },
    email: { type: "string", format: "email" },
    tags: { type: "array", items: { type: "string" }, uniqueItems: true },
  },
  required: ["name", "age"],
  additionalProperties: false,
});

describe("validateJson", () => {
  it("accepts conforming data", () => {
    const r = validateJson(SCHEMA, '{"name":"a","age":3}');
    expect(r.valid).toBe(true);
    expect(r.errors).toEqual([]);
  });
  it("rejects missing required with path", () => {
    const r = validateJson(SCHEMA, '{"age":3}');
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => e.message.includes("required"))).toBe(true);
  });
  it("reports multiple errors with allErrors", () => {
    const r = validateJson(SCHEMA, '{"name":"","age":-1,"extra":1}');
    expect(r.valid).toBe(false);
    expect(r.errors.length).toBeGreaterThanOrEqual(2);
  });
  it("uniqueItems violation caught", () => {
    const r = validateJson(SCHEMA, '{"name":"a","age":1,"tags":["x","x"]}');
    expect(r.valid).toBe(false);
    expect(r.errors.some(e => e.message.includes("uniqueItems"))).toBe(true);
  });
  it("type errors carry instance paths", () => {
    const r = validateJson(SCHEMA, '{"name":"a","age":"three"}');
    expect(r.errors.some(e => e.path === "/age")).toBe(true);
  });
  it("additionalProperties rejected per schema", () => {
    expect(validateJson(SCHEMA, '{"name":"a","age":1,"zz":2}').valid).toBe(false);
  });
  it("schema json parse error is honest", () => {
    const r = validateJson("{not json", "{}");
    expect(r.schemaError).toBeTruthy();
  });
  it("data json parse error is honest and distinct", () => {
    const r = validateJson("{}", "[1,2");
    expect(r.dataError).toBeTruthy();
    expect(r.schemaError).toBeUndefined();
  });
  it("invalid schema shape rejected honestly", () => {
    const r = validateJson('{"type":"not-a-real-type"}', "{}");
    expect(r.schemaError).toBeTruthy();
  });
  it("nested object paths are precise", () => {
    const nested = JSON.stringify({
      type: "object",
      properties: { outer: { type: "object", properties: { inner: { type: "number" } }, required: ["inner"] } },
      required: ["outer"],
    });
    const r = validateJson(nested, '{"outer":{"inner":"text"}}');
    expect(r.errors.some(e => e.path === "/outer/inner")).toBe(true);
  });
});

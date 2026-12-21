import { describe, it, expect } from "vitest";
import { lookupByExtension, lookupByMimeType } from "./mimeCore";

// Oracle outputs pinned against mime-types 2.x (backed by mime-db, the same
// registry express serves from).

describe("lookupByExtension", () => {
  it("resolves common extensions", () => {
    expect(lookupByExtension("pdf").output).toBe("application/pdf");
    expect(lookupByExtension(".webp").output).toBe("image/webp");
    expect(lookupByExtension("json").output).toBe("application/json");
  });

  it("is case-insensitive and strips dots", () => {
    expect(lookupByExtension(".PDF").output).toBe("application/pdf");
    expect(lookupByExtension("JPEG").output).toBe("image/jpeg");
  });

  it("reports charset for text types", () => {
    const r = lookupByExtension("html");
    expect(r.output).toBe("text/html");
    expect(r.charset).toBe("UTF-8");
  });

  it("honestly reports unknown extensions", () => {
    const r = lookupByExtension("xyzabc123");
    expect(r.error).toBeTruthy();
    expect(r.output).toBeUndefined();
  });

  it("rejects empty and malformed input", () => {
    expect(lookupByExtension("").error).toBeTruthy();
    expect(lookupByExtension("a/b").error).toBeTruthy();
  });
});

describe("lookupByMimeType", () => {
  it("resolves canonical extensions", () => {
    expect(lookupByMimeType("application/json").output).toBe("json");
    expect(lookupByMimeType("image/png").output).toBe("png");
  });

  it("strips charset parameters before lookup", () => {
    expect(lookupByMimeType("text/html; charset=utf-8").output).toBe("html");
  });

  it("honestly reports unregistered types", () => {
    expect(lookupByMimeType("application/x-totally-invented").error).toBeTruthy();
  });

  it("rejects malformed types", () => {
    expect(lookupByMimeType("not-a-mime-type").error).toBeTruthy();
    expect(lookupByMimeType("").error).toBeTruthy();
  });
});

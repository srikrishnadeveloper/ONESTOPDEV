import { describe, it, expect } from "vitest";
import { escapeHtmlAttribute, escapeHtmlText } from "../metaTagCore";

describe("escapeHtmlAttribute", () => {
  it("escapes double quotes that would terminate the attribute", () => {
    expect(escapeHtmlAttribute('My "Awesome" Site')).toBe("My &quot;Awesome&quot; Site");
  });
  it("escapes ampersands first so user-typed entities stay literal", () => {
    expect(escapeHtmlAttribute("Fish &amp; Chips")).toBe("Fish &amp;amp; Chips");
  });
  it("escapes ampersand before quote in combination attacks", () => {
    expect(escapeHtmlAttribute('&quot;')).toBe("&amp;quot;");
  });
  it("leaves apostrophes literal in double-quoted attributes", () => {
    expect(escapeHtmlAttribute("it's fine")).toBe("it's fine");
  });
  it("leaves angle brackets literal — they are legal in attribute values", () => {
    expect(escapeHtmlAttribute("a < b")).toBe("a < b");
  });
  it("passes plain text through unchanged", () => {
    expect(escapeHtmlAttribute("Simple Title 123")).toBe("Simple Title 123");
  });
  it("handles empty input", () => {
    expect(escapeHtmlAttribute("")).toBe("");
  });
  it("handles unicode without corruption", () => {
    expect(escapeHtmlAttribute(" — café ☕")).toBe(" — café ☕");
  });
});

describe("escapeHtmlText", () => {
  it("escapes tag opens that would corrupt document structure", () => {
    expect(escapeHtmlText("<script>alert(1)</script>")).toBe("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
  it("escapes ampersands first", () => {
    expect(escapeHtmlText("A & B")).toBe("A &amp; B");
  });
  it("double-escapes user-typed entities so they render literally", () => {
    expect(escapeHtmlText("&lt;")).toBe("&amp;lt;");
  });
  it("leaves quotes literal — they are legal in element text", () => {
    expect(escapeHtmlText('say "hi"')).toBe('say "hi"');
  });
  it("handles empty input", () => {
    expect(escapeHtmlText("")).toBe("");
  });
});

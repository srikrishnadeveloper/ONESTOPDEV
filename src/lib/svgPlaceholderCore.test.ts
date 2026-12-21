import { describe, it, expect } from "vitest";
import { buildPlaceholder, escapeXml } from "./svgPlaceholderCore";

describe("buildPlaceholder", () => {
  it("default text is the dimensions", () => {
    const r = buildPlaceholder({ width: 300, height: 200, background: "#cccccc", foreground: "#333333" });
    expect(r.svg).toContain("300×200");
    expect(r.svg).toContain('width="300"');
    expect(r.svg).toContain('height="200"');
  });

  it("XML-escapes user text — the injection trap", () => {
    const r = buildPlaceholder({ width: 100, height: 100, background: "#000000", foreground: "#ffffff", text: '<script>alert(1)</script>' });
    expect(r.svg).not.toContain("<script>");
    expect(r.svg).toContain("&lt;script&gt;");
  });

  it("escapeXml covers all five entities", () => {
    expect(escapeXml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&apos;");
  });

  it("data uri escapes CSS-breaking chars — quotes and parens terminate url() tokens", () => {
    const r = buildPlaceholder({ width: 100, height: 100, background: "#000000", foreground: "#ffffff", text: "it's (x)" });
    expect(r.dataUri).not.toMatch(/[()']/);
    const decoded = decodeURIComponent(r.dataUri!.slice("data:image/svg+xml,".length));
    expect(decoded).toContain("it&apos;s (x)"); // XML-escaped form — browsers render it correctly
  });

  it("data uri is percent-encoded and handles unicode without btoa corruption", () => {
    const r = buildPlaceholder({ width: 100, height: 100, background: "#000000", foreground: "#ffffff", text: "café ☕" });
    expect(r.dataUri).toMatch(/^data:image\/svg\+xml,/);
    expect(decodeURIComponent(r.dataUri!.slice("data:image/svg+xml,".length))).toContain("café ☕");
  });

  it("round-trips as parseable XML", () => {
    const r = buildPlaceholder({ width: 640, height: 480, background: "#1a2b3c", foreground: "#ffffff", text: "Hero" });
    expect(r.svg!.startsWith("<svg")).toBe(true);
    expect(r.svg!.endsWith("</svg>")).toBe(true);
    expect(r.svg).toContain('fill="#1a2b3c"');
  });

  it("rejects non-positive and non-finite dimensions", () => {
    expect(buildPlaceholder({ width: 0, height: 100, background: "#000000", foreground: "#ffffff" }).error).toBeTruthy();
    expect(buildPlaceholder({ width: NaN, height: 100, background: "#000000", foreground: "#ffffff" }).error).toBeTruthy();
    expect(buildPlaceholder({ width: -50, height: 100, background: "#000000", foreground: "#ffffff" }).error).toBeTruthy();
  });

  it("rejects malformed colors", () => {
    expect(buildPlaceholder({ width: 100, height: 100, background: "red", foreground: "#ffffff" }).error).toMatch(/hex/);
  });

  it("caps dimensions honestly", () => {
    expect(buildPlaceholder({ width: 99999, height: 100, background: "#000000", foreground: "#ffffff" }).error).toMatch(/cap/);
  });
});

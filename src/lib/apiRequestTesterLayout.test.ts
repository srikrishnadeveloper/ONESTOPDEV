import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../pages/ApiRequestTester.tsx", import.meta.url), "utf8");

describe("API request tester response scrolling", () => {
  it("sizes the response scroll region from the card instead of a brittle fixed offset", () => {
    expect(source).toContain('Card className="h-full flex flex-col"');
    expect(source).toContain('CardContent className="space-y-4 flex-1 min-h-0 overflow-y-auto"');
    expect(source).not.toContain("h-[calc(100%-150px)]");
  });

  it("keeps HTTP status badges readable instead of using low-contrast solid colors", () => {
    expect(source).toContain('color = "bg-green-700"');
    expect(source).toContain('color = "bg-blue-700"');
    expect(source).toContain('color = "bg-yellow-300"');
    expect(source).toContain('color = "bg-red-700"');
    expect(source).toContain('textColor = "text-black"');
    expect(source).not.toContain('color = "bg-green-500"');
  });

  it("makes text-only scrollable response regions keyboard reachable", () => {
    expect(source).toContain('tabIndex={0}');
    expect(source).toContain('aria-label="Response headers"');
    expect(source).toContain('aria-label="Response body"');
  });
});

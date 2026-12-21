import { describe, it, expect } from "vitest";
import { testRobots, listUserAgents } from "./robotsCore";

const SIMPLE = `User-agent: *
Disallow: /admin
Disallow: /private/
Allow: /private/public
`;

const GROUPED = `User-agent: *
Disallow: /admin

User-agent: Googlebot
Disallow: /tmp
`;

describe("testRobots basic matching", () => {
  it("disallows exact blocked paths", () => {
    const r = testRobots(SIMPLE, "https://example.com/admin", "MyBot");
    expect(r.allowed).toBe(false);
  });

  it("allows unlisted paths", () => {
    expect(testRobots(SIMPLE, "https://example.com/blog", "MyBot").allowed).toBe(true);
  });

  it("disallows paths under a blocked directory", () => {
    expect(testRobots(SIMPLE, "https://example.com/private/secret", "MyBot").allowed).toBe(false);
  });

  it("Allow overrides a longer-prefix Disallow subtree — RFC 9309 longest match", () => {
    // /private/public is more specific than /private/ — the Allow wins
    const r = testRobots(SIMPLE, "https://example.com/private/public", "MyBot");
    expect(r.allowed).toBe(true);
  });
});

describe("group selection semantics — the classic trap", () => {
  it("a specific agent group REPLACES the wildcard group entirely", () => {
    // Googlebot has its own group (only /tmp) — it does NOT inherit /admin
    // from the wildcard group. Oracle-pinned against robots-parser.
    const r = testRobots(GROUPED, "https://example.com/admin", "Googlebot");
    expect(r.allowed).toBe(true);
  });

  it("the specific group's own rules still apply to it", () => {
    expect(testRobots(GROUPED, "https://example.com/tmp", "Googlebot").allowed).toBe(false);
  });

  it("agents without a specific group fall back to wildcard", () => {
    expect(testRobots(GROUPED, "https://example.com/admin", "Bingbot").allowed).toBe(false);
  });
});

describe("metadata and validation", () => {
  it("extracts sitemaps", () => {
    const txt = "User-agent: *\nSitemap: https://example.com/sitemap.xml\n";
    const r = testRobots(txt, "https://example.com/", "bot");
    expect(r.sitemaps).toContain("https://example.com/sitemap.xml");
  });

  it("rejects invalid URLs", () => {
    expect(testRobots(SIMPLE, "not a url", "bot").error).toBeTruthy();
  });

  it("rejects empty input", () => {
    expect(testRobots("", "https://x.com", "bot").error).toBeTruthy();
    expect(testRobots(SIMPLE, "", "bot").error).toBeTruthy();
  });

  it("never throws on malformed robots.txt", () => {
    const r = testRobots(":::garbage:::\n\x00\x01", "https://x.com/", "bot");
    expect(r.allowed !== undefined || r.error !== undefined).toBe(true);
  });
});

describe("listUserAgents", () => {
  it("extracts agent names for quick-pick UI", () => {
    expect(listUserAgents(GROUPED)).toEqual(["*", "Googlebot"]);
  });

  it("handles case-insensitive directive names", () => {
    expect(listUserAgents("USER-AGENT: TestBot\n")).toEqual(["TestBot"]);
  });
});

describe("RFC 9309 semantics — oracle-pinned during adversarial review", () => {
  it("user-agent matching is case-insensitive", () => {
    const txt = "User-agent: Googlebot\nDisallow: /x";
    expect(testRobots(txt, "https://e.com/x", "googlebot").allowed).toBe(false);
    expect(testRobots(txt, "https://e.com/x", "GOOGLEBOT").allowed).toBe(false);
  });

  it("multiple groups for the same product token MERGE — RFC 9309 §2.2.1", () => {
    const txt = "User-agent: ExampleBot\nDisallow: /foo\n\nUser-agent: ExampleBot\nDisallow: /bar";
    expect(testRobots(txt, "https://e.com/foo", "ExampleBot").allowed).toBe(false);
    expect(testRobots(txt, "https://e.com/bar", "ExampleBot").allowed).toBe(false);
  });

  it("no prefix inheritance: Googlebot-Image does NOT follow Googlebot rules", () => {
    // Verified against RFC 9309 §2.2.1: matching is on the exact product
    // token (case-insensitive) — the RFC has no prefix rule. Google's own
    // crawler does implement prefix fallback in practice, but that is
    // Google-specific behavior beyond the spec, and this tool pins the RFC.
    const txt = "User-agent: Googlebot\nDisallow: /x";
    expect(testRobots(txt, "https://e.com/x", "Googlebot-Image").allowed).toBe(true);
  });
});

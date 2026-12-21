import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const viteConfig = readFileSync(new URL("../../vite.config.ts", import.meta.url), "utf8");

describe("static-host content security policy", () => {
  it("permits the product's intentional arbitrary HTTP request-testing surfaces", () => {
    // API Request Tester is deliberately a user-directed arbitrary HTTP client,
    // and SEO Analyzer reaches its public-page proxy. A self/supabase-only
    // connect-src makes those core tools fail before CORS can even decide.
    expect(viteConfig).toContain("connect-src 'self' http: https: ws: wss:");
  });


  it("does not let dirty working-tree builds masquerade as exact commits", () => {
    expect(viteConfig).toContain("git status --porcelain");
    expect(viteConfig).toContain("-dirty");
  });

  it("injects the CSP before application scripts", () => {
    // A meta CSP is only meaningful when the parser reaches it before active
    // content. Vite supports explicit head-prepend injection for this reason.
    expect(viteConfig).toContain("injectTo: 'head-prepend'");
  });
});

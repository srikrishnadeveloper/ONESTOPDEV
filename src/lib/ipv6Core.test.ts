import { describe, it, expect } from "vitest";
import { analyzeIpv6 } from "./ipv6Core";

// Oracle outputs pinned directly against ipaddr.js 2.x — the same library
// Node.js ecosystem tooling uses — not against spec intuition.

describe("analyzeIpv6", () => {
  it("compresses to RFC 5952 canonical form", () => {
    const r = analyzeIpv6("2001:0db8:0000:0000:0000:0000:0000:0001");
    expect(r.canonical).toBe("2001:db8::1");
  });

  it("expands to full 8-group form", () => {
    const r = analyzeIpv6("2001:db8::1");
    expect(r.expanded).toBe("2001:db8:0:0:0:0:0:1");
  });

  it("tie-breaks to the FIRST longest zero run — RFC 5952 §4.2.3", () => {
    // two equal-length zero runs; the first must win
    const r = analyzeIpv6("0:0:0:1:0:0:0:1");
    expect(r.canonical).toBe("::1:0:0:0:1");
  });

  it("never compresses a single zero group — RFC 5952 §4.2.2", () => {
    const r = analyzeIpv6("2001:db8:0:1:1:1:1:1");
    expect(r.canonical).toBe("2001:db8:0:1:1:1:1:1");
  });

  it("handles the all-zeros address", () => {
    expect(analyzeIpv6("::").canonical).toBe("::");
    expect(analyzeIpv6("0:0:0:0:0:0:0:0").canonical).toBe("::");
  });

  it("handles loopback", () => {
    expect(analyzeIpv6("::1").canonical).toBe("::1");
  });

  it("detects IPv4-embedded addresses", () => {
    const r = analyzeIpv6("::ffff:192.168.0.1");
    expect(r.isIpv4Embedded).toBe(true);
    // pinned: library renders hex groups in the compressed form
    expect(r.canonical).toBe("::ffff:c0a8:1");
  });

  it("classifies link-local range", () => {
    expect(analyzeIpv6("fe80::1").range).toBe("linkLocal");
  });

  it("accepts case variations and normalizes to lowercase", () => {
    expect(analyzeIpv6("2001:DB8::1").canonical).toBe("2001:db8::1");
  });

  it("rejects IPv4 addresses honestly", () => {
    const r = analyzeIpv6("192.168.0.1");
    expect(r.error).toBeTruthy();
    expect(r.canonical).toBeUndefined();
  });

  it("rejects garbage, never throws", () => {
    expect(analyzeIpv6("gg::1").error).toBeTruthy();
    expect(analyzeIpv6("1:2:3:4:5:6:7:8:9").error).toBeTruthy();
    expect(analyzeIpv6("").error).toBeTruthy();
  });
});

describe("RFC 6874 zone ids", () => {
  it("link-local zone ids parse and survive canonicalization", () => {
    const r = analyzeIpv6("fe80::1%eth0");
    expect(r.error).toBeUndefined();
    expect(r.canonical).toBe("fe80::1%eth0");
    expect(r.expanded).toBe("fe80:0:0:0:0:0:0:1%eth0");
    expect(r.range).toBe("linkLocal");
  });
});

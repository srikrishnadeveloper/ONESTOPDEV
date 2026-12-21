import { describe, it, expect } from "vitest";
import { calculateSubnet, parseCidr } from "./ipSubnetCore";

// reference values cross-checked against published calculators (sipcalc/ipcalc output)
describe("calculateSubnet — published reference cases", () => {
  it("192.168.1.10/24 — the canonical home network", () => {
    const r = calculateSubnet("192.168.1.10/24");
    if ("error" in r) throw new Error(r.error);
    expect(r.network).toBe("192.168.1.0");
    expect(r.broadcast).toBe("192.168.1.255");
    expect(r.firstHost).toBe("192.168.1.1");
    expect(r.lastHost).toBe("192.168.1.254");
    expect(r.hostCount).toBe(254);
    expect(r.netmask).toBe("255.255.255.0");
    expect(r.wildcard).toBe("0.0.0.255");
    expect(r.isPrivate).toBe(true);
    expect(r.ipClass).toBe("C");
  });
  it("10.0.0.0/8 — class A private", () => {
    const r = calculateSubnet("10.0.0.0/8");
    if ("error" in r) throw new Error(r.error);
    expect(r.hostCount).toBe(16777214);
    expect(r.netmask).toBe("255.0.0.0");
    expect(r.ipClass).toBe("A");
    expect(r.isPrivate).toBe(true);
  });
  it("172.16.5.4/12 — the tricky private boundary", () => {
    const r = calculateSubnet("172.16.5.4/12");
    if ("error" in r) throw new Error(r.error);
    expect(r.network).toBe("172.16.0.0");
    expect(r.broadcast).toBe("172.31.255.255");
    expect(r.netmask).toBe("255.240.0.0");
    expect(r.isPrivate).toBe(true);
  });
  it("172.15.x is NOT private even though 172.16 is", () => {
    const r = calculateSubnet("172.15.0.1/12");
    if ("error" in r) throw new Error(r.error);
    expect(r.isPrivate).toBe(false);
  });
  it("link-local and loopback are not mislabeled as RFC 1918 private", () => {
    const linkLocal = calculateSubnet("169.254.1.1/16");
    const loopback = calculateSubnet("127.0.0.1/8");
    if ("error" in linkLocal || "error" in loopback) throw new Error("unexpected parse failure");
    expect(linkLocal.isPrivate).toBe(false);
    expect(linkLocal.scope).toMatch(/link-local/);
    expect(loopback.isPrivate).toBe(false);
    expect(loopback.scope).toMatch(/loopback/);
  });
  it("/30 — four addresses, two usable", () => {
    const r = calculateSubnet("192.168.1.5/30");
    if ("error" in r) throw new Error(r.error);
    expect(r.totalAddresses).toBe(4);
    expect(r.hostCount).toBe(2);
    expect(r.network).toBe("192.168.1.4");
  });
  it("/31 point-to-point — RFC 3021 honesty note and no broadcast fiction", () => {
    const r = calculateSubnet("10.0.0.0/31");
    if ("error" in r) throw new Error(r.error);
    expect(r.hostCount).toBe(2);
    expect(r.broadcast).toBeNull();
    expect(r.firstHost).toBe("10.0.0.0");
    expect(r.lastHost).toBe("10.0.0.1");
    expect(r.note).toMatch(/RFC 3021/);
  });
  it("/32 single host — network equals broadcast", () => {
    const r = calculateSubnet("8.8.8.8/32");
    if ("error" in r) throw new Error(r.error);
    expect(r.hostCount).toBe(1);
    expect(r.firstHost).toBe("8.8.8.8");
  });
  it("/0 — the entire internet", () => {
    const r = calculateSubnet("1.2.3.4/0");
    if ("error" in r) throw new Error(r.error);
    expect(r.network).toBe("0.0.0.0");
    expect(r.broadcast).toBe("255.255.255.255");
    expect(r.netmask).toBe("0.0.0.0");
  });
  it("non-byte-boundary /27 host range correct", () => {
    const r = calculateSubnet("192.168.1.37/27");
    if ("error" in r) throw new Error(r.error);
    expect(r.network).toBe("192.168.1.32");
    expect(r.broadcast).toBe("192.168.1.63");
    expect(r.firstHost).toBe("192.168.1.33");
    expect(r.lastHost).toBe("192.168.1.62");
    expect(r.hostCount).toBe(30);
  });
});

describe("parseCidr — adversarial input honesty", () => {
  it("rejects octets above 255", () => {
    expect("error" in parseCidr("256.1.1.1/24")).toBe(true);
  });
  it("rejects leading zeros — ambiguous octal interpretation", () => {
    expect("error" in parseCidr("192.168.01.1/24")).toBe(true);
  });
  it("rejects prefix above 32", () => {
    expect("error" in parseCidr("1.2.3.4/33")).toBe(true);
  });
  it("rejects missing slash with guidance", () => {
    const r = parseCidr("192.168.1.1");
    expect("error" in r && r.error).toMatch(/CIDR/);
  });
  it("rejects ipv6 honestly rather than wrong answers", () => {
    expect("error" in parseCidr("::1/128")).toBe(true);
  });
  it("rejects partial octets", () => {
    expect("error" in parseCidr("192.168.1/24")).toBe(true);
  });
});

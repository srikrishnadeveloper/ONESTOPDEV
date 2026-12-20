import { describe, it, expect } from "vitest";
import { parseUnixTimestamp, dateToTimestamp, relativeTime, formatLocal } from "../timestampCore";

describe("parseUnixTimestamp", () => {
  it("interprets 10-digit values as seconds", () => {
    const r = parseUnixTimestamp("1735689600"); // 2025-01-01T00:00:00Z
    expect(r.unit).toBe("seconds");
    expect(r.isoUtc).toBe("2025-01-01T00:00:00.000Z");
    expect(r.unixMilliseconds).toBe(1735689600000);
  });

  it("interprets 13-digit values as milliseconds", () => {
    const r = parseUnixTimestamp("1735689600000");
    expect(r.unit).toBe("milliseconds");
    expect(r.isoUtc).toBe("2025-01-01T00:00:00.000Z");
    expect(r.unixSeconds).toBe(1735689600);
  });

  it("handles the epoch itself without collapsing to falsy-zero bugs", () => {
    const r = parseUnixTimestamp("0");
    expect(r.isoUtc).toBe("1970-01-01T00:00:00.000Z");
  });

  it("supports negative timestamps for pre-1970 dates", () => {
    const r = parseUnixTimestamp("-86400");
    expect(r.isoUtc).toBe("1969-12-31T00:00:00.000Z");
  });

  it("discloses which unit interpretation was chosen — ambiguity is never silent", () => {
    expect(parseUnixTimestamp("1735689600").unitDisclosure).toMatch(/seconds/);
    expect(parseUnixTimestamp("1735689600000").unitDisclosure).toMatch(/milliseconds/);
  });

  it("rejects non-numeric input honestly", () => {
    expect(() => parseUnixTimestamp("tomorrow")).toThrow();
    expect(() => parseUnixTimestamp("")).toThrow();
    expect(() => parseUnixTimestamp("1e10")).toThrow(); // scientific notation refused — copy-paste honesty
  });

  it("rejects values beyond the representable date range", () => {
    expect(() => parseUnixTimestamp("99999999999999999999")).toThrow();
  });
});

describe("dateToTimestamp", () => {
  it("parses ISO strings with explicit Z as UTC", () => {
    const r = dateToTimestamp("2025-01-01T00:00:00Z");
    expect(r.unixMilliseconds).toBe(1735689600000);
    expect(r.isoUtc).toBe("2025-01-01T00:00:00.000Z");
  });

  it("parses plain ISO date strings", () => {
    const r = dateToTimestamp("2025-01-01");
    expect(r.isoUtc.startsWith("2025-01-01T")).toBe(true);
  });

  it("rejects natural-language input instead of silently misparsing", () => {
    expect(() => dateToTimestamp("next friday")).toThrow();
    expect(() => dateToTimestamp("")).toThrow();
  });

  it("rejects impossible dates like month 13", () => {
    expect(() => dateToTimestamp("2025-13-45T99:99:99Z")).toThrow();
  });
});

describe("relativeTime", () => {
  const now = new Date("2025-06-15T12:00:00Z");

  it("describes the past", () => {
    expect(relativeTime(new Date("2025-06-15T11:00:00Z"), now)).toBe("1 hour ago");
    expect(relativeTime(new Date("2025-06-13T12:00:00Z"), now)).toBe("2 days ago");
  });

  it("describes the future", () => {
    expect(relativeTime(new Date("2025-06-15T14:00:00Z"), now)).toBe("in 2 hours");
    expect(relativeTime(new Date("2025-07-15T12:00:00Z"), now)).toBe("in 30 days");
  });

  it("uses singular forms for exactly one unit", () => {
    expect(relativeTime(new Date("2025-06-14T12:00:00Z"), now)).toBe("1 day ago");
  });

  it("collapses sub-minute differences to 'just now'", () => {
    expect(relativeTime(new Date("2025-06-15T11:59:40Z"), now)).toBe("just now");
  });
});

describe("formatLocal", () => {
  it("never impersonates UTC — always carries the real offset", () => {
    const d = new Date("2025-01-01T00:00:00Z");
    const out = formatLocal(d);
    expect(out).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    expect(out).not.toContain("Z");
  });
});

import { describe, it, expect } from "vitest";
import { convertTimezone, interpretQuality } from "./tzConvertCore";

describe("convertTimezone — oracle pins from luxon", () => {
  it("IST summer afternoon → UTC and New York (EDT)", () => {
    const r = convertTimezone("2026-06-15", "14:30", "Asia/Kolkata", ["UTC", "America/New_York"]);
    expect(r.instant).toBe("2026-06-15T09:00:00.000Z");
    expect(r.targets[0].local).toContain("09:00");
    expect(r.targets[1].local).toContain("05:00");
    expect(r.targets[1].offset).toBe("-04:00");
  });

  it("IST winter morning crosses midnight backwards in New York (EST)", () => {
    const r = convertTimezone("2026-01-15", "09:00", "Asia/Kolkata", ["UTC", "America/New_York"]);
    expect(r.instant).toBe("2026-01-15T03:30:00.000Z");
    // 09:00 IST = 22:30 previous day in New York — date rollover must show
    expect(r.targets[1].local).toContain("22:30");
    expect(r.targets[1].local).toContain("14 Jan");
    expect(r.targets[1].offset).toBe("-05:00");
  });

  it("DST-gap times are shifted forward and flagged honestly", () => {
    // 02:30 never happens in New York on 2026-03-08 (spring forward)
    const r = convertTimezone("2026-03-08", "02:30", "America/New_York", ["UTC"]);
    expect(r.instant).toBe("2026-03-08T07:30:00.000Z"); // luxon shifts to 03:30 EDT
    expect(interpretQuality("2026-03-08", "02:30", "America/New_York")).toBeTruthy();
    // normal times are not flagged
    expect(interpretQuality("2026-03-08", "10:00", "America/New_York")).toBeNull();
  });

  it("half-hour and 45-minute zones are exact (no rounding)", () => {
    const r = convertTimezone("2026-06-15", "12:00", "Asia/Kathmandu", ["UTC"]);
    expect(r.instant).toBe("2026-06-15T06:15:00.000Z"); // +5:45
  });

  it("invalid zones and dates reported, never guessed", () => {
    expect(convertTimezone("2026-06-15", "14:30", "Mars/Olympus", []).error).toContain("not a valid IANA timezone");
    expect(convertTimezone("2026-02-31", "14:30", "UTC", []).error).toBeTruthy();
    expect(convertTimezone("", "", "UTC", []).error).toBeTruthy();
    const r = convertTimezone("2026-06-15", "10:00", "UTC", ["Not/AZone"]);
    expect(r.targets[0].error).toBeTruthy();
  });
});

describe("DST overlap honesty", () => {
  it("fall-back ambiguous wall times are flagged (01:30 happens twice in NY)", () => {
    expect(interpretQuality("2026-11-01", "01:30", "America/New_York")).toContain("twice");
  });
  it("non-transition times are not flagged", () => {
    expect(interpretQuality("2026-11-01", "10:30", "America/New_York")).toBeNull();
    expect(interpretQuality("2026-06-15", "01:30", "America/New_York")).toBeNull();
  });
  it("spring-forward gap times are flagged as impossible", () => {
    expect(interpretQuality("2026-03-08", "02:30", "America/New_York")).toContain("never happens");
  });
});

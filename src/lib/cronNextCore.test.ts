import { describe, it, expect } from "vitest";
import { nextCronRuns } from "./cronNextCore";

// Time-dependent behavior is pinned structurally (format, count, ordering,
// timezone arithmetic) rather than to absolute instants.

describe("nextCronRuns", () => {
  it("returns the requested number of runs as ISO strings", () => {
    const r = nextCronRuns("0 9 * * *", 3);
    expect(r.runs).toHaveLength(3);
    for (const iso of r.runs!) expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });

  it("runs are strictly increasing", () => {
    const r = nextCronRuns("*/15 * * * *", 4);
    const times = r.runs!.map((s) => new Date(s).getTime());
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThan(times[i - 1]);
  });

  it("minute/hour fields land on the scheduled wall-clock positions", () => {
    const r = nextCronRuns("30 14 * * *", 2);
    for (const iso of r.runs!) {
      const d = new Date(iso);
      expect(d.getUTCMinutes()).toBe(30);
      // default timezone is the runtime's local tz — in CI that is UTC
      expect([d.getUTCHours(), d.getHours()]).toContain(14);
    }
  });

  it("timezone shifts the UTC instant correctly — Asia/Kolkata pin", () => {
    // 9am in Kolkata is 03:30 UTC — the exact arithmetic a naive implementation misses
    const r = nextCronRuns("0 9 * * *", 1, "Asia/Kolkata");
    const d = new Date(r.runs![0]);
    expect(d.getUTCHours()).toBe(3);
    expect(d.getUTCMinutes()).toBe(30);
  });

  it("rejects invalid timezones instead of silently using UTC", () => {
    const r = nextCronRuns("0 9 * * *", 1, "Not/AZone");
    expect(r.error).toMatch(/timezone/);
    expect(r.runs).toBeUndefined();
  });

  it("rejects invalid expressions, never throws", () => {
    expect(nextCronRuns("not a cron").error).toBeTruthy();
    expect(nextCronRuns("").error).toBeTruthy();
    expect(nextCronRuns("99 99 99 99 99").error).toBeTruthy();
  });

  it("weekday expressions only land on those weekdays", () => {
    const r = nextCronRuns("0 9 * * 1", 3); // mondays
    for (const iso of r.runs!) expect(new Date(iso).getUTCDay() === 1 || new Date(iso).getDay() === 1).toBe(true);
  });
});

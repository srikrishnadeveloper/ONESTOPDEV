// Cron next-execution calculation over croner — a full cron parser with
// correct timezone support. The alternative (hand-rolled field matching)
// gets month/weekday interplay, leap years, and DST transitions wrong.
// cron-explainer already exists for human-readable descriptions; this tool
// answers the operational question: when does it actually fire next?

import { Cron } from "croner";

export interface CronNextResult {
  runs?: string[];        // ISO strings of the next executions
  error?: string;
  timezoneUsed?: string;
}

export function nextCronRuns(expression: string, count = 5, timezone?: string): CronNextResult {
  const trimmed = expression.trim();
  if (!trimmed) return { error: "Enter a cron expression (e.g. 0 9 * * 1-5)" };
  let tz: string | undefined;
  if (timezone?.trim()) {
    try {
      // Validates the IANA name — croner silently falls back to UTC on
      // unknown zones, which would lie about the times.
      new Intl.DateTimeFormat("en", { timeZone: timezone.trim() });
      tz = timezone.trim();
    } catch {
      return { error: `"${timezone}" is not a valid IANA timezone (e.g. Asia/Kolkata, America/New_York)` };
    }
  }
  try {
    const cron = new Cron(trimmed, tz ? { timezone: tz } : undefined);
    const runs = cron.nextRuns(Math.max(1, Math.min(count, 20))).map((d) => d.toISOString());
    if (runs.length === 0) {
      return { error: "This expression never fires again (e.g. a date in the past)" };
    }
    return { runs, timezoneUsed: tz || undefined };
  } catch (e) {
    return { error: `Invalid cron expression: ${(e as Error).message}` };
  }
}

// Pure unix-timestamp conversion logic. Honest about ambiguity: raw numbers
// carry no unit, so interpretation is by magnitude with the choice disclosed
// — never silently guessed.

export interface TimestampInterpretation {
  date: Date;
  unit: "seconds" | "milliseconds";
  unixSeconds: number;
  unixMilliseconds: number;
  isoUtc: string;
  isoLocal: string;
  relative: string;
  unitDisclosure: string;
}

// Seconds-timestamps for dates within +/- 500 years of the epoch sit below
// roughly 1.6e10; anything at or above 1e11 is unambiguously milliseconds for
// any plausible current-era use. The band between is ambiguous — we prefer
// seconds there (the more common form) and disclose the choice.
const MS_THRESHOLD = 1e11;
const MAX_JS_TIME = 8.64e15;

export function parseUnixTimestamp(raw: string, now: Date = new Date()): TimestampInterpretation {
  const trimmed = raw.trim();
  if (!/^[+-]?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error("Not a numeric timestamp — enter digits only, e.g. 1735689600 or 1735689600000");
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    throw new Error("This number is outside the representable range");
  }

  let unit: "seconds" | "milliseconds";
  let ms: number;
  const abs = Math.abs(value);
  if (abs >= MS_THRESHOLD) {
    unit = "milliseconds";
    ms = value;
  } else {
    unit = "seconds";
    ms = value * 1000;
  }

  if (Math.abs(ms) > MAX_JS_TIME) {
    throw new Error("This timestamp is outside the range JavaScript dates can represent (±100 million days)");
  }

  const date = new Date(ms);
  if (isNaN(date.getTime())) {
    throw new Error("This value does not form a valid date");
  }

  const unitDisclosure =
    unit === "seconds"
      ? "Interpreted as seconds — if the date looks wrong, the value may be milliseconds (13 digits for current-era dates)."
      : "Interpreted as milliseconds (12+ digits are never current-era seconds).";

  return {
    date,
    unit,
    unixSeconds: Math.floor(ms / 1000),
    unixMilliseconds: date.getTime(),
    isoUtc: date.toISOString(),
    isoLocal: formatLocal(date),
    relative: relativeTime(date, now),
    unitDisclosure,
  };
}

function pad(n: number, width = 2): string {
  return String(Math.abs(n)).padStart(width, "0");
}

// Local time formatted in the browser's own timezone, labelled honestly —
// ISO-lookalike with the real offset so it can't be mistaken for UTC.
export function formatLocal(date: Date): string {
  const offsetMin = -date.getTimezoneOffset();
  const sign = offsetMin >= 0 ? "+" : "-";
  const absMin = Math.abs(offsetMin);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(absMin / 60))}:${pad(absMin % 60)}`
  );
}

export function relativeTime(date: Date, now: Date = new Date()): string {
  const diffMs = date.getTime() - now.getTime();
  const absSeconds = Math.round(Math.abs(diffMs) / 1000);
  const future = diffMs > 0;

  const units: Array<[string, number]> = [
    ["year", 365.25 * 24 * 3600],
    ["month", 30.44 * 24 * 3600],
    ["day", 24 * 3600],
    ["hour", 3600],
    ["minute", 60],
  ];

  if (absSeconds < 45) return "just now";

  for (const [name, size] of units) {
    if (absSeconds >= size) {
      const count = Math.floor(absSeconds / size);
      const label = count === 1 ? name : `${name}s`;
      return future ? `in ${count} ${label}` : `${count} ${label} ago`;
    }
  }
  return future ? "in under a minute" : "under a minute ago";
}

export interface DateToTimestamp {
  unixSeconds: number;
  unixMilliseconds: number;
  isoUtc: string;
  relative: string;
}

// Parse a user-entered date-time string. Date.parse accepts a wide net, so we
// first require a plausible date shape — otherwise "tomorrow at noon" would
// silently become NaN or an unexpected result in some engines.
export function dateToTimestamp(raw: string, now: Date = new Date()): DateToTimestamp {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("Enter a date, e.g. 2026-01-15 09:30 or 2026-01-15T09:30:00Z");
  if (!/^\d{4}-\d{1,2}-\d{1,2}/.test(trimmed) && !/^\d{1,2}\/\d{1,2}\/\d{4}/.test(trimmed)) {
    throw new Error("Unrecognized shape — use ISO-ish forms like 2026-01-15T09:30:00Z");
  }
  const ms = Date.parse(trimmed);
  if (isNaN(ms)) {
    throw new Error("This string does not parse as a date — check the month/day values");
  }
  const date = new Date(ms);
  return {
    unixSeconds: Math.floor(ms / 1000),
    unixMilliseconds: ms,
    isoUtc: date.toISOString(),
    relative: relativeTime(date, now),
  };
}

// Timezone conversion over luxon — correct because luxon carries the full
// IANA tz database (via Intl) and handles DST transitions, half-hour offsets,
// and historical changes. The classic hand-rolled "add/subtract offset math"
// is wrong around DST boundaries and for zones like Asia/Kathmandu (+5:45).

import { DateTime } from "luxon";

export interface TzConvertResult {
  instant?: string;           // canonical UTC ISO
  source?: string;            // human-readable in source zone
  targets: { zone: string; local?: string; iso?: string; offset?: string; error?: string }[];
  error?: string;
}

export const COMMON_ZONES = [
  "Asia/Kolkata", "UTC", "America/New_York", "America/Los_Angeles", "America/Chicago",
  "Europe/London", "Europe/Berlin", "Asia/Tokyo", "Asia/Singapore", "Australia/Sydney",
  "Asia/Dubai", "Asia/Kathmandu", "Pacific/Auckland", "America/Sao_Paulo",
];

function validZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** Interpret `date`/`time` as wall-clock in sourceZone and convert. */
export function convertTimezone(
  date: string,   // YYYY-MM-DD
  time: string,   // HH:MM (24h)
  sourceZone: string,
  targetZones: string[]
): TzConvertResult {
  if (!date || !time) return { error: "Enter a date and time", targets: [] };
  if (!validZone(sourceZone)) {
    return { error: `"${sourceZone}" is not a valid IANA timezone (e.g. Asia/Kolkata)`, targets: [] };
  }
  const dt = DateTime.fromISO(`${date}T${time}`, { zone: sourceZone });
  if (!dt.isValid) {
    return { error: `Invalid date/time: ${dt.invalidReason || "check the values"}`, targets: [] };
  }
  const targets = targetZones.map((zone) => {
    if (!validZone(zone)) {
      return { zone, error: "not a valid IANA timezone" };
    }
    const t = dt.setZone(zone);
    return {
      zone,
      local: t.toFormat("ccc dd LLL yyyy, HH:mm"),
      iso: t.toISO() || undefined,
      offset: t.toFormat("ZZ"),
    };
  });
  return {
    instant: dt.toUTC().toISO() || undefined,
    source: dt.toFormat("ccc dd LLL yyyy, HH:mm (ZZ)"),
    targets,
  };
}

/** The wall-clock interpretation can be impossible (spring-forward gap) or
 *  ambiguous (fall-back overlap — the wall time happens twice, once per
 *  offset). luxon resolves gaps by shifting forward and picks one occurrence
 *  for overlaps — flag both honestly rather than presenting a false precision. */
export function interpretQuality(date: string, time: string, zone: string): string | null {
  if (!validZone(zone) || !date || !time) return null;
  const dt = DateTime.fromISO(`${date}T${time}`, { zone });
  if (!dt.isValid) return null;
  const wall = `${date}T${time}`;
  if (dt.toFormat("yyyy-MM-dd'T'HH:mm") !== wall) {
    return "This local time never happens in that zone (DST spring-forward gap) — it was adjusted forward.";
  }
  // Ambiguity probe: if the instant one hour before/after renders the SAME
  // wall time with a DIFFERENT offset, the wall time occurs twice (fall-back).
  for (const h of [-1, 1]) {
    const shifted = dt.plus({ hours: h });
    if (shifted.toFormat("yyyy-MM-dd'T'HH:mm") === wall && shifted.offset !== dt.offset) {
      return "This local time happens twice in that zone (DST fall-back overlap) — the conversion shows one occurrence; the other is one hour apart.";
    }
  }
  return null;
}

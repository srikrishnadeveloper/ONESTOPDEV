// Pure cron-expression description logic — standard 5-field cron
// (minute hour day-of-month month day-of-week). No scheduling, just honest
// structural explanation of what the expression means.

export interface CronFieldExplanation {
  field: string;
  raw: string;
  explanation: string;
}

const FIELD_NAMES = ['minute', 'hour', 'day of month', 'month', 'day of week'] as const;
const MONTH_NAMES = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MONTH_ALIASES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};
const DOW_ALIASES: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
};

const RANGES: Record<string, [number, number]> = {
  minute: [0, 59],
  hour: [0, 23],
  'day of month': [1, 31],
  month: [1, 12],
  'day of week': [0, 7],
};

function normalizeField(raw: string, field: string): string {
  if (field === 'month') {
    return raw.replace(/[a-zA-Z]{3}/g, (m) => {
      const v = MONTH_ALIASES[m.toLowerCase()];
      return v === undefined ? m : String(v);
    });
  }
  if (field === 'day of week') {
    return raw.replace(/[a-zA-Z]{3}/g, (m) => {
      const v = DOW_ALIASES[m.toLowerCase()];
      return v === undefined ? m : String(v);
    });
  }
  return raw;
}

function expandField(raw: string, field: string): number[] | 'any' {
  const normalized = normalizeField(raw, field);
  if (normalized === '*' || normalized === '?') return 'any';
  const [min, max] = RANGES[field];
  const values = new Set<number>();

  for (const part of normalized.split(',')) {
    const stepMatch = part.match(/^(.+)\/(\d+)$/);
    const step = stepMatch ? parseInt(stepMatch[2], 10) : 1;
    if (stepMatch && (isNaN(step) || step < 1)) throw new Error(`invalid step in ${field} field`);
    const base = stepMatch ? stepMatch[1] : part;

    let lo: number, hi: number;
    if (base === '*') {
      lo = min; hi = max;
    } else if (base.includes('-')) {
      const [a, b] = base.split('-').map((x) => parseInt(x, 10));
      if (isNaN(a) || isNaN(b)) throw new Error(`invalid range in ${field} field`);
      lo = a; hi = b;
    } else {
      const v = parseInt(base, 10);
      if (isNaN(v)) throw new Error(`invalid value '${base}' in ${field} field`);
      if (stepMatch) { lo = v; hi = max; } else { lo = v; hi = v; }
    }
    if (lo < min || hi > max || lo > hi) {
      // day-of-week 7 is a valid Sunday alias within range [0,7]
      throw new Error(`${field} value out of range (${min}-${max})`);
    }
    for (let v = lo; v <= hi; v += step) values.add(field === 'day of week' && v === 7 ? 0 : v);
  }
  return Array.from(values).sort((a, b) => a - b);
}

function explainValues(values: number[] | 'any', field: string): string {
  if (values === 'any') return `every ${field}`;
  if (field === 'month' && values.every((v) => v >= 1 && v <= 12)) {
    return `in ${values.map((v) => MONTH_NAMES[v]).join(', ')}`;
  }
  if (field === 'day of week') {
    return `on ${values.map((v) => DOW_NAMES[v]).join(', ')}`;
  }
  if (values.length === 1) return `${field} ${values[0]}`;
  if (values.length <= 6) return `${field} ${values.join(', ')}`;
  return `${field}: ${values.length} values (${values.slice(0, 4).join(', ')}…)`;
}

export interface CronDescription {
  fields: CronFieldExplanation[];
  summary: string;
}

export function describeCron(expression: string): CronDescription {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error('A standard cron expression has exactly 5 fields: minute hour day-of-month month day-of-week');
  }
  // Reject unknown alphabetic tokens early with a helpful message
  for (let i = 0; i < 5; i++) {
    const letters = parts[i].match(/[a-zA-Z]{3,}/g) || [];
    for (const token of letters) {
      const lower = token.toLowerCase();
      const known = (i === 3 && lower in MONTH_ALIASES) || (i === 4 && lower in DOW_ALIASES);
      if (!known) throw new Error(`unknown name '${token}' — months use JAN-DEC in field 4, weekdays SUN-SAT in field 5`);
    }
    if (/[a-zA-Z]/.test(parts[i].replace(/[a-zA-Z]{3}/g, ''))) {
      throw new Error(`invalid characters in ${FIELD_NAMES[i]} field`);
    }
  }

  const fields: CronFieldExplanation[] = parts.map((raw, i) => {
    const field = FIELD_NAMES[i];
    const values = expandField(raw, field);
    return { field, raw, explanation: explainValues(values, field) };
  });

  const [minute, hour, dom, month, dow] = fields;
  const minuteValues = expandField(parts[0], 'minute');
  const hourValues = expandField(parts[1], 'hour');
  const minuteAny = minute.raw === '*';
  const hourAny = hour.raw === '*';
  const listText = (values: number[]): string => values.join(', ');
  const minuteText = minuteValues !== 'any'
    ? minuteValues.length === 1
      ? `minute ${minuteValues[0]}`
      : `minutes ${listText(minuteValues)}`
    : '';
  const hourText = hourValues !== 'any'
    ? hourValues.length === 1
      ? `hour ${hourValues[0]}`
      : `hours ${listText(hourValues)}`
    : '';

  let summary: string;
  if (minuteAny && hourAny) {
    summary = 'Every minute';
  } else if (hourAny) {
    summary = `At ${minuteText} of every hour`;
  } else if (minuteAny) {
    summary = `Every minute of ${hourText}`;
  } else if (minuteValues !== 'any' && hourValues !== 'any' && minuteValues.length === 1 && hourValues.length === 1) {
    summary = `At ${String(hourValues[0]).padStart(2, '0')}:${String(minuteValues[0]).padStart(2, '0')}`;
  } else {
    summary = `At ${minuteText} during ${hourText}`;
  }

  if (dom.raw !== '*' || dow.raw !== '*') {
    const clauses: string[] = [];
    if (dom.raw !== '*') clauses.push(`on ${dom.explanation}`);
    if (dow.raw !== '*') clauses.push(dow.explanation.startsWith('on ') ? dow.explanation : `on ${dow.explanation}`);
    summary += ' ' + clauses.join(dom.raw !== '*' && dow.raw !== '*' ? ' or ' : ' ');
    if (dom.raw !== '*' && dow.raw !== '*') summary += ' (either day match fires)';
  }
  if (month.raw !== '*') summary += ' ' + month.explanation;

  return { fields, summary };
}

export interface CronNextRun {
  iso: string;
  minute: number;
  hour: number;
}

// Compute the next fire times by brute-force minute scan — simple and exact
// for the standard 5-field grammar. Cap the scan at one year of minutes.
export function nextRuns(expression: string, count: number, from: Date = new Date()): Date[] {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error('A standard cron expression has exactly 5 fields');
  const minutes = expandField(parts[0], 'minute');
  const hours = expandField(parts[1], 'hour');
  const doms = expandField(parts[2], 'day of month');
  const months = expandField(parts[3], 'month');
  const dows = expandField(parts[4], 'day of week');

  const domAny = parts[2] === '*';
  const dowAny = parts[4] === '*';

  const matches = (d: Date): boolean => {
    if (minutes !== 'any' && !minutes.includes(d.getUTCMinutes())) return false;
    if (hours !== 'any' && !hours.includes(d.getUTCHours())) return false;
    if (months !== 'any' && !months.includes(d.getUTCMonth() + 1)) return false;
    // Standard cron semantics: when BOTH dom and dow are restricted, either
    // match fires the schedule (OR, not AND).
    const domMatch = doms === 'any' || doms.includes(d.getUTCDate());
    const dowMatch = dows === 'any' || dows.includes(d.getUTCDay());
    if (!domAny && !dowAny) return domMatch || dowMatch;
    return domMatch && dowMatch;
  };

  const results: Date[] = [];
  const cursor = new Date(from.getTime());
  cursor.setUTCSeconds(0, 0);
  cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);
  const cap = 366 * 24 * 60;
  for (let i = 0; i < cap && results.length < count; i++) {
    if (matches(cursor)) results.push(new Date(cursor.getTime()));
    cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);
  }
  return results;
}

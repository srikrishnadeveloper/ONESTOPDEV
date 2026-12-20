import { describe, it, expect } from 'vitest';
import { describeCron, nextRuns } from '../cronCore';

describe('describeCron', () => {
  it('describes a fixed daily time', () => {
    const result = describeCron('30 9 * * *');
    expect(result.summary).toBe('At 09:30');
  });

  it('describes every-minute wildcard', () => {
    expect(describeCron('* * * * *').summary).toBe('Every minute');
  });

  it('describes minute-of-hour partial wildcards', () => {
    expect(describeCron('15 * * * *').summary).toBe('At minute 15 of every hour');
  });

  it('expands weekday names — mon/fri are aliases, not errors', () => {
    const result = describeCron('0 9 * * mon-fri');
    expect(result.summary).toContain('Monday');
    expect(result.summary).toContain('Friday');
  });

  it('treats 7 as Sunday in the day-of-week field', () => {
    const result = describeCron('0 0 * * 7');
    expect(result.summary).toContain('Sunday');
  });

  it('expands month names', () => {
    expect(describeCron('0 0 1 jan *').summary).toContain('January');
  });

  it('rejects wrong field counts honestly', () => {
    expect(() => describeCron('* * * *')).toThrow('5 fields');
    expect(() => describeCron('* * * * * *')).toThrow('5 fields');
  });

  it('rejects out-of-range values honestly', () => {
    expect(() => describeCron('99 * * * *')).toThrow('out of range');
    expect(() => describeCron('* 25 * * *')).toThrow('out of range');
  });

  it('rejects unknown names with a helpful message', () => {
    expect(() => describeCron('0 0 * * xyz')).toThrow('unknown name');
  });

  it('handles steps — */15 is four minute values', () => {
    const result = describeCron('*/15 * * * *');
    expect(result.fields[0].explanation).toContain('0');
  });

  it('handles comma lists', () => {
    const result = describeCron('0 8,12,18 * * *');
    expect(result.fields[1].explanation).toContain('8');
  });

  it('uses OR language when both day fields are restricted — matching standard fire semantics', () => {
    const result = describeCron('0 12 13 * fri');
    expect(result.summary).toContain(' or ');
    expect(result.summary).not.toContain(' and ');
  });

  it('does not render comma-separated hours as one invalid clock time', () => {
    const result = describeCron('0 8,12,18 * * *');
    expect(result.summary).not.toContain('8,12,18:00');
    expect(result.summary).toContain('hours 8, 12, 18');
  });

  it('does not render stepped hours as one invalid clock time', () => {
    const result = describeCron('30 */2 * * *');
    expect(result.summary).not.toContain('*/2:30');
    expect(result.summary).toContain('minute 30');
  });
});

describe('nextRuns', () => {
  const base = new Date(Date.UTC(2026, 0, 15, 10, 30, 0)); // a Thursday

  it('computes the next daily fire time in UTC', () => {
    const runs = nextRuns('0 12 * * *', 1, base);
    expect(runs[0].toISOString()).toBe('2026-01-15T12:00:00.000Z');
  });

  it('skips to the next day when the time has passed', () => {
    const runs = nextRuns('0 9 * * *', 1, base);
    expect(runs[0].toISOString()).toBe('2026-01-16T09:00:00.000Z');
  });

  it('honors weekday restrictions — monday-only from a thursday lands on monday', () => {
    const runs = nextRuns('0 12 * * mon', 1, base);
    expect(runs[0].getUTCDay()).toBe(1);
  });

  it('applies OR semantics when both dom and dow are restricted — standard cron behavior', () => {
    // 13th OR friday: from thursday jan 15 2026, the next friday is jan 16
    const runs = nextRuns('0 12 13 * fri', 1, base);
    expect(runs[0].toISOString()).toBe('2026-01-16T12:00:00.000Z');
  });

  it('produces multiple increasing runs', () => {
    const runs = nextRuns('*/30 * * * *', 3, base);
    expect(runs.length).toBe(3);
    expect(runs[1].getTime()).toBeGreaterThan(runs[0].getTime());
    expect(runs[2].getTime() - runs[1].getTime()).toBe(30 * 60 * 1000);
  });

  it('never returns a run in the past', () => {
    const runs = nextRuns('* * * * *', 1, base);
    expect(runs[0].getTime()).toBeGreaterThan(base.getTime());
  });
});

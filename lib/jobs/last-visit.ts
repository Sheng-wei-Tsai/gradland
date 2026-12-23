/**
 * "What's new" on /jobs. The last visit is kept in this browser only: no
 * account, database or tracking involved.
 *
 * `previous` is the baseline a returning visitor compares against. It only
 * moves forward when SESSION_GAP has passed, so a reload or a trip to a job ad
 * and back does not reset "since your last visit" to a minute ago.
 */

import { SINCE_MAX_DAYS } from './query';

const KEY = 'jobs-last-visit-v1';
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const SESSION_GAP = 30 * 60_000;

export interface VisitRecord {
  previous: number | null;
  latest: number;
}

export interface NewSince {
  /** ISO time to count from. */
  since: string;
  /** `visit`: since the last visit. `day`: first visit here, so the past 24 hours. */
  kind: 'visit' | 'day';
}

function read(): VisitRecord | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<VisitRecord> | null;
    if (!value || !Number.isFinite(value.latest)) return null;
    return { latest: value.latest!, previous: Number.isFinite(value.previous) ? value.previous! : null };
  } catch { return null; }
}

function baseline(record: VisitRecord | null, now: number): number | null {
  if (!record) return null;
  return now - record.latest > SESSION_GAP ? record.latest : record.previous;
}

export function readNewSince(now = Date.now()): NewSince {
  const last = baseline(read(), now);
  if (last !== null && last < now && now - last < SINCE_MAX_DAYS * DAY) {
    return { since: new Date(last).toISOString(), kind: 'visit' };
  }
  // On the hour, so first-time visitors share one cached response. 23 hours
  // plus the part-hour stays inside "the past 24 hours".
  return { since: new Date(Math.floor(now / HOUR) * HOUR - 23 * HOUR).toISOString(), kind: 'day' };
}

/** Call once the visitor has actually been shown jobs. */
export function recordJobsVisit(now = Date.now()): void {
  const record: VisitRecord = { previous: baseline(read(), now), latest: now };
  try { localStorage.setItem(KEY, JSON.stringify(record)); } catch { /* storage unavailable */ }
}

/** "12 added since your last visit on 16 Dec" */
export function newSinceLabel(count: number, { since, kind }: NewSince, now = new Date()): string {
  const amount = count > 0 ? `${count.toLocaleString('en-AU')} added` : 'No jobs added';
  if (kind === 'day') return `${amount} in the past 24 hours`;
  const date = new Date(since);
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(date)) / DAY);
  const when = days <= 0 ? 'earlier today'
    : days === 1 ? 'yesterday'
    : `on ${date.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}`;
  return `${amount} since your last visit ${when}`;
}

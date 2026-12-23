import { describe, expect, it, vi } from 'vitest';
import { newSinceLabel, readNewSince, recordJobsVisit } from '@/lib/jobs/last-visit';

const at = (iso: string) => Date.parse(iso);
const MIN = 60_000;
const DAY = 86_400_000;

describe('last visit to /jobs', () => {
  it('counts the past 24 hours on a first visit, from a shared on-the-hour time', () => {
    const now = at('2026-12-23T10:42:00Z');
    expect(readNewSince(now)).toEqual({ kind: 'day', since: '2026-12-22T11:00:00.000Z' });
    expect(now - at(readNewSince(now).since)).toBeLessThanOrEqual(DAY);
  });

  it('compares with the last visit when someone returns', () => {
    const monday = at('2026-12-14T09:00:00Z');
    recordJobsVisit(monday);
    expect(readNewSince(monday + 7 * DAY)).toEqual({ kind: 'visit', since: new Date(monday).toISOString() });
  });

  it('keeps the same comparison through reloads in one sitting', () => {
    const monday = at('2026-12-14T09:00:00Z');
    const back = monday + 7 * DAY;
    recordJobsVisit(monday);
    recordJobsVisit(back);
    recordJobsVisit(back + 20 * MIN);
    expect(readNewSince(back + 45 * MIN).since).toBe(new Date(monday).toISOString());
    expect(readNewSince(back + 60 * MIN).since).toBe(new Date(back + 20 * MIN).toISOString());
  });

  it('falls back to 24 hours for old, future, damaged or blocked storage', () => {
    const now = at('2026-12-23T10:42:00Z');
    recordJobsVisit(now - 91 * DAY);
    expect(readNewSince(now).kind).toBe('day');
    localStorage.setItem('jobs-last-visit-v1', JSON.stringify({ previous: null, latest: now + DAY }));
    expect(readNewSince(now).kind).toBe('day');
    localStorage.setItem('jobs-last-visit-v1', '{oops');
    expect(readNewSince(now).kind).toBe('day');
    vi.stubGlobal('localStorage', { getItem() { throw new Error(); }, setItem() { throw new Error(); } });
    expect(() => recordJobsVisit(now)).not.toThrow();
    expect(readNewSince(now).kind).toBe('day');
    vi.unstubAllGlobals();
  });

  it('says plainly what was counted', () => {
    const now = new Date(2026, 11, 23, 15);
    const visit = (d: Date) => ({ kind: 'visit' as const, since: d.toISOString() });
    expect(newSinceLabel(1200, visit(new Date(2026, 11, 16, 9)), now)).toBe('1,200 added since your last visit on 16 Dec');
    expect(newSinceLabel(3, visit(new Date(2026, 11, 22, 23)), now)).toBe('3 added since your last visit yesterday');
    expect(newSinceLabel(0, visit(new Date(2026, 11, 23, 8)), now)).toBe('No jobs added since your last visit earlier today');
    expect(newSinceLabel(8, { kind: 'day', since: now.toISOString() }, now)).toBe('8 added in the past 24 hours');
  });
});

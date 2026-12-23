import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { GROUPS, WEEK_MS, brisbaneDate, buildRadar, changeText, radarLink, radarMarkdown, type RadarRow, type Snapshot } from '../../scripts/lib/job-radar';
import { DEFAULT_FILTERS, buildJobsParams, filtersFromSearchParams } from '@/app/jobs/jobs-ui';
import { parseJobsQuery } from '@/lib/jobs/query';

const END = new Date('2026-12-27T21:00:00Z');   // Monday 07:00 in Brisbane
const LONG_AGO = new Date('2026-11-01T00:00:00Z');
const daysAgo = (d: number) => new Date(END.getTime() - d * 86_400_000).toISOString();
const row = (over: Partial<RadarRow> = {}): RadarRow => ({
  title: 'Data Engineer', company: 'Acme', state: 'NSW', is_remote: false, seniority: 'mid', work_rights: 'unspecified', first_seen_at: daysAgo(1), ...over,
});
const many = (count: number, over: Partial<RadarRow> = {}) => Array.from({ length: count }, () => row(over));
const lastIssue = (counts: Record<string, number>): Snapshot => ({ end: new Date(END.getTime() - WEEK_MS).toISOString(), counts });

describe('counting', () => {
  it('splits the two weeks at exactly 7 days and ignores anything older', () => {
    const rows = [...many(3), row({ first_seen_at: daysAgo(7) }), row({ first_seen_at: daysAgo(13.9) }), row({ first_seen_at: daysAgo(14) })];
    const radar = buildRadar(rows, END, { collectingSince: LONG_AGO });
    expect(radar.counts.total).toBe(3);
    expect(radar.previous!.total).toBe(2);
  });

  it('groups by role, city, level and stated sponsorship', () => {
    const { counts } = buildRadar([
      row({ title: 'Graduate Cyber Analyst', company: 'Security Co', seniority: 'graduate', state: 'QLD' }),
      row({ title: 'Senior Cloud Engineer', state: null, is_remote: true, work_rights: 'sponsorship' }),
      row({ work_rights: 'work_rights' }),
    ], END, { collectingSince: LONG_AGO });
    expect(counts).toMatchObject({ total: 3, 'role-cyber-security': 1, 'role-cloud': 1, 'role-data': 1, 'city-qld': 1, 'city-nsw': 1, 'city-remote': 1, entry: 1, sponsor: 1 });
  });

  it('refuses to report on less than a week of data', () => {
    expect(() => buildRadar(many(5), END, { collectingSince: new Date(daysAgo(6)) })).toThrow(/7 days/);
  });
});

describe('week on week', () => {
  const text = (now: number, before: number) =>
    changeText(buildRadar(many(now), END, { collectingSince: LONG_AGO, snapshots: [lastIssue({ total: before })] }), 'total');

  it('compares with the counts published last week', () => {
    expect(text(30, 20)).toBe(', 20 the week before (up 50%)');
    expect(text(20, 40)).toBe(', 40 the week before (down 50%)');
    expect(text(25, 25)).toBe(', 25 the week before (no change)');
  });

  it('shows no percentage under 20 ads in either week', () => {
    expect(text(19, 40)).toBe(', 40 the week before');
    expect(text(40, 19)).toBe(', 19 the week before');
    expect(text(5, 0)).toBe(', 0 the week before');
  });

  it('never turns leftover rows into a trend, because closed ads are deleted', () => {
    const radar = buildRadar([...many(60), ...many(30, { first_seen_at: daysAgo(9) })], END, { collectingSince: LONG_AGO });
    expect(radar.baseline).toBe('remaining');
    expect(radarMarkdown(radar)).toContain('30 still stored from the week before');
    expect(radarMarkdown(radar)).not.toMatch(/\d%/);
  });

  it('makes no comparison before two full weeks of data, or with an issue from another week', () => {
    const old: Snapshot = { end: daysAgo(14), counts: { total: 90 } };
    const radar = buildRadar(many(60), END, { collectingSince: new Date(daysAgo(10)), snapshots: [old] });
    expect(radar.baseline).toBe('none');
    expect(changeText(radar, 'total')).toBe('');
    expect(radarMarkdown(radar)).toContain('no comparison');
  });
});

describe('the article', () => {
  const radar = buildRadar(many(25), END, { collectingSince: LONG_AGO, snapshots: [lastIssue({ total: 20 })] });
  const { data, content } = matter(radarMarkdown(radar));

  it('has valid front matter, dated in Brisbane, that the next issue can read', () => {
    expect(data).toMatchObject({ date: '2026-12-28', pillar: 'job-market', cross_link: '/jobs', auto_generated: true });
    expect(brisbaneDate(END)).toBe('2026-12-28');
    const next = buildRadar(many(50, { first_seen_at: new Date(END.getTime() + WEEK_MS - 1000).toISOString() }), new Date(END.getTime() + WEEK_MS), { collectingSince: LONG_AGO, snapshots: [data.radar as Snapshot] });
    expect(changeText(next, 'total')).toBe(', 25 the week before (up 100%)');
  });

  it('states the scope and limits every week', () => {
    expect(content).toContain('not every IT job in Australia');
    expect(content).toContain('doesn’t mention sponsorship is not a no');
    expect(content).toContain('the number there will differ');
  });

  it('is safe to compile as MDX', () => expect(content).not.toMatch(/[<{}]/));

  it('gives every group a /jobs link that opens the same filters', () => {
    for (const g of GROUPS) {
      const href = radarLink(g.params);
      expect(content).toContain(`(${href})`);
      const filters = filtersFromSearchParams({ ...DEFAULT_FILTERS, location: 'WA', q: 'java' }, new URL(href, 'https://x.test').searchParams);
      const query = parseJobsQuery(buildJobsParams(filters, 1));
      expect(query).toMatchObject({
        q: g.params.q?.split(' ') ?? [], location: g.params.location ?? 'all', level: g.params.entry ? 'entry' : 'any',
        rights: g.params.rights ?? 'any', postedDays: 7,
      });
    }
  });
});

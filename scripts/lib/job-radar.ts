/**
 * Weekly job radar: pure calculations and the Markdown they produce.
 * Every number comes from this code. No model writes or edits the report.
 *
 * "New" means Gradland first saw the ad in the window (scraped_jobs.first_seen_at).
 *
 * Comparing two weeks is only fair when both were counted the same way. Closed
 * and expired ads are deleted from scraped_jobs, so last week's rows are always
 * an undercount by now, and measuring growth against them would show a rise
 * almost every week. Each issue therefore stores its own counts in its front
 * matter, and the next issue compares with those. Without them it shows
 * the remaining rows as a plain number, with no percentage.
 */

import { ENTRY_LEVEL } from '../../lib/jobs/classify';

export const WEEK_MS = 7 * 86_400_000;
/** Below this many ads, in either week, a group shows counts only. */
export const MIN_SAMPLE = 20;
const SNAPSHOT_TOLERANCE_MS = 12 * 3_600_000;

export interface RadarRow {
  title:         string;
  company:       string;
  state:         string | null;
  is_remote:     boolean;
  seniority:     string | null;
  work_rights:   string;
  first_seen_at: string;
}

interface GroupDef {
  key:     string;
  label:   string;
  section: 'role' | 'city' | 'access';
  /** /jobs filters that show the same group. */
  params:  Record<string, string>;
  match:   (r: RadarRow) => boolean;
}

/** Same rule as /api/jobs: every word must appear in the title or the company name. */
function matchesQuery(q: string) {
  const words = q.toLowerCase().split(' ');
  return (r: RadarRow) => words.every(w => r.title.toLowerCase().includes(w) || r.company.toLowerCase().includes(w));
}

const role = (label: string, q: string): GroupDef =>
  ({ key: `role-${q.replace(/ /g, '-')}`, label, section: 'role', params: { q }, match: matchesQuery(q) });
const city = (label: string, state: string): GroupDef =>
  ({ key: `city-${state.toLowerCase()}`, label, section: 'city', params: { location: state }, match: r => r.state === state });

export const GROUPS: GroupDef[] = [
  role('Software engineer', 'software engineer'),
  role('Developer', 'developer'),
  role('Data', 'data'),
  role('Cloud', 'cloud'),
  role('DevOps', 'devops'),
  role('Cyber security', 'cyber security'),
  role('Business analyst', 'business analyst'),
  role('Support', 'support'),
  city('NSW (Sydney)', 'NSW'),
  city('VIC (Melbourne)', 'VIC'),
  city('QLD (Brisbane)', 'QLD'),
  city('WA (Perth)', 'WA'),
  city('SA (Adelaide)', 'SA'),
  city('ACT (Canberra)', 'ACT'),
  { key: 'city-remote', label: 'Remote', section: 'city', params: { location: 'remote' }, match: r => r.is_remote },
  { key: 'entry', label: 'Internship, graduate and junior', section: 'access', params: { entry: '1' },
    match: r => (ENTRY_LEVEL as string[]).includes(r.seniority ?? '') },
  { key: 'sponsor', label: 'Ad states visa sponsorship', section: 'access', params: { rights: 'sponsor' },
    match: r => r.work_rights === 'sponsorship' },
];

/** /jobs link for a group, limited to ads posted in the past week. */
export function radarLink(params: Record<string, string>): string {
  return `/jobs?${new URLSearchParams({ ...params, posted: '7' })}`;
}

export type Counts = Record<string, number>;

export function countGroups(rows: RadarRow[]): Counts {
  return Object.fromEntries([['total', rows.length], ...GROUPS.map(g => [g.key, rows.filter(g.match).length])]);
}

/** What an issue leaves in its front matter for the next one. */
export interface Snapshot { end: string; counts: Counts }

export interface Radar {
  start:   Date;
  end:     Date;
  counts:  Counts;
  /** `published`: like-for-like counts from last week's issue. `remaining`: rows still stored. `none`: no full week of data. */
  baseline: 'published' | 'remaining' | 'none';
  previous: Counts | null;
}

export function buildRadar(rows: RadarRow[], end: Date, opts: { collectingSince: Date; snapshots?: Snapshot[] }): Radar {
  const t = end.getTime();
  const between = (from: number, to: number) => rows.filter(r => {
    const seen = Date.parse(r.first_seen_at);
    return seen > from && seen <= to;
  });
  if (opts.collectingSince.getTime() > t - WEEK_MS) {
    throw new Error('Less than 7 days of job data is stored, so a weekly count would be incomplete.');
  }
  const radar = { start: new Date(t - WEEK_MS), end, counts: countGroups(between(t - WEEK_MS, t)) };

  const snapshot = opts.snapshots?.find(s => Math.abs(t - WEEK_MS - Date.parse(s.end)) <= SNAPSHOT_TOLERANCE_MS);
  if (snapshot) return { ...radar, baseline: 'published', previous: snapshot.counts };
  if (opts.collectingSince.getTime() > t - 2 * WEEK_MS) return { ...radar, baseline: 'none', previous: null };
  return { ...radar, baseline: 'remaining', previous: countGroups(between(t - 2 * WEEK_MS, t - WEEK_MS)) };
}

const n = (v: number) => v.toLocaleString('en-AU');

/** ", 42 the week before (up 14%)". Percentages need a like-for-like baseline and MIN_SAMPLE ads in both weeks. */
export function changeText(radar: Radar, key: string): string {
  const now = radar.counts[key];
  const before = radar.previous?.[key];
  if (before === undefined) return '';
  if (radar.baseline === 'remaining') return `, ${n(before)} still stored from the week before`;
  if (now < MIN_SAMPLE || before < MIN_SAMPLE) return `, ${n(before)} the week before`;
  const pct = Math.round(((now - before) / before) * 100);
  return `, ${n(before)} the week before (${pct === 0 ? 'no change' : `${pct > 0 ? 'up' : 'down'} ${Math.abs(pct)}%`})`;
}

const TZ = 'Australia/Brisbane';
/** YYYY-MM-DD in Brisbane. */
export const brisbaneDate = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ });
const longDay = (d: Date) => d.toLocaleDateString('en-AU', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' });

const BASELINE_NOTE: Record<Radar['baseline'], string> = {
  published: 'The week-before figures are the ones we published last week, counted the same way.',
  remaining: 'We can’t say whether numbers rose or fell this week. The older figures leave out ads that have since closed, so they are too low to compare.',
  none: 'There is no comparison with the week before, because we don’t have a full earlier week of data.',
};

export function radarMarkdown(radar: Radar): string {
  const line = (g: GroupDef) => `- [${g.label}](${radarLink(g.params)}): ${n(radar.counts[g.key])}${changeText(radar, g.key)}`;
  const section = (s: GroupDef['section']) => GROUPS.filter(g => g.section === s).map(line).join('\n');
  const { total, entry, sponsor } = radar.counts;
  const adverb = (v: number, noun: string) => `${n(v)} ${noun}${v === 1 ? '' : 's'}`;
  const snapshot = JSON.stringify({ end: radar.end.toISOString(), counts: radar.counts } satisfies Snapshot);

  return `---
title: "Australian IT Job Radar: week to ${longDay(radar.end)}"
date: "${brisbaneDate(radar.end)}"
excerpt: "${adverb(total, 'new IT job ad')} on Gradland this week: ${n(entry)} entry-level, ${n(sponsor)} stating visa sponsorship. Counts by role and city, with links to the jobs."
tags: ["Career Edge", "Job Market", "Job Radar"]
coverEmoji: "📊"
pillar: "job-market"
cross_link: "/jobs"
auto_generated: true
radar: ${snapshot}
---

Gradland added **${adverb(total, 'IT job ad')}** between ${longDay(radar.start)} and ${longDay(radar.end)}${changeText(radar, 'total')}.

${BASELINE_NOTE[radar.baseline]}

## Entry-level jobs and sponsorship

${section('access')}

An ad that doesn’t mention sponsorship is not a no. Many ads leave it out, and for some sources we only receive the first part of the ad. Ask the employer before you rule a job in or out.

## By role

${section('role')}

A job can count in more than one role, and some jobs fit none of them, so these don’t add up to the total.

## By city

${section('city')}

Cities are grouped by state. Ads that don’t name a state are only in the total.

## How we count

- These are the ads Gradland collects from employer career sites, ACS TechCareers and job aggregators. They are not every IT job in Australia.
- “New” means we first saw the ad this week. The employer may have posted it earlier, and adding a source can raise the count.
- Links open today’s list of ads posted in the past 7 days, so the number there will differ from the count here.
- Level, city and sponsorship labels are read from the ad by software and can be wrong. Check the original ad before you apply.
- Groups with fewer than ${MIN_SAMPLE} ads in either week show counts only, because a percentage would mislead.
`;
}

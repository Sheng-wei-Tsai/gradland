/**
 * Workable direct API scraper.
 *
 * Public, no-auth widget endpoint:
 *   GET https://apply.workable.com/api/v1/widget/accounts/{slug}?details=true   (details → full ad text)
 *
 * Returns { name, description, jobs[] } where each job has top-level
 * country/city/state (not a nested location object).
 *
 * Boards: ./au-boards.ts + data/au-workable-slugs.json.
 */

import { australianLocation, fetchBoardJSON, HttpError, isITJob, noteSource, prettySlug, sleep, type RawSourceJob } from './types';
import { loadBoards, type Board } from './au-boards';

interface WorkableJob {
  id?:               string;
  shortcode?:        string;
  title:             string;
  url?:              string;
  shortlink?:        string;
  application_url?:  string;
  published_on?:     string;
  created_at?:       string;
  employment_type?:  string;
  telecommuting?:    boolean;
  country?:          string;
  city?:             string;
  state?:            string;
  description?:      string;
  locations?:        Array<{ country?: string; city?: string; region?: string | null }>;
}

interface WorkableResponse { name?: string; description?: string | null; jobs?: WorkableJob[]; }

const SLUG_DELAY = 2500; // 62 boards in a row at this pace drew no 429 (2026-12-24)
/** Stop after this many boards in a row stay rate-limited: the limit is per IP, not per board. */
const MAX_BLOCKED = 3;

function jobLocations(j: WorkableJob): string[] {
  return [
    [j.city, j.state, j.country].filter(Boolean).join(', '),
    ...(j.locations ?? []).map(l => [l.city, l.region, l.country].filter(Boolean).join(', ')),
  ];
}

export async function fetchWorkableBoard(s: Board): Promise<RawSourceJob[]> {
  const data = await fetchBoardJSON<WorkableResponse>(
    `https://apply.workable.com/api/v1/widget/accounts/${s.slug}?details=true`,
  );
  const jobs = data.jobs ?? [];
  const out: RawSourceJob[] = [];
  for (const j of jobs) {
    if (!isITJob(j.title)) continue;
    const remote = j.telecommuting === true;
    const location = australianLocation(jobLocations(j), remote);
    if (!location) continue;
    const externalId = j.shortcode ?? j.id ?? j.url ?? j.title;
    const url = j.shortlink ?? j.application_url ?? j.url
                ?? `https://apply.workable.com/${s.slug}/j/${j.shortcode ?? ''}`;
    out.push({
      source:     'workable',
      externalId,
      title:      j.title,
      company:    s.company ?? prettySlug(s.slug),
      location,
      url,
      description: j.description ?? '',
      created:    j.published_on ?? j.created_at ?? null,
      remote,
      employmentType: j.employment_type ?? null,
    });
  }
  return out;
}

export async function scrapeWorkable(): Promise<RawSourceJob[]> {
  const slugs = loadBoards('workable');
  if (!slugs.length) {
    console.warn('  Workable: no slugs loaded');
    return [];
  }
  const all: RawSourceJob[] = [];
  let blocked = 0;
  for (const [i, s] of slugs.entries()) {
    try {
      const jobs = await fetchWorkableBoard(s);
      blocked = 0;
      if (jobs.length) console.log(`  Workable ${s.slug}: ${jobs.length}`);
      all.push(...jobs);
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 0;
      if (status !== 404) noteSource('workable', `${s.slug}: ${(e as Error).message.replace(/ https?:.*/, '')}`);
      if (status === 429 && ++blocked >= MAX_BLOCKED) {
        noteSource('workable', `rate-limited — skipped the remaining ${slugs.length - i - 1} boards`);
        break;
      }
    }
    await sleep(SLUG_DELAY);
  }
  return all;
}

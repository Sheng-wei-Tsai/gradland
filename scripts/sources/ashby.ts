/**
 * Direct Ashby posting-api scraper — replaces the paid Apify Ashby actor.
 *
 * Public, no-auth endpoint:
 *   GET https://api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true
 *
 * Boards: ./au-boards.ts + data/au-ashby-slugs.json.
 */

import { australianLocation, fetchBoardJSON, HttpError, isITJob, noteSource, prettySlug, sleep, type RawSourceJob } from './types';
import { loadBoards, type Board } from './au-boards';

interface AshbyJob {
  id:                 string;
  title:              string;
  location?:          string;
  locationName?:      string;
  employmentType?:    string;
  jobUrl?:            string;
  publishedAt?:       string;
  compensation?:      { compensationTierSummary?: string };
  isRemote?:          boolean | null;
  isListed?:          boolean;
  descriptionHtml?:   string;
  descriptionPlain?:  string;
  address?:           { postalAddress?: { addressLocality?: string; addressRegion?: string; addressCountry?: string } };
  secondaryLocations?: Array<{ location?: string; locationName?: string }>;
}

interface AshbyResponse { jobs?: AshbyJob[]; }

const SLUG_DELAY = 800;

function locationsFor(j: AshbyJob): string[] {
  const main = j.location ?? j.locationName ?? '';
  const others = (j.secondaryLocations ?? [])
    .map(s => s.location ?? s.locationName ?? '')
    .filter(Boolean);
  const a = j.address?.postalAddress;
  const address = [a?.addressLocality, a?.addressRegion, a?.addressCountry].filter(Boolean).join(', ');
  return [main, ...others, address].filter(Boolean);
}

export async function fetchAshbyBoard(s: Board): Promise<RawSourceJob[]> {
  try {
    const data = await fetchBoardJSON<AshbyResponse>(
      `https://api.ashbyhq.com/posting-api/job-board/${s.slug}?includeCompensation=true`,
    );
    const jobs = data.jobs ?? [];
    const out: RawSourceJob[] = [];
    for (const j of jobs) {
      if (!isITJob(j.title)) continue;
      if (j.isListed === false) continue;
      const location = australianLocation(locationsFor(j), j.isRemote === true);
      if (!location) continue;
      out.push({
        source:     'ashby',
        externalId: j.id,
        title:      j.title,
        company:    s.company ?? prettySlug(s.slug),
        location,
        url:        j.jobUrl ?? `https://jobs.ashbyhq.com/${s.slug}/${j.id}`,
        description: j.descriptionHtml ?? j.descriptionPlain ?? '',
        created:    j.publishedAt ?? null,
        remote:     j.isRemote === true,
        employmentType: j.employmentType?.replace(/([a-z])([A-Z])/g, '$1 $2') ?? null,
        salary:     j.compensation?.compensationTierSummary ?? null,
      });
    }
    return out;
  } catch (e) {
    if (!(e instanceof HttpError && e.status === 404)) noteSource('ashby', `${s.slug}: ${(e as Error).message}`);
    return [];
  }
}

export async function scrapeAshby(): Promise<RawSourceJob[]> {
  const slugs = loadBoards('ashby');
  if (!slugs.length) {
    console.warn('  Ashby: no slugs loaded');
    return [];
  }
  const all: RawSourceJob[] = [];
  for (const s of slugs) {
    const jobs = await fetchAshbyBoard(s);
    if (jobs.length) console.log(`  Ashby ${s.slug}: ${jobs.length}`);
    all.push(...jobs);
    await sleep(SLUG_DELAY);
  }
  return all;
}

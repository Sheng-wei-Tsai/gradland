/**
 * Greenhouse public job board API — no auth, built for employer career sites.
 *   GET https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true
 *
 * Employer tokens: ./au-boards.ts + data/au-greenhouse-slugs.json. Many of these
 * companies hire globally, so only Australian or remote-in-AU roles are kept.
 */

import { fetchBoardJSON, HttpError, isAULocation, isITJob, noteSource, prettySlug, sleep, type RawSourceJob } from './types';
import { isValidSlug, loadBoards } from './au-boards';
import { decodeEntities, isRemoteText, remoteOpenToAustralia } from '../../lib/jobs/classify';

export { isValidSlug };

interface GreenhouseJob {
  id: number;
  title: string;
  company_name?: string;
  location?: { name?: string };
  absolute_url: string;
  updated_at?: string;
  first_published?: string;
  content?: string;
}

export async function fetchGreenhouseBoard(slug: string, company: string | null = null): Promise<RawSourceJob[]> {
  if (!isValidSlug(slug)) return [];
  let data: { jobs?: GreenhouseJob[] };
  try {
    data = await fetchBoardJSON(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs?content=true`);
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) return [];
    throw e;
  }
  const out: RawSourceJob[] = [];
  for (const j of data.jobs ?? []) {
    const loc = j.location?.name ?? '';
    if (!isITJob(j.title)) continue;
    const remote = isRemoteText(loc);
    if (!isAULocation(loc) && !(remote && remoteOpenToAustralia(loc))) continue;
    out.push({
      source:      'greenhouse',
      externalId:  `${slug}:${j.id}`,
      title:       j.title,
      company:     company || j.company_name || prettySlug(slug),
      location:    loc || 'Australia',
      url:         j.absolute_url,
      description: j.content ? decodeEntities(j.content) : '',
      // first_published is the real posting date; updated_at changes on every edit.
      created:     j.first_published ?? j.updated_at ?? null,
      remote,
    });
  }
  return out;
}

export async function scrapeGreenhouse(): Promise<RawSourceJob[]> {
  const all: RawSourceJob[] = [];
  for (const { slug, company } of loadBoards('greenhouse')) {
    try {
      const jobs = await fetchGreenhouseBoard(slug, company);
      if (jobs.length) console.log(`  Greenhouse ${slug}: ${jobs.length}`);
      all.push(...jobs);
    } catch (e) {
      noteSource('greenhouse', `${slug}: ${(e as Error).message}`);
    }
    await sleep(300);
  }
  return all;
}

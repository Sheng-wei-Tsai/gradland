/**
 * Smartrecruiters posting-api scraper — free, no-auth.
 *
 *   GET https://api.smartrecruiters.com/v1/companies/{slug}/postings?country=au&limit=100
 *
 * The list response has no ad text, so each matching role needs one more call:
 *   GET https://api.smartrecruiters.com/v1/companies/{slug}/postings/{id}
 *
 * Boards: ./au-boards.ts + data/au-smartrecruiters-slugs.json
 */

import { fetchBoardJSON, HttpError, isAULocation, isITJob, noteSource, prettySlug, sleep, type RawSourceJob } from './types';
import { loadBoards, type Board } from './au-boards';

interface SrPosting {
  id:               string;
  uuid?:            string;
  name:             string;
  refNumber?:       string;
  releasedDate?:    string;
  location?:        { city?: string; region?: string; country?: string; remote?: boolean };
  typeOfEmployment?: { label?: string };
  applyUrl?:        string;
  jobAd?:           { sections?: Record<string, { text?: string }> };
}

interface SrResponse { content?: SrPosting[]; totalFound?: number; }

const SLUG_DELAY   = 1000;
const DETAIL_DELAY = 250;

function locationOf(p: SrPosting): string {
  const loc = p.location;
  if (!loc) return 'Australia';
  const parts = [loc.city, loc.region, loc.country].filter(Boolean);
  return parts.join(', ') || 'Australia';
}

/** Ad sections in reading order; work-rights wording is usually in the last one. */
const SECTIONS = ['companyDescription', 'jobDescription', 'qualifications', 'additionalInformation'];

async function fetchDescription(slug: string, id: string): Promise<string> {
  try {
    const d = await fetchBoardJSON<SrPosting>(`https://api.smartrecruiters.com/v1/companies/${slug}/postings/${encodeURIComponent(id)}`);
    const sections = d.jobAd?.sections ?? {};
    return SECTIONS.map(k => sections[k]?.text).filter(Boolean).join('<br><br>');
  } catch (e) {
    noteSource('smartrec', `${slug}/${id} ad text: ${(e as Error).message}`);
    return '';
  }
}

export async function fetchSmartRecruitersBoard(s: Board): Promise<RawSourceJob[]> {
  try {
    const data = await fetchBoardJSON<SrResponse>(
      `https://api.smartrecruiters.com/v1/companies/${s.slug}/postings?country=au&limit=100`,
    );
    const postings = data.content ?? [];
    const out: RawSourceJob[] = [];
    for (const p of postings) {
      if (!isITJob(p.name)) continue;
      const loc = locationOf(p);
      if (!isAULocation(loc)) continue;
      out.push({
        source:     'smartrec',
        externalId: p.id,
        title:      p.name,
        company:    s.company ?? prettySlug(s.slug),
        location:   loc,
        url:        p.applyUrl ?? `https://jobs.smartrecruiters.com/${s.slug}/${p.id}`,
        description: await fetchDescription(s.slug, p.id),
        created:    p.releasedDate ?? null,
        remote:     p.location?.remote === true,
        employmentType: p.typeOfEmployment?.label ?? null,
      });
      await sleep(DETAIL_DELAY);
    }
    return out;
  } catch (e) {
    if (!(e instanceof HttpError && e.status === 404)) noteSource('smartrec', `${s.slug}: ${(e as Error).message}`);
    return [];
  }
}

export async function scrapeSmartrecruiters(): Promise<RawSourceJob[]> {
  const slugs = loadBoards('smartrecruiters');
  if (!slugs.length) {
    console.warn('  Smartrec: no slugs loaded');
    return [];
  }
  const all: RawSourceJob[] = [];
  for (const s of slugs) {
    const jobs = await fetchSmartRecruitersBoard(s);
    if (jobs.length) console.log(`  Smartrec ${s.slug}: ${jobs.length}`);
    all.push(...jobs);
    await sleep(SLUG_DELAY);
  }
  return all;
}

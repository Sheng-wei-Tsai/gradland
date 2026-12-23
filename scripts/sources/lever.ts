/**
 * Lever public postings API — no auth, built for employer job sites.
 *   GET https://api.lever.co/v0/postings/{site}?mode=json
 *
 * Employer sites: ./au-boards.ts + data/au-lever-slugs.json. Only Australian or
 * remote-in-AU roles are kept.
 */

import { fetchBoardJSON, HttpError, isAULocation, isITJob, noteSource, prettySlug, sleep, type RawSourceJob } from './types';
import { isValidSlug, loadBoards } from './au-boards';
import { isRemoteText, remoteOpenToAustralia, stripHtml } from '../../lib/jobs/classify';

export { isValidSlug };

interface LeverPosting {
  id: string;
  text?: string;
  categories?: { location?: string; allLocations?: string[]; commitment?: string; team?: string };
  workplaceType?: string;
  hostedUrl?: string;
  applyUrl?: string;
  createdAt?: number;
  descriptionPlain?: string;
  additionalPlain?: string;
  /** Titled bullet sections ("What you'll need") — not part of descriptionPlain. */
  lists?: Array<{ text?: string; content?: string }>;
  salaryRange?: { min?: number; max?: number; currency?: string; interval?: string };
}

/** Full ad text: intro + requirement lists + closing section (where work rights usually sit). */
function leverDescription(p: LeverPosting): string {
  const lists = (p.lists ?? []).map(l => `${l.text ?? ''}\n${stripHtml(l.content)}`);
  return [p.descriptionPlain, ...lists, p.additionalPlain].filter(Boolean).join('\n\n');
}

export async function fetchLeverBoard(slug: string, company: string | null = null): Promise<RawSourceJob[]> {
  if (!isValidSlug(slug)) return [];
  let data: LeverPosting[];
  try {
    data = await fetchBoardJSON(`https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`);
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) return [];
    throw e;
  }
  const out: RawSourceJob[] = [];
  for (const p of data) {
    const title = p.text ?? '';
    if (!title || !isITJob(title)) continue;
    const locs = [p.categories?.location, ...(p.categories?.allLocations ?? [])].filter(Boolean) as string[];
    const auLoc = locs.find(isAULocation);
    const remote = p.workplaceType === 'remote' || locs.some(l => isRemoteText(l));
    if (!auLoc && !(remote && locs.some(remoteOpenToAustralia))) continue;
    const audSalary = p.salaryRange && (!p.salaryRange.currency || p.salaryRange.currency === 'AUD')
      && (!p.salaryRange.interval || /year|annual/i.test(p.salaryRange.interval));
    out.push({
      source:         'lever',
      externalId:     `${slug}:${p.id}`,
      title,
      company:        company || prettySlug(slug),
      location:       auLoc ?? locs[0] ?? 'Remote',
      url:            p.hostedUrl ?? p.applyUrl ?? `https://jobs.lever.co/${slug}/${p.id}`,
      description:    leverDescription(p),
      salary_min:     audSalary ? p.salaryRange!.min ?? null : null,
      salary_max:     audSalary ? p.salaryRange!.max ?? null : null,
      created:        p.createdAt ?? null,
      remote,
      employmentType: p.categories?.commitment ?? null,
    });
  }
  return out;
}

export async function scrapeLever(): Promise<RawSourceJob[]> {
  const all: RawSourceJob[] = [];
  for (const { slug, company } of loadBoards('lever')) {
    try {
      const jobs = await fetchLeverBoard(slug, company);
      if (jobs.length) console.log(`  Lever ${slug}: ${jobs.length}`);
      all.push(...jobs);
    } catch (e) {
      noteSource('lever', `${slug}: ${(e as Error).message}`);
    }
    await sleep(1000); // robots.txt asks for Crawl-delay: 1
  }
  return all;
}

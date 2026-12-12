/**
 * Lever public postings API — no auth, built for employer job sites.
 *   GET https://api.lever.co/v0/postings/{site}?mode=json
 *
 * Employer sites live in data/au-lever-slugs.json. Only Australian or
 * remote-in-AU roles are kept.
 */

import { existsSync, readFileSync } from 'fs';
import { isAULocation, isITJob, prettySlug, sleep, type RawSourceJob } from './types';
import { isRemoteText, remoteOpenToAustralia } from '../../lib/jobs/classify';

const FALLBACK = ['atlassian', 'carsales', 'deputy', 'airtasker', 'linktree', 'rokt', 'tyro', 'montu'];

/** Board slugs are plain identifiers — reject anything that could change the request URL. */
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(slug);
}

function loadSlugs(): string[] {
  const p = 'data/au-lever-slugs.json';
  if (!existsSync(p)) return FALLBACK;
  try {
    const d = JSON.parse(readFileSync(p, 'utf8'));
    return Array.isArray(d) ? d.filter(isValidSlug) : FALLBACK;
  } catch { return FALLBACK; }
}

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
  salaryRange?: { min?: number; max?: number; currency?: string; interval?: string };
}

export async function fetchLeverBoard(slug: string): Promise<RawSourceJob[]> {
  if (!isValidSlug(slug)) return [];
  const res = await fetch(`https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`, { signal: AbortSignal.timeout(15000) });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json() as LeverPosting[];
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
      company:        prettySlug(slug),
      location:       auLoc ?? locs[0] ?? 'Remote',
      url:            p.hostedUrl ?? p.applyUrl ?? `https://jobs.lever.co/${slug}/${p.id}`,
      description:    [p.descriptionPlain, p.additionalPlain].filter(Boolean).join('\n\n'),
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
  for (const slug of loadSlugs()) {
    try {
      const jobs = await fetchLeverBoard(slug);
      if (jobs.length) console.log(`  Lever ${slug}: ${jobs.length}`);
      all.push(...jobs);
    } catch (e) {
      console.warn(`  Lever ${slug}: ${(e as Error).message}`);
    }
    await sleep(300);
  }
  return all;
}

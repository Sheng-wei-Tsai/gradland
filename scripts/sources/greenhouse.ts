/**
 * Greenhouse public job board API — no auth, built for employer career sites.
 *   GET https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true
 *
 * Employer tokens live in data/au-greenhouse-slugs.json. Many of these
 * companies hire globally, so only Australian or remote-in-AU roles are kept.
 */

import { existsSync, readFileSync } from 'fs';
import { isAULocation, isITJob, prettySlug, sleep, type RawSourceJob } from './types';
import { decodeEntities, isRemoteText, remoteOpenToAustralia } from '../../lib/jobs/classify';

const FALLBACK = ['canva', 'cultureamp', 'octopusdeploy', 'immutable', 'eucalyptus', 'safetyculture', 'buildkite', 'employmenthero'];

/** Board slugs are plain identifiers — reject anything that could change the request URL. */
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(slug);
}

function loadSlugs(): string[] {
  const p = 'data/au-greenhouse-slugs.json';
  if (!existsSync(p)) return FALLBACK;
  try {
    const d = JSON.parse(readFileSync(p, 'utf8'));
    return Array.isArray(d) ? d.filter(isValidSlug) : FALLBACK;
  } catch { return FALLBACK; }
}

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

export async function fetchGreenhouseBoard(slug: string): Promise<RawSourceJob[]> {
  if (!isValidSlug(slug)) return [];
  const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs?content=true`, {
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json() as { jobs?: GreenhouseJob[] };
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
      company:     j.company_name || prettySlug(slug),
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
  for (const slug of loadSlugs()) {
    try {
      const jobs = await fetchGreenhouseBoard(slug);
      if (jobs.length) console.log(`  Greenhouse ${slug}: ${jobs.length}`);
      all.push(...jobs);
    } catch (e) {
      console.warn(`  Greenhouse ${slug}: ${(e as Error).message}`);
    }
    await sleep(300);
  }
  return all;
}

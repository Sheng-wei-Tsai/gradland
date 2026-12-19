/**
 * Shared types + helpers for per-source scrapers in scripts/sources/.
 *
 * Each source returns `RawSourceJob[]`. The orchestrator (`scrape-au-jobs.ts`)
 * normalises them (IT filter, AU location, dates, salary, work rights) via
 * lib/jobs/classify.ts and merges duplicates across sources.
 */

import { isITTitle, isAustralianLocation } from '../../lib/jobs/classify';

export interface RawSourceJob {
  source:          string;
  externalId:      string;
  title:           string;
  company:         string;
  location:        string;
  url:             string;
  description?:    string;
  salary?:         string | null;
  salary_min?:     number | null;
  salary_max?:     number | null;
  /** Posting date from the source: ISO, epoch, or relative text ("Posted 3 Days Ago"). */
  created?:        string | number | null;
  remote?:         boolean;
  employmentType?: string | null;
  /** Original job board when the source is an aggregator (e.g. "SEEK" via JSearch). */
  publisher?:      string | null;
}

/** IT role title — the single shared rule (lib/jobs/classify.ts). */
export function isITJob(title: string): boolean {
  return isITTitle(title);
}

/** Australian location — strict, so "Seattle, WA" is not Western Australia. */
export function isAULocation(loc: string | undefined | null): boolean {
  return isAustralianLocation(loc);
}

export function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

const UA = 'Mozilla/5.0 (compatible; GradlandJobsBot/1.0; +https://gradland.au)';

export async function fetchJSON<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    ...init,
    headers: {
      'User-Agent':       UA,
      'Accept':           'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url.replace(/(app_key|api_key|app_id)=[^&]+/g, '$1=***')}`);
  return res.json() as Promise<T>;
}

/** Turn a board slug like "culture-amp" into "Culture Amp" when the API has no company name. */
export function prettySlug(slug: string): string {
  return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/** Parse ONLY=a,b. Blank means "all sources" (null): scheduled runs pass ONLY as ''. */
export function parseOnly(value: string | undefined): string[] | null {
  const names = (value ?? '').split(',').map(s => s.trim()).filter(Boolean);
  return names.length ? names : null;
}

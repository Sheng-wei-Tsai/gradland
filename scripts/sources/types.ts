/**
 * Shared types + helpers for per-source scrapers in scripts/sources/.
 *
 * Each source returns `RawSourceJob[]`. The orchestrator (`scrape-au-jobs.ts`)
 * normalises them (IT filter, AU location, dates, salary, work rights) via
 * lib/jobs/classify.ts and merges duplicates across sources.
 */

import { isITTitle, isAustralianLocation, isRemoteText, remoteOpenToAustralia } from '../../lib/jobs/classify';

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

/** HTTP error that keeps the status, so callers can tell "blocked" from "gone". */
export class HttpError extends Error {
  constructor(readonly status: number, url: string) { super(`HTTP ${status} ${url}`); }
}

const MAX_RETRY_WAIT = 60_000;

/** How long to wait before retry `attempt` (0-based): Retry-After when it asks for longer, else the backoff step. */
export function retryDelay(attempt: number, retryAfter: string | null, backoff: readonly number[]): number {
  const step = backoff[Math.min(attempt, backoff.length - 1)] ?? 0;
  const asked = retryAfter && /^\d+$/.test(retryAfter.trim()) ? Number(retryAfter) * 1000 : 0;
  return Math.min(MAX_RETRY_WAIT, Math.max(step, asked));
}

/**
 * Fetch JSON from an ATS board, waiting and retrying on 429 / 503. Retrying is
 * opt-in per source: metered APIs (JSearch) use fetchJSON so a retry never
 * spends extra quota.
 */
export async function fetchBoardJSON<T>(url: string, init: RequestInit = {}, backoff: readonly number[] = [5_000, 20_000]): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(30_000),
      ...init,
      headers: { 'User-Agent': UA, 'Accept': 'application/json', ...(init.headers ?? {}) },
    });
    if (res.ok) return res.json() as Promise<T>;
    if ((res.status !== 429 && res.status !== 503) || attempt >= backoff.length) throw new HttpError(res.status, url);
    await sleep(retryDelay(attempt, res.headers.get('retry-after'), backoff));
  }
}

// ── Per-source notes ─────────────────────────────────────────────────────────
// A source that returns 0 rows because it was blocked, rate-limited or switched
// off looked the same as a quiet day. Sources record why; the run summary shows it.

const notes = new Map<string, string[]>();

export function noteSource(source: string, message: string): void {
  notes.set(source, [...(notes.get(source) ?? []), message]);
  console.warn(`  ${source}: ${message}`);
}

/** Read and clear the notes a source left during its run. */
export function takeSourceNotes(source: string): string[] {
  const out = notes.get(source) ?? [];
  notes.delete(source);
  return out;
}

/**
 * The location to store for a role someone in Australia can take, or null.
 * A role flagged remote is only kept when one of its locations actually
 * includes Australia (or APAC / worldwide): "remote" alone says nothing about
 * where. Never invent "Remote (AU)" — that listed Vietnam- and Lithuania-only
 * roles as Australian.
 */
export function australianLocation(locations: Array<string | null | undefined>, remote: boolean): string | null {
  const locs = locations.filter((l): l is string => !!l?.trim());
  const au = locs.find(isAULocation);
  if (au) return au;
  return locs.find(l => (remote || isRemoteText(l)) && remoteOpenToAustralia(l)) ?? null;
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

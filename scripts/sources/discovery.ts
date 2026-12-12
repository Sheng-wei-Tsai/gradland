/**
 * Employer board discovery — find which Australian employers publish jobs on
 * a public ATS board API, and prune boards that no longer exist.
 *
 * Pure helpers (slug guessing, list merging) are exported for tests; the
 * probe functions do the network calls. Used by scripts/discover-ats-employers.ts.
 */

import { isAustralianLocation, isITTitle, isRemoteText, remoteOpenToAustralia } from '../../lib/jobs/classify';

export type Ats = 'greenhouse' | 'lever' | 'ashby' | 'smartrecruiters' | 'workable';
export const ATS_LIST: Ats[] = ['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'workable'];

export interface Candidate { name: string; slugs?: string[] }

export interface ProbeResult {
  /** false = board definitely doesn't exist (404); null = couldn't tell (network/5xx). */
  exists:  boolean | null;
  total:   number;
  au:      number;   // roles located in Australia or remote-open-to-Australia
  auIT:    number;   // of those, IT roles
}

// ── Slug guessing ────────────────────────────────────────────────────────────

const SUFFIXES = /\b(pty\.?\s*ltd\.?|pty|limited|ltd\.?|inc\.?|group|australia|au|technologies|technology|software|labs|global|holdings|hq)\b/g;

/** Board identifiers are plain tokens — same rule the scrapers enforce. */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(slug);
}

/**
 * Likely board slugs for a company name: "Culture Amp" → cultureamp, culture-amp;
 * "Harrison.ai" → harrisonai, harrison-ai, harrison; plus any explicit slugs.
 */
export function slugCandidates(c: Candidate, max = 5): string[] {
  const base = c.name.toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').trim();
  const stripped = base.replace(SUFFIXES, ' ').replace(/\s+/g, ' ').trim();
  const out: string[] = [...(c.slugs ?? [])];
  for (const v of [base, stripped]) {
    const words = v.split(/[^a-z0-9]+/).filter(Boolean);
    if (!words.length) continue;
    out.push(words.join(''), words.join('-'));
    if (words.length > 1 && words[0].length >= 4) out.push(words[0]);
  }
  const seen = new Set<string>();
  return out.filter(s => isValidSlug(s) && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase())).slice(0, max);
}

/** SmartRecruiters identifiers are usually CamelCase ("LendiGroup1", "Canva"). */
export function smartRecruitersVariants(slug: string): string[] {
  const camel = slug.split(/[-_]/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
  return [...new Set([slug, camel])];
}

// ── List merging ─────────────────────────────────────────────────────────────

export type SlugEntry = string | { slug: string; company: string };

export function slugOf(e: SlugEntry): string { return typeof e === 'string' ? e : e.slug; }

/**
 * Merge discovered boards into an existing list: drop entries confirmed dead,
 * add new ones, keep the file's shape (strings or {slug, company}), sort, dedupe
 * case-insensitively.
 */
export function mergeSlugList(
  existing: SlugEntry[],
  added: Array<{ slug: string; company: string }>,
  dead: Set<string>,
): SlugEntry[] {
  const objectShape = existing.length > 0 ? typeof existing[0] === 'object' : true;
  const byKey = new Map<string, SlugEntry>();
  for (const e of existing) {
    const k = slugOf(e).toLowerCase();
    if (!dead.has(k) && !byKey.has(k)) byKey.set(k, e);
  }
  for (const a of added) {
    const k = a.slug.toLowerCase();
    if (!byKey.has(k)) byKey.set(k, objectShape ? { slug: a.slug, company: a.company } : a.slug);
  }
  return [...byKey.values()].sort((x, y) => slugOf(x).localeCompare(slugOf(y)));
}

// ── Probes ───────────────────────────────────────────────────────────────────

const UA = 'Mozilla/5.0 (compatible; GradlandJobsBot/1.0; +https://gradland.au)';

async function getJSON(url: string): Promise<{ status: number; body: unknown }> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return { status: res.status, body: null };
    return { status: res.status, body: await res.json() };
  } catch {
    return { status: 0, body: null };
  }
}

function tally(roles: Array<{ title: string; locations: string[]; remote?: boolean }>, exists: boolean): ProbeResult {
  let au = 0, auIT = 0;
  for (const r of roles) {
    const inAU = r.locations.some(isAustralianLocation)
      || ((r.remote || r.locations.some(l => isRemoteText(l))) && r.locations.some(remoteOpenToAustralia));
    if (!inAU) continue;
    au++;
    if (isITTitle(r.title)) auIT++;
  }
  return { exists, total: roles.length, au, auIT };
}

function unknown(status: number): ProbeResult {
  return { exists: status === 404 ? false : null, total: 0, au: 0, auIT: 0 };
}

type Loc = string | undefined | null;
const locs = (...xs: Loc[]) => xs.filter((x): x is string => !!x);

export async function probe(ats: Ats, slug: string): Promise<ProbeResult> {
  if (!isValidSlug(slug)) return { exists: false, total: 0, au: 0, auIT: 0 };
  const s = encodeURIComponent(slug);

  if (ats === 'greenhouse') {
    const { status, body } = await getJSON(`https://boards-api.greenhouse.io/v1/boards/${s}/jobs`);
    const jobs = (body as { jobs?: Array<{ title: string; location?: { name?: string } }> } | null)?.jobs;
    if (!jobs) return unknown(status);
    return tally(jobs.map(j => ({ title: j.title, locations: locs(j.location?.name) })), true);
  }

  if (ats === 'lever') {
    const { status, body } = await getJSON(`https://api.lever.co/v0/postings/${s}?mode=json`);
    if (!Array.isArray(body)) return unknown(status);
    const jobs = body as Array<{ text?: string; workplaceType?: string; categories?: { location?: string; allLocations?: string[] } }>;
    return tally(jobs.map(j => ({
      title: j.text ?? '', remote: j.workplaceType === 'remote',
      locations: locs(j.categories?.location, ...(j.categories?.allLocations ?? [])),
    })), true);
  }

  if (ats === 'ashby') {
    const { status, body } = await getJSON(`https://api.ashbyhq.com/posting-api/job-board/${s}`);
    const jobs = (body as { jobs?: Array<{ title?: string; location?: string; isRemote?: boolean; secondaryLocations?: Array<{ location?: string }> }> } | null)?.jobs;
    if (!jobs) return unknown(status);
    return tally(jobs.map(j => ({
      title: j.title ?? '', remote: j.isRemote,
      locations: locs(j.location, ...(j.secondaryLocations ?? []).map(l => l.location)),
    })), true);
  }

  if (ats === 'smartrecruiters') {
    const { status, body } = await getJSON(`https://api.smartrecruiters.com/v1/companies/${s}/postings?limit=100`);
    const content = (body as { content?: Array<{ name?: string; location?: { city?: string; region?: string; country?: string; remote?: boolean } }> } | null)?.content;
    if (!content) return unknown(status);
    // SmartRecruiters answers 200 with an empty list for unknown companies,
    // so an empty board can't be told apart from a missing one.
    const r = tally(content.map(p => ({
      title: p.name ?? '', remote: p.location?.remote,
      locations: [[p.location?.city, p.location?.region, p.location?.country === 'au' ? 'Australia' : p.location?.country].filter(Boolean).join(', ')],
    })), content.length > 0);
    return content.length > 0 ? r : { ...r, exists: null };
  }

  // workable
  const { status, body } = await getJSON(`https://apply.workable.com/api/v1/widget/accounts/${s}`);
  const jobs = (body as { jobs?: Array<{ title?: string; city?: string; state?: string; country?: string; telecommuting?: boolean }> } | null)?.jobs;
  if (!jobs) return unknown(status);
  return tally(jobs.map(j => ({
    title: j.title ?? '', remote: j.telecommuting,
    locations: [[j.city, j.state, j.country].filter(Boolean).join(', ')],
  })), true);
}

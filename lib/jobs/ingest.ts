/**
 * Pure ingestion steps: raw source job → normalised scraped_jobs row, and
 * cross-source duplicate merging. Kept free of I/O so it is unit-tested;
 * scripts/scrape-au-jobs.ts does the fetching and the database writes.
 */

import { createHash } from 'crypto';
import {
  isITTitle, isAustralianLocation, isRemoteText, remoteOpenToAustralia, detectState,
  classifyWorkRights, detectSeniority, detectEmploymentType, parsePostedDate,
  parseSalary, formatSalaryRange, stripHtml, clusterKey,
  type AuState, type WorkRights, type Seniority, type EmploymentType,
} from './classify';
import { sourceLabel, SOURCE_PRECEDENCE, type SourceRef } from '../jobs-sources';
import { deniesSponsorship } from '../sponsor-detect';

/** Input shape — matches scripts/sources/types.ts RawSourceJob. */
export interface RawJob {
  source: string;
  externalId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  description?: string;
  salary?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  created?: string | number | null;
  remote?: boolean;
  employmentType?: string | null;
  publisher?: string | null;
}

/** Row written to public.scraped_jobs (generated / defaulted columns omitted). */
export interface JobRow {
  id:                string;
  source:            string;
  primary_source:    string;
  sources:           SourceRef[];
  publisher:         string | null;
  title:             string;
  company:           string;
  location:          string;
  state:             AuState | null;
  is_remote:         boolean;
  description:       string;
  salary:            string | null;
  salary_min:        number | null;
  salary_max:        number | null;
  url:               string;
  category:          string;
  contract_type:     string | null;
  employment_type:   EmploymentType | null;
  seniority:         Seniority;
  work_rights:       WorkRights;
  sponsor_signal:    boolean;
  sponsor_confirmed: boolean;
  created:           string | null;
  last_seen_at:      string;
  expires_at:        string;
  dedup_key:         string;
  cluster_key:       string;
}

/** A row disappears this long after its source last listed it. */
export const LISTING_GRACE_DAYS = 10;
/** Ignore postings older than this, whatever the source says. */
export const MAX_POSTING_AGE_DAYS = 60;

const MAX_DESCRIPTION = 20_000;
const DAY = 86_400_000;

/** Stable row id: the same job from any source on any run maps to one row. */
export function jobId(key: string): string {
  return `job-${createHash('sha1').update(key).digest('hex').slice(0, 16)}`;
}

function precedence(source: string): number {
  const i = (SOURCE_PRECEDENCE as readonly string[]).indexOf(source);
  return i === -1 ? SOURCE_PRECEDENCE.length : i;
}

/**
 * parsePostedDate returns null for dates over a year old, which would let a
 * 2024 ad through as merely "undated". Check the raw date first.
 */
function isStalePosting(created: RawJob['created'], now: Date): boolean {
  if (created == null || created === '') return false;
  const n = typeof created === 'number' ? created : /^\d{10,13}$/.test(created.trim()) ? Number(created) : null;
  const ms = n !== null ? (n < 1e12 ? n * 1000 : n) : Date.parse(created as string);
  // Before 2000 is a placeholder (epoch 0), not a posting date.
  return Number.isFinite(ms) && ms > Date.UTC(2000, 0, 1) && now.getTime() - ms > MAX_POSTING_AGE_DAYS * DAY;
}

/** An employer's own test entry on a live board. */
const TEST_AD_RE = /\b(?:do not apply|testing only|test (?:job|posting|ad))\b/i;

/** Aggregator snippets stop around 500 characters. */
const SNIPPET_CHARS = 600;

/**
 * Normalise one raw listing. Returns null when it isn't an IT role, isn't
 * in Australia (or remote-open-to-Australia), has no apply URL, or is older
 * than MAX_POSTING_AGE_DAYS.
 */
export function normaliseJob(raw: RawJob, now = new Date()): JobRow | null {
  const title   = stripHtml(raw.title).replace(/\s+/g, ' ').trim();
  const company = stripHtml(raw.company).replace(/\s+/g, ' ').trim() || 'Unknown';
  const location = (raw.location ?? '').replace(/\s+/g, ' ').trim();
  if (!title || !raw.url || !/^https?:\/\//i.test(raw.url)) return null;
  if (!isITTitle(title) || TEST_AD_RE.test(title)) return null;

  const remote = raw.remote === true || isRemoteText(location);
  const inAU   = isAustralianLocation(location);
  if (!inAU && !(remote && remoteOpenToAustralia(location))) return null;

  if (isStalePosting(raw.created, now)) return null;
  const created = parsePostedDate(raw.created ?? null, now);
  if (created && now.getTime() - Date.parse(created) > MAX_POSTING_AGE_DAYS * DAY) return null;

  const description = stripHtml(raw.description ?? '').slice(0, MAX_DESCRIPTION);
  const parsed = parseSalary(raw.salary ?? null);
  const rawMin = raw.salary_min != null && raw.salary_min >= 20_000 && raw.salary_min <= 1_000_000 ? raw.salary_min : null;
  const rawMax = raw.salary_max != null && raw.salary_max >= 20_000 && raw.salary_max <= 1_000_000 ? raw.salary_max : null;
  const salaryMin = rawMin ?? parsed.min;
  const salaryMax = rawMax ?? parsed.max;
  const state = detectState(location);
  const key = clusterKey(title, company, state);
  const workRights = classifyWorkRights(title, description);
  const employment = detectEmploymentType(raw.employmentType, title);
  const label = raw.source === 'jsearch' && raw.publisher ? raw.publisher : sourceLabel(raw.source);

  return {
    id:                jobId(key),
    source:            raw.source,
    primary_source:    raw.source,
    sources:           [{ name: raw.source, label, apply_url: raw.url }],
    publisher:         raw.publisher ?? null,
    title,
    company,
    location:          location || (remote ? 'Remote' : 'Australia'),
    state,
    is_remote:         remote,
    description,
    salary:            formatSalaryRange(salaryMin, salaryMax) ?? (parsed.text && /\$|\d/.test(parsed.text) ? parsed.text : null),
    salary_min:        salaryMin,
    salary_max:        salaryMax,
    url:               raw.url,
    category:          'IT',
    contract_type:     employment,
    employment_type:   employment,
    seniority:         detectSeniority(title),
    work_rights:       workRights,
    sponsor_signal:    workRights === 'sponsorship',
    sponsor_confirmed: false,
    created,
    last_seen_at:      now.toISOString(),
    expires_at:        new Date(now.getTime() + LISTING_GRACE_DAYS * DAY).toISOString(),
    dedup_key:         key,
    cluster_key:       key,
  };
}

/**
 * Merge rows that describe the same job (same cluster key) from different
 * sources. The most authoritative source (employer ATS > ACS > aggregators)
 * provides the main record; others contribute extra apply links and fill
 * gaps (earliest posting date, salary, description, work-rights signal).
 */
export function mergeDuplicates(rows: JobRow[]): JobRow[] {
  const byId = new Map<string, JobRow>();
  for (const row of [...rows].sort((a, b) => precedence(a.source) - precedence(b.source))) {
    const existing = byId.get(row.id);
    if (!existing) { byId.set(row.id, { ...row, sources: [...row.sources] }); continue; }

    for (const s of row.sources) {
      if (!existing.sources.some(e => e.name === s.name)) existing.sources.push(s);
    }
    if (row.created && (!existing.created || row.created < existing.created)) existing.created = row.created;
    if (existing.salary_min == null && row.salary_min != null) {
      existing.salary_min = row.salary_min; existing.salary_max = row.salary_max; existing.salary = row.salary;
    }
    if (existing.description.length <= SNIPPET_CHARS && row.description.length > existing.description.length) {
      // A snippet can miss (or cut short) the work-rights line: judge the longer text instead.
      existing.description = row.description;
      if (row.work_rights !== 'unspecified') {
        existing.work_rights = row.work_rights;
        existing.sponsor_signal = row.sponsor_signal;
      }
    }
    if (existing.work_rights === 'unspecified' && row.work_rights !== 'unspecified') {
      existing.work_rights = row.work_rights;
      existing.sponsor_signal = existing.sponsor_signal || row.work_rights === 'sponsorship';
    }
    existing.is_remote = existing.is_remote || row.is_remote;
    existing.publisher ??= row.publisher;
  }
  return [...byId.values()];
}

/**
 * Mark a row whose employer is on the known-sponsor list (data/au-sponsors.json).
 * A company that has sponsored before can still rule it out for this role, so
 * an ad that restricts the job to citizens / PR / clearance holders, asks for
 * existing work rights, or otherwise denies sponsorship keeps its own signal.
 */
export function markKnownSponsor(row: JobRow): JobRow {
  if (row.work_rights !== 'sponsorship' && row.work_rights !== 'unspecified') return row;
  if (deniesSponsorship(`${row.title}\n${row.description}`)) return row;
  return { ...row, sponsor_confirmed: true, sponsor_signal: true };
}

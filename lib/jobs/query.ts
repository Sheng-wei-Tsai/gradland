/**
 * /api/jobs request parsing — kept separate from the route so the contract
 * (allowed values, defaults, clamping) is unit-tested on its own.
 */

import { AU_STATES, detectState, type AuState, type WorkRights, type Seniority } from './classify';
import type { SourceRef } from '../jobs-sources';

export type JobsSort      = 'newest' | 'salary';
export type JobsRights    = 'any' | 'visa' | 'sponsor' | 'unspecified';
export type JobsLevel     = 'any' | 'entry';
export type JobsType      = 'any' | 'full-time' | 'contract' | 'part-time' | 'internship';
export type JobsLocation  = 'all' | 'remote' | AuState;

export interface JobsQuery {
  q:         string[];      // up to 6 keyword terms, each matched against title or company; "a|b" matches either
  location:  JobsLocation;
  remote:    boolean;       // include remote roles alongside a state filter
  level:     JobsLevel;
  type:      JobsType;
  rights:    JobsRights;
  postedDays: number | null;
  salaryMin: number | null;
  /** Only jobs Gradland first saw after this time (ISO). */
  since:     string | null;
  sort:      JobsSort;
  page:      number;
}

export const PAGE_SIZE = 25;
export const MAX_PAGE  = 40;
export const SINCE_MAX_DAYS = 90;
export const POSTED_OPTIONS = [1, 3, 7, 14, 30] as const;

const TYPES: JobsType[]   = ['any', 'full-time', 'contract', 'part-time', 'internship'];
const RIGHTS: JobsRights[] = ['any', 'visa', 'sponsor', 'unspecified'];

function parseSince(raw: string | null, now = Date.now()): string | null {
  if (!raw || raw.length > 30) return null;
  const t = Date.parse(raw);
  if (Number.isNaN(t) || t > now || now - t > SINCE_MAX_DAYS * 86_400_000) return null;
  return new Date(t).toISOString();
}

export function parseJobsQuery(sp: URLSearchParams): JobsQuery {
  const q = (sp.get('q') ?? sp.get('keywords') ?? '')
    .slice(0, 100)
    .toLowerCase()
    .split(/\s+/)
    .map(w => w.split('|').map(t => t.replace(/[^a-z0-9+#.\-]/g, '')).filter(t => t.length >= 2).slice(0, 4).join('|'))
    .filter(Boolean)
    .slice(0, 6);

  const rawLoc = (sp.get('location') ?? 'all').trim();
  const upper = rawLoc.toUpperCase();
  const location: JobsLocation =
    /^(all|australia|)$/i.test(rawLoc) ? 'all'
    : /^remote$/i.test(rawLoc) ? 'remote'
    : (AU_STATES as string[]).includes(upper) ? upper as AuState
    : detectState(rawLoc) ?? 'all';     // city names ("Brisbane") still work

  const posted = Number(sp.get('posted'));
  const salary = Number(sp.get('salary_min'));
  const page   = Number(sp.get('page'));

  return {
    q,
    location,
    remote:     sp.get('remote') === '1',
    level:      sp.get('level') === 'entry' ? 'entry' : 'any',
    type:       (TYPES as string[]).includes(sp.get('type') ?? '') ? sp.get('type') as JobsType : 'any',
    rights:     (RIGHTS as string[]).includes(sp.get('rights') ?? '') ? sp.get('rights') as JobsRights : 'any',
    postedDays: (POSTED_OPTIONS as readonly number[]).includes(posted) ? posted : null,
    salaryMin:  Number.isFinite(salary) && salary >= 20_000 && salary <= 1_000_000 ? Math.round(salary) : null,
    since:      parseSince(sp.get('since')),
    sort:       sp.get('sort') === 'salary' ? 'salary' : 'newest',
    page:       Number.isInteger(page) && page >= 1 ? Math.min(page, MAX_PAGE) : 1,
  };
}

/** One job as returned by /api/jobs. */
export interface JobListing {
  id:                string;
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
  posted_at:         string;
  employment_type:   string | null;
  seniority:         Seniority | null;
  work_rights:       WorkRights;
  sponsor_signal:    boolean;
  sponsor_confirmed: boolean;
  primary_source:    string;
  sources:           SourceRef[];
  publisher:         string | null;
}

export interface JobsResponse {
  jobs:        JobListing[];
  total:       number;
  page:        number;
  pageSize:    number;
  hasMore:     boolean;
  lastUpdated: string | null;
  /** The `since` filter that was applied. Null when absent or rejected, so `total` is never mistaken for a count of new jobs. */
  since:       string | null;
}

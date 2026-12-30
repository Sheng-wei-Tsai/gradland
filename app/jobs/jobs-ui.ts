/**
 * Pure helpers for the /jobs page: filter state ↔ query string, date
 * grouping for the newest-first list, and display labels.
 */

import type { WorkRights, Seniority } from '@/lib/jobs/classify';
import type { JobsLocation, JobsRights, JobsSort, JobsType } from '@/lib/jobs/query';

export interface JobFilters {
  q:         string;
  location:  JobsLocation;
  remote:    boolean;
  entry:     boolean;
  rights:    JobsRights;
  type:      JobsType;
  posted:    number | null;
  salaryMin: number | null;
  sort:      JobsSort;
}

export const DEFAULT_FILTERS: JobFilters = {
  q: '', location: 'all', remote: false, entry: false, rights: 'any',
  type: 'any', posted: null, salaryMin: null, sort: 'newest',
};

export const LOCATION_OPTIONS: { value: JobsLocation; label: string }[] = [
  { value: 'all',    label: 'All Australia' },
  { value: 'NSW',    label: 'NSW — Sydney' },
  { value: 'VIC',    label: 'VIC — Melbourne' },
  { value: 'QLD',    label: 'QLD — Brisbane' },
  { value: 'WA',     label: 'WA — Perth' },
  { value: 'SA',     label: 'SA — Adelaide' },
  { value: 'ACT',    label: 'ACT — Canberra' },
  { value: 'TAS',    label: 'TAS — Hobart' },
  { value: 'NT',     label: 'NT — Darwin' },
  { value: 'remote', label: 'Remote only' },
];

export function resolveLocationParam(raw: string | null): JobsLocation | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  const exact = LOCATION_OPTIONS.find(
    option => option.value.toLowerCase() === lower || option.label.toLowerCase() === lower,
  );
  if (exact) return exact.value;
  // Match city names inside labels such as "NSW — Sydney" or "VIC — Melbourne"
  const byCity = LOCATION_OPTIONS.find(option => {
    const parts = option.label.toLowerCase().split('—').map(s => s.trim());
    return parts.some(part => lower.split(/\s*[,—]\s*/).includes(part));
  });
  return byCity?.value ?? null;
}

export function initialJobsFilters(
  saved: JobFilters,
  location: string | null,
  keywords?: string | null,
): JobFilters {
  let next = saved;
  const chosen = resolveLocationParam(location);
  if (chosen) {
    next = { ...next, location: chosen, remote: false };
  }
  const q = keywords?.trim();
  if (q) {
    next = { ...next, q };
  }
  return next;
}

const RIGHTS_VALUES: JobsRights[] = ['any', 'visa', 'sponsor', 'unspecified'];
const TYPE_VALUES: JobsType[] = ['any', 'full-time', 'contract', 'part-time', 'internship'];
const POSTED_VALUES = [1, 3, 7, 14, 30];

const FILTER_PARAMS = ['remote', 'entry', 'level', 'rights', 'type', 'posted', 'salary_min', 'sort'];

/**
 * Restore every saved-search / URL filter, not only keywords and location.
 * A link that sets any filter describes the whole search, so the visitor's own
 * remembered filters don't quietly narrow it. Keyword or city links keep them.
 */
export function filtersFromSearchParams(saved: JobFilters, params: URLSearchParams): JobFilters {
  let next = initialJobsFilters(
    FILTER_PARAMS.some(p => params.has(p)) ? DEFAULT_FILTERS : saved,
    params.get('location'),
    params.get('keywords') ?? params.get('q'),
  );
  if (params.get('remote') === '1') next = { ...next, remote: true };
  if (params.get('entry') === '1' || params.get('level') === 'entry') next = { ...next, entry: true };
  const rights = params.get('rights');
  if (rights && (RIGHTS_VALUES as string[]).includes(rights)) next = { ...next, rights: rights as JobsRights };
  const type = params.get('type');
  if (type && (TYPE_VALUES as string[]).includes(type)) next = { ...next, type: type as JobsType };
  const posted = Number(params.get('posted'));
  if (POSTED_VALUES.includes(posted)) next = { ...next, posted };
  const salary = Number(params.get('salary_min'));
  if (Number.isFinite(salary) && salary >= 20_000 && salary <= 1_000_000) next = { ...next, salaryMin: Math.round(salary) };
  if (params.get('sort') === 'salary') next = { ...next, sort: 'salary' };
  return next;
}

export const TYPE_OPTIONS: { value: JobsType; label: string }[] = [
  { value: 'any',        label: 'Any type' },
  { value: 'full-time',  label: 'Full-time' },
  { value: 'contract',   label: 'Contract' },
  { value: 'part-time',  label: 'Part-time' },
  { value: 'internship', label: 'Internship' },
];

export const POSTED_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: 'Any time' },
  { value: 1,    label: 'Past 24 hours' },
  { value: 3,    label: 'Past 3 days' },
  { value: 7,    label: 'Past week' },
  { value: 14,   label: 'Past 2 weeks' },
  { value: 30,   label: 'Past month' },
];

/** Five at most: on a phone, every extra row pushes the jobs further down. */
export const QUICK_SEARCHES = ['Graduate', 'Software Engineer', 'Data', 'Cloud / DevOps', 'Cyber Security'];

/** "Cloud / DevOps" searches for either word. "CI/CD" without spaces searches for both. */
function searchTerms(q: string): string {
  return q.trim().replace(/\s+\/\s+/g, '|').replace(/\//g, ' ');
}

/** Query string for /api/jobs. Only non-default values are sent. */
export function buildJobsParams(f: JobFilters, page: number, since: string | null = null): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q.trim())          p.set('q', searchTerms(f.q));
  if (f.location !== 'all') p.set('location', f.location);
  if (f.remote && f.location !== 'remote') p.set('remote', '1');
  if (f.entry)             p.set('level', 'entry');
  if (f.rights !== 'any')  p.set('rights', f.rights);
  if (f.type !== 'any')    p.set('type', f.type);
  if (f.posted)            p.set('posted', String(f.posted));
  if (f.salaryMin)         p.set('salary_min', String(f.salaryMin));
  if (f.sort !== 'newest') p.set('sort', f.sort);
  if (since)               p.set('since', since);
  if (page > 1)            p.set('page', String(page));
  return p;
}

export function activeFilterCount(f: JobFilters): number {
  return [
    f.location !== 'all', f.remote, f.entry, f.rights !== 'any', f.type !== 'any',
    f.posted !== null, f.salaryMin !== null, f.sort !== 'newest',
  ].filter(Boolean).length;
}

// ── Dates ────────────────────────────────────────────────────────────────────

const DAY = 86_400_000;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Section heading for the newest-first list. */
export function postedGroup(postedAt: string, now = new Date()): string {
  const t = Date.parse(postedAt);
  if (Number.isNaN(t)) return 'Earlier';
  const days = Math.floor((startOfDay(now) - startOfDay(new Date(t))) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7)  return 'This week';
  if (days < 14) return 'Last week';
  if (days < 31) return 'This month';
  return 'Earlier';
}

export function postedLabel(postedAt: string, now = new Date()): string {
  const ms = now.getTime() - Date.parse(postedAt);
  if (Number.isNaN(ms)) return '';
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1)  return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 31) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function updatedLabel(iso: string | null, now = new Date()): string | null {
  if (!iso) return null;
  const mins = Math.floor((now.getTime() - Date.parse(iso)) / 60_000);
  if (Number.isNaN(mins)) return null;
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

// ── Labels ───────────────────────────────────────────────────────────────────

export const WORK_RIGHTS_BADGE: Record<WorkRights, { label: string; tone: 'good' | 'bad' | 'neutral'; title: string }> = {
  sponsorship: { label: 'Ad states sponsorship', tone: 'good',    title: 'This listing says visa sponsorship is available. Confirm with the employer before applying.' },
  work_rights: { label: 'Ad requires existing work rights', tone: 'neutral', title: 'The ad asks for existing work rights and does not offer sponsorship. Temporary graduate visa holders may qualify — confirm with the employer.' },
  citizen_pr:  { label: 'Citizens / PR only', tone: 'bad',   title: 'The ad restricts this role to Australian citizens or permanent residents.' },
  clearance:   { label: 'Security clearance', tone: 'bad',   title: 'Needs an Australian government security clearance (citizens only in practice).' },
  unspecified: { label: 'Work rights not stated', tone: 'neutral', title: 'The ad does not say who can apply. Read the original listing and confirm work rights with the employer.' },
};

export function workRightsCheckHint(workRights: WorkRights): string | null {
  if (workRights !== 'unspecified') return null;
  return 'Work rights are not stated in this ad. Read the original listing and ask the employer before you apply.';
}

export const SENIORITY_LABEL: Partial<Record<Seniority, string>> = {
  intern: 'Internship', graduate: 'Graduate', junior: 'Junior',
};

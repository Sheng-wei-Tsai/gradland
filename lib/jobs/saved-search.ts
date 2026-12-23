/**
 * Saved job searches. Persist the full filter set so a new device can reopen
 * the same graduate, work-rights and employment-type choices.
 *
 * Copy must only promise a saved search until a weekly send is verified.
 */

import type { JobsLocation, JobsRights, JobsSort, JobsType } from './query';

export interface SavedSearchFilters {
  q: string;
  location: JobsLocation;
  remote: boolean;
  entry: boolean;
  rights: JobsRights;
  type: JobsType;
  posted: number | null;
  salaryMin: number | null;
  sort: JobsSort;
}

export interface SavedSearchRecord {
  id?: string;
  keywords: string;
  location: string;
  full_time?: boolean | null;
  frequency?: string | null;
  created_at?: string;
  filters?: unknown;
  entry?: boolean | null;
  rights?: string | null;
  employment_type?: string | null;
  remote?: boolean | null;
  posted_days?: number | null;
  salary_min?: number | null;
  sort?: string | null;
}

const LOCATIONS: JobsLocation[] = ['all', 'remote', 'NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
const RIGHTS: JobsRights[] = ['any', 'visa', 'sponsor', 'unspecified'];
const TYPES: JobsType[] = ['any', 'full-time', 'contract', 'part-time', 'internship'];
const POSTED = [1, 3, 7, 14, 30];

function asLocation(raw: unknown): JobsLocation | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if ((LOCATIONS as string[]).includes(trimmed)) return trimmed as JobsLocation;
  const upper = trimmed.toUpperCase();
  if ((LOCATIONS as string[]).includes(upper)) return upper as JobsLocation;
  return null;
}

export function parseSavedSearchFilters(raw: unknown): Partial<SavedSearchFilters> {
  if (!raw || typeof raw !== 'object') return {};
  const o = raw as Record<string, unknown>;
  const next: Partial<SavedSearchFilters> = {};
  if (typeof o.q === 'string') next.q = o.q.slice(0, 100);
  const loc = asLocation(o.location);
  if (loc) next.location = loc;
  if (typeof o.remote === 'boolean') next.remote = o.remote;
  if (typeof o.entry === 'boolean') next.entry = o.entry;
  if (typeof o.rights === 'string' && (RIGHTS as string[]).includes(o.rights)) next.rights = o.rights as JobsRights;
  if (typeof o.type === 'string' && (TYPES as string[]).includes(o.type)) next.type = o.type as JobsType;
  if (typeof o.posted === 'number' && POSTED.includes(o.posted)) next.posted = o.posted;
  if (o.posted === null) next.posted = null;
  if (typeof o.salaryMin === 'number' && o.salaryMin >= 20_000 && o.salaryMin <= 1_000_000) next.salaryMin = o.salaryMin;
  if (o.salaryMin === null) next.salaryMin = null;
  if (o.sort === 'salary' || o.sort === 'newest') next.sort = o.sort;
  return next;
}

export function filtersFromAlert(alert: SavedSearchRecord): SavedSearchFilters {
  const stored = parseSavedSearchFilters(alert.filters);
  const location = stored.location
    ?? asLocation(alert.location)
    ?? 'all';
  return {
    q: stored.q ?? (alert.keywords === 'IT' ? '' : alert.keywords) ?? '',
    location,
    remote: stored.remote ?? Boolean(alert.remote),
    entry: stored.entry ?? Boolean(alert.entry),
    rights: stored.rights ?? ((RIGHTS as string[]).includes(alert.rights ?? '') ? alert.rights as JobsRights : 'any'),
    type: stored.type
      ?? ((TYPES as string[]).includes(alert.employment_type ?? '') ? alert.employment_type as JobsType : undefined)
      ?? (alert.full_time ? 'full-time' : 'any'),
    posted: stored.posted ?? (typeof alert.posted_days === 'number' && POSTED.includes(alert.posted_days) ? alert.posted_days : null),
    salaryMin: stored.salaryMin ?? (typeof alert.salary_min === 'number' ? alert.salary_min : null),
    sort: stored.sort ?? (alert.sort === 'salary' ? 'salary' : 'newest'),
  };
}

export function savedSearchToParams(filters: SavedSearchFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (filters.q.trim()) p.set('keywords', filters.q.trim());
  if (filters.location !== 'all') p.set('location', filters.location);
  if (filters.remote && filters.location !== 'remote') p.set('remote', '1');
  if (filters.entry) p.set('entry', '1');
  if (filters.rights !== 'any') p.set('rights', filters.rights);
  if (filters.type !== 'any') p.set('type', filters.type);
  if (filters.posted) p.set('posted', String(filters.posted));
  if (filters.salaryMin) p.set('salary_min', String(filters.salaryMin));
  if (filters.sort !== 'newest') p.set('sort', filters.sort);
  return p;
}

export function savedSearchHref(alert: SavedSearchRecord): string {
  const qs = savedSearchToParams(filtersFromAlert(alert)).toString();
  return qs ? `/jobs?${qs}` : '/jobs';
}

export function alertInsertPayload(
  userId: string,
  filters: SavedSearchFilters,
  locationLabel: string,
): Record<string, unknown> {
  return {
    user_id: userId,
    keywords: filters.q.trim() || 'IT',
    location: locationLabel,
    full_time: filters.type === 'full-time',
    frequency: 'saved',
    filters,
    entry: filters.entry,
    rights: filters.rights,
    employment_type: filters.type,
    remote: filters.remote,
    posted_days: filters.posted,
    salary_min: filters.salaryMin,
    sort: filters.sort,
  };
}

export function describeSavedSearch(alert: SavedSearchRecord): string {
  const f = filtersFromAlert(alert);
  const bits = [alert.location];
  if (f.type !== 'any') bits.push(f.type);
  if (f.entry) bits.push('graduate & junior');
  if (f.rights === 'visa') bits.push('ad states work rights or sponsorship');
  if (f.rights === 'sponsor') bits.push('ad states sponsorship');
  if (f.rights === 'unspecified') bits.push('work rights not stated');
  if (f.remote) bits.push('remote OK');
  bits.push('saved search');
  return bits.join(' · ');
}

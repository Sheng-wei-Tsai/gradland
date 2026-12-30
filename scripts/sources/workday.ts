/**
 * Direct Workday CXS scraper — the public, no-auth endpoints behind each
 * employer's career site:
 *   POST https://{tenant}.{wd}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs
 *        body: { appliedFacets, limit, offset, searchText }
 *   GET  https://{tenant}.{wd}.myworkdayjobs.com/wday/cxs/{tenant}/{site}{externalPath}   (full ad text)
 *
 * Tenant list: data/au-workday-tenants.json — { tenant, wd:"wd1|wd3|wd5", site, company }.
 *
 * Rate limits: Workday throttles by caller IP across all tenants in a data
 * centre (wd1, wd3, …), so a 429 says nothing about the tenant itself. To stay
 * under it this scraper
 *   - makes one request at a time with a gap between them, whatever the tenant;
 *   - asks for Australian roles only (country facet), so a global tenant costs
 *     two or three requests instead of ten;
 *   - waits and retries on 429, and when a data centre keeps refusing, skips its
 *     other tenants for this run instead of knocking on each one.
 * Shared CI addresses can still be refused; the run summary then says so.
 */

import { existsSync, readFileSync } from 'fs';
import { fetchBoardJSON, HttpError, isAULocation, isITJob, noteSource, sleep, type RawSourceJob } from './types';

export interface WorkdayTenant { tenant: string; wd: string; site: string; company: string; }

interface WorkdayJobPosting {
  title:               string;
  externalPath:        string;
  locationsText?:      string;
  postedOn?:           string;
  bulletFields?:       string[];
}

interface FacetValue { id?: string; descriptor?: string; facetParameter?: string; values?: FacetValue[] }

interface WorkdayResponse { total?: number; jobPostings?: WorkdayJobPosting[]; facets?: FacetValue[] }

interface WorkdayDetail {
  jobPostingInfo?: {
    jobDescription?: string; location?: string; additionalLocations?: string[];
    startDate?: string; timeType?: string; remoteType?: string;
  };
}

const TENANTS_FILE = 'data/au-workday-tenants.json';
/**
 * Listed tenants not worth a request: both answered on 2026-12-24 with no
 * Australian roles at all (Mastercard's campus site 8 roles, Nasdaq 3).
 */
const RETIRED_TENANTS = new Set(['mastercard', 'nasdaq']);
const PAGE_LIMIT   = 20;
const MAX_OFFSET   = 200;
const REQUEST_GAP  = 3_000;
const BACKOFF      = [15_000, 45_000];

function loadTenants(): WorkdayTenant[] {
  if (!existsSync(TENANTS_FILE)) return [];
  try { return (JSON.parse(readFileSync(TENANTS_FILE, 'utf8')) as WorkdayTenant[]).filter(t => !RETIRED_TENANTS.has(t.tenant)); }
  catch { return []; }
}

/** Public apply URL for a Workday posting: https://{tenant}.{wd}.myworkdayjobs.com/{site}/job/… */
export function workdayJobUrl(t: Pick<WorkdayTenant, 'tenant' | 'wd' | 'site'>, externalPath: string): string {
  const path = externalPath.startsWith('/') ? externalPath : `/${externalPath}`;
  return `https://${t.tenant}.${t.wd}.myworkdayjobs.com/${t.site}${path}`;
}

/**
 * Filter that limits a tenant's list to Australia. Tenants name the country
 * facet differently (locationCountry, Location_Country…); some only offer
 * individual locations. Null when the tenant lists nothing in Australia.
 */
export function australiaFacet(facets: FacetValue[] | undefined): Record<string, string[]> | null {
  const byParam = new Map<string, string[]>();
  const walk = (values: FacetValue[], param: string) => {
    for (const v of values) {
      if (v.facetParameter) walk(v.values ?? [], v.facetParameter);
      else if (/location|country/i.test(param) && v.id && isAULocation(v.descriptor)) {
        byParam.set(param, [...(byParam.get(param) ?? []), v.id]);
      }
    }
  };
  walk(facets ?? [], '');
  // Facets combine with AND, so use one: the country when there is one, else the locations.
  const params = [...byParam.keys()];
  const param = params.find(p => /country/i.test(p)) ?? params[0];
  return param ? { [param]: byParam.get(param)! } : null;
}

async function request<T>(url: string, body?: unknown): Promise<T> {
  await sleep(REQUEST_GAP);
  return fetchBoardJSON<T>(url, body === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }, BACKOFF);
}

export async function fetchWorkdayTenant(t: WorkdayTenant): Promise<RawSourceJob[]> {
  const api = `https://${t.tenant}.${t.wd}.myworkdayjobs.com/wday/cxs/${t.tenant}/${t.site}`;
  const list = (appliedFacets: Record<string, string[]>, offset: number, limit: number) =>
    request<WorkdayResponse>(`${api}/jobs`, { appliedFacets, limit, offset, searchText: '' });

  const facet = australiaFacet((await list({}, 0, 1)).facets);
  if (!facet) return [];

  const matches: WorkdayJobPosting[] = [];
  for (let offset = 0, total = Infinity; offset < Math.min(total, MAX_OFFSET); offset += PAGE_LIMIT) {
    const page = await list(facet, offset, PAGE_LIMIT);
    if (!page.jobPostings?.length) break;
    if (offset === 0) total = page.total ?? Infinity; // later pages report total 0
    matches.push(...page.jobPostings.filter(j => j.title && j.externalPath && isITJob(j.title)));
  }

  const out: RawSourceJob[] = [];
  for (const j of matches) {
    let info: WorkdayDetail['jobPostingInfo'];
    try {
      info = (await request<WorkdayDetail>(`${api}/${j.externalPath.replace(/^\//, '')}`)).jobPostingInfo;
    } catch (e) {
      noteSource('workday', `${t.tenant} ad text: ${(e as Error).message}`);
    }
    // "3 Locations" in the list means Australia is one of them (the facet matched).
    const location = [info?.location, ...(info?.additionalLocations ?? []), j.locationsText].find(isAULocation) ?? 'Australia';
    out.push({
      source:         'workday',
      externalId:     j.bulletFields?.[0] ?? j.externalPath.split('/').pop() ?? '',
      title:          j.title,
      company:        t.company,
      location,
      url:            workdayJobUrl(t, j.externalPath),
      description:    info?.jobDescription ?? '',
      created:        info?.startDate ?? j.postedOn ?? null,
      remote:         /^(fully )?remote/i.test(info?.remoteType ?? ''),
      employmentType: info?.timeType ?? null,
    });
  }
  return out;
}

export async function scrapeWorkday(tenants: WorkdayTenant[] = loadTenants()): Promise<RawSourceJob[]> {
  if (!tenants.length) {
    console.warn('  Workday: no tenants loaded');
    return [];
  }
  const all: RawSourceJob[] = [];
  const refusing = new Set<string>();
  for (const t of tenants) {
    if (refusing.has(t.wd)) {
      noteSource('workday', `${t.tenant}: skipped, ${t.wd} is rate-limiting this address`);
      continue;
    }
    try {
      const jobs = await fetchWorkdayTenant(t);
      if (jobs.length) console.log(`  Workday ${t.tenant}: ${jobs.length}`);
      all.push(...jobs);
    } catch (e) {
      noteSource('workday', `${t.tenant}: ${(e as Error).message.replace(/ https.*/, '')}`);
      if (e instanceof HttpError && e.status === 429) refusing.add(t.wd);
    }
  }
  return all;
}

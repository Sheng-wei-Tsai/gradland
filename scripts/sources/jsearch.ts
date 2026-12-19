/**
 * JSearch (RapidAPI) — Google for Jobs index: SEEK, LinkedIn, Indeed etc.
 *   GET https://jsearch.p.rapidapi.com/search-v2
 * Needs RAPIDAPI_KEY. The free plan is ~100 requests/month, so each daily
 * run makes only JSEARCH_QUERIES requests (default 3 → ~90/month).
 */

import { fetchJSON, sleep, type RawSourceJob } from './types';

interface JSearchHit {
  job_id: string;
  job_title?: string;
  employer_name?: string;
  job_publisher?: string;
  job_description?: string;
  job_apply_link?: string;
  job_google_link?: string;
  job_city?: string;
  job_state?: string;
  job_country?: string;
  job_is_remote?: boolean;
  job_employment_type?: string;
  job_posted_at_datetime_utc?: string;
  job_posted_at_timestamp?: number;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_period?: string | null;
}

interface JSearchResponse { status?: string; message?: string; data?: JSearchHit[] | { jobs?: JSearchHit[] } }

const QUERIES = [
  'graduate software developer in Australia',
  'junior software engineer in Australia',
  'data engineer in Australia',
  'IT graduate program in Australia',
  'cyber security analyst in Australia',
];

function annual(n: number | null | undefined, period: string | null | undefined): number | null {
  if (!n) return null;
  const p = (period ?? 'YEAR').toUpperCase();
  return Math.round(p === 'HOUR' ? n * 1976 : p === 'DAY' ? n * 230 : p === 'WEEK' ? n * 52 : p === 'MONTH' ? n * 12 : n);
}

export async function scrapeJSearch(): Promise<RawSourceJob[]> {
  const key = process.env.RAPIDAPI_KEY;
  if (!key) {
    console.warn('  JSearch: RAPIDAPI_KEY not set — skipping');
    return [];
  }
  const n = Math.max(0, Math.min(QUERIES.length, Number(process.env.JSEARCH_QUERIES ?? 3)));
  const out: RawSourceJob[] = [];
  let received = 0, failed = 0;
  let lastError: Error | null = null;
  for (const query of QUERIES.slice(0, n)) {
    const params = new URLSearchParams({ query, num_pages: '1', country: 'au', date_posted: 'week' });
    let data: JSearchResponse;
    try {
      data = await fetchJSON<JSearchResponse>(`https://jsearch.p.rapidapi.com/search-v2?${params}`, {
        headers: { 'X-RapidAPI-Key': key, 'X-RapidAPI-Host': 'jsearch.p.rapidapi.com' },
        signal: AbortSignal.timeout(60_000), // live Google lookups regularly pass the default 15s
      });
    } catch (e) {
      // Keep what the other queries found; only a run where all fail is an error.
      lastError = e as Error;
      failed++;
      console.warn(`  JSearch "${query}" failed: ${lastError.message.slice(0, 200)}`);
      continue;
    }
    // v2 nests the list under data.jobs (next to a cursor); v1 returned it as data.
    const hits = Array.isArray(data.data) ? data.data : data.data?.jobs ?? [];
    received += hits.length;
    if (hits.length === 0) {
      // A 200 with no results looks the same as a quiet day — say what came back.
      console.warn(`  JSearch "${query}": 0 results (status ${data.status ?? '?'}, keys ${Object.keys(data).join('/')}, data ${data.data && !Array.isArray(data.data) ? `{${Object.keys(data.data).join('/')}}` : typeof data.data}${data.message ? `, message: ${data.message.slice(0, 200)}` : ''})`);
    } else {
      const countries = [...new Set(hits.map(h => h.job_country ?? 'none'))].join(', ');
      console.log(`  JSearch "${query}": ${hits.length} results (countries: ${countries})`);
    }
    for (const r of hits) {
      if (r.job_country && r.job_country.toUpperCase() !== 'AU') continue;
      out.push({
        source:         'jsearch',
        externalId:     r.job_id,
        title:          r.job_title ?? '',
        company:        r.employer_name ?? 'Unknown',
        location:       [r.job_city, r.job_state, 'Australia'].filter(Boolean).join(', '),
        url:            r.job_apply_link ?? r.job_google_link ?? '',
        description:    r.job_description ?? '',
        salary_min:     annual(r.job_min_salary, r.job_salary_period),
        salary_max:     annual(r.job_max_salary, r.job_salary_period),
        created:        r.job_posted_at_datetime_utc ?? r.job_posted_at_timestamp ?? null,
        remote:         r.job_is_remote ?? false,
        employmentType: r.job_employment_type ?? null,
        publisher:      r.job_publisher ?? null,
      });
    }
    await sleep(1500);
  }
  if (lastError && failed === n) throw lastError;
  console.log(`  JSearch: ${out.length} listings kept of ${received} received (${n} queries)`);
  return out;
}

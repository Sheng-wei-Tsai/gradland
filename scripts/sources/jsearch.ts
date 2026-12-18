/**
 * JSearch (RapidAPI) — Google for Jobs index: SEEK, LinkedIn, Indeed etc.
 *   GET https://jsearch.p.rapidapi.com/search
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
  for (const query of QUERIES.slice(0, n)) {
    const params = new URLSearchParams({ query, page: '1', num_pages: '1', country: 'au', date_posted: 'week' });
    const data = await fetchJSON<{ data?: JSearchHit[] }>(`https://jsearch.p.rapidapi.com/search?${params}`, {
      headers: { 'X-RapidAPI-Key': key, 'X-RapidAPI-Host': 'jsearch.p.rapidapi.com' },
    });
    for (const r of data.data ?? []) {
      if (r.job_country && r.job_country !== 'AU') continue;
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
  console.log(`  JSearch: ${out.length} listings (${n} queries)`);
  return out;
}

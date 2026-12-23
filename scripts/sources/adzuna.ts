/**
 * Adzuna jobs API — broad Australian coverage (aggregates many job boards).
 *   GET https://api.adzuna.com/v1/api/jobs/au/search/{page}
 * Needs ADZUNA_APP_ID + ADZUNA_APP_KEY (free). Display terms: keep
 * redirect_url as the apply link and credit "Jobs by Adzuna" on the page.
 *
 * The API only returns a snippet (about 500 characters) of each ad, so work-rights
 * wording further down is never seen; full text comes from the employer boards.
 *
 * Pulls the IT category, newest first, last 14 days. ADZUNA_MAX_PAGES caps
 * calls per run (default 15 × 50 results) to stay inside the free quota.
 */

import { fetchJSON, noteSource, sleep, type RawSourceJob } from './types';
import { stripHtml } from '../../lib/jobs/classify';

interface AdzunaHit {
  id: string;
  title: string;
  description?: string;
  created?: string;
  redirect_url: string;
  company?: { display_name?: string };
  location?: { display_name?: string; area?: string[] };
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted?: string | number;
  contract_type?: string;
  contract_time?: string;
}

const strip = (s: string | undefined) => stripHtml(s);

export async function scrapeAdzuna(): Promise<RawSourceJob[]> {
  const appId = process.env.ADZUNA_APP_ID, appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    noteSource('adzuna', 'ADZUNA_APP_ID / ADZUNA_APP_KEY not set — skipped');
    return [];
  }
  const maxPages = Math.max(1, Math.min(40, Number(process.env.ADZUNA_MAX_PAGES) || 15));
  const out: RawSourceJob[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const params = new URLSearchParams({
      app_id: appId, app_key: appKey,
      results_per_page: '50',
      category: 'it-jobs',
      sort_by: 'date',
      max_days_old: '14',
      'content-type': 'application/json',
    });
    const data = await fetchJSON<{ results?: AdzunaHit[] }>(`https://api.adzuna.com/v1/api/jobs/au/search/${page}?${params}`);
    const hits = data.results ?? [];
    for (const r of hits) {
      // Adzuna estimates salaries it can't read from the ad — don't show guesses as facts.
      const predicted = String(r.salary_is_predicted ?? '0') === '1';
      out.push({
        source:         'adzuna',
        externalId:     r.id,
        title:          strip(r.title),
        company:        r.company?.display_name ?? 'Unknown',
        location:       r.location?.display_name ?? r.location?.area?.slice(1).reverse().join(', ') ?? 'Australia',
        url:            r.redirect_url,
        description:    strip(r.description),
        salary_min:     predicted ? null : r.salary_min ?? null,
        salary_max:     predicted ? null : r.salary_max ?? null,
        created:        r.created ?? null,
        employmentType: [r.contract_type, r.contract_time].filter(Boolean).join(' ').replace(/_/g, ' ') || null,
      });
    }
    if (hits.length < 50) break;
    await sleep(2500); // free tier: 25 requests / minute
  }
  console.log(`  Adzuna: ${out.length} listings`);
  return out;
}

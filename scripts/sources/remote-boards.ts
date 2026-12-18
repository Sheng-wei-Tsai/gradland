/**
 * Remote-job boards with free public APIs. Only roles open to someone living
 * in Australia (AU / APAC / worldwide, not country-locked) are kept.
 *
 *   Remotive — https://remotive.com/api/remote-jobs  (link back + credit Remotive;
 *              its feed is delayed 24h; must not be re-syndicated to Google Jobs)
 *   Jobicy   — https://jobicy.com/api/v2/remote-jobs (credit Jobicy)
 */

import { fetchJSON, sleep, type RawSourceJob } from './types';
import { remoteOpenToAustralia } from '../../lib/jobs/classify';

interface RemotiveHit {
  id: number | string; title?: string; company_name?: string; candidate_required_location?: string;
  description?: string; salary?: string; url?: string; publication_date?: string; job_type?: string;
}

interface JobicyHit {
  id: number | string; jobTitle?: string; companyName?: string; jobGeo?: string; jobExcerpt?: string;
  jobDescription?: string; annualSalaryMin?: number; annualSalaryMax?: number; salaryCurrency?: string;
  url?: string; pubDate?: string; jobType?: string | string[];
}

export async function scrapeRemotive(): Promise<RawSourceJob[]> {
  const out: RawSourceJob[] = [];
  for (const category of ['software-dev', 'data', 'devops']) {
    const data = await fetchJSON<{ jobs?: RemotiveHit[] }>(`https://remotive.com/api/remote-jobs?category=${category}`);
    for (const r of data.jobs ?? []) {
      const loc = r.candidate_required_location ?? '';
      if (!remoteOpenToAustralia(loc)) continue;
      out.push({
        source: 'remotive', externalId: String(r.id), title: r.title ?? '', company: r.company_name ?? 'Unknown',
        location: `Remote (${loc || 'Worldwide'})`, url: r.url ?? '', description: r.description ?? '',
        salary: r.salary || null, created: r.publication_date ?? null, remote: true, employmentType: r.job_type ?? null,
      });
    }
    await sleep(1000);
  }
  console.log(`  Remotive: ${out.length} AU-open remote roles`);
  return out;
}

export async function scrapeJobicy(): Promise<RawSourceJob[]> {
  const data = await fetchJSON<{ jobs?: JobicyHit[] }>('https://jobicy.com/api/v2/remote-jobs?count=100');
  const out: RawSourceJob[] = [];
  for (const r of data.jobs ?? []) {
    const loc = r.jobGeo ?? '';
    if (!remoteOpenToAustralia(loc)) continue;
    const aud = !r.salaryCurrency || r.salaryCurrency === 'AUD';
    out.push({
      source: 'jobicy', externalId: String(r.id), title: r.jobTitle ?? '', company: r.companyName ?? 'Unknown',
      location: `Remote (${loc || 'Worldwide'})`, url: r.url ?? '', description: r.jobDescription ?? r.jobExcerpt ?? '',
      salary_min: aud ? r.annualSalaryMin ?? null : null, salary_max: aud ? r.annualSalaryMax ?? null : null,
      created: r.pubDate ?? null, remote: true,
      employmentType: Array.isArray(r.jobType) ? r.jobType[0] : (r.jobType ?? null),
    });
  }
  console.log(`  Jobicy: ${out.length} AU-open remote roles`);
  return out;
}

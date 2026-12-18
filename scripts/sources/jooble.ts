/**
 * Jooble REST API — optional extra aggregator coverage.
 *   POST https://jooble.org/api/{JOOBLE_API_KEY}  { keywords, location, page }
 * The key is free on request from jooble.org/api/about. Skipped when unset.
 * Confirm batch/cron use is within Jooble's terms before enabling.
 */

import { fetchJSON, sleep, type RawSourceJob } from './types';

interface JoobleHit {
  id?: number | string; title?: string; location?: string; snippet?: string; salary?: string;
  source?: string; type?: string; link?: string; company?: string; updated?: string;
}

const KEYWORDS = ['software developer', 'graduate developer', 'data engineer'];

export async function scrapeJooble(): Promise<RawSourceJob[]> {
  const key = process.env.JOOBLE_API_KEY;
  if (!key) return [];
  const out: RawSourceJob[] = [];
  for (const keywords of KEYWORDS) {
    const data = await fetchJSON<{ jobs?: JoobleHit[] }>(`https://jooble.org/api/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keywords, location: 'Australia', page: 1 }),
    });
    for (const r of data.jobs ?? []) {
      if (!r.link || !r.title) continue;
      out.push({
        source: 'jooble', externalId: String(r.id ?? r.link), title: r.title, company: r.company || 'Unknown',
        location: r.location || 'Australia', url: r.link, description: r.snippet ?? '', salary: r.salary || null,
        created: r.updated ?? null, employmentType: r.type ?? null, publisher: r.source ?? null,
      });
    }
    await sleep(1000);
  }
  console.log(`  Jooble: ${out.length} listings`);
  return out;
}

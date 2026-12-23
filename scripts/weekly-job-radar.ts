/**
 * Weekly Australian IT job radar → content/career-edge/YYYY-MM-DD-weekly-job-radar.md
 *
 * Reads public.scraped_jobs and nothing else, counts in code, writes one file.
 * It never commits: .github/workflows/weekly-job-radar.yml opens a PR so a
 * person reads the numbers before they are published.
 *
 * Run: npx tsx --env-file=.env.local scripts/weekly-job-radar.ts [--dry-run]
 */

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { createClient } from '@supabase/supabase-js';
import { WEEK_MS, brisbaneDate, buildRadar, radarMarkdown, type RadarRow, type Snapshot } from './lib/job-radar';

const OUT_DIR = path.join(process.cwd(), 'content', 'career-edge');
const SUFFIX = '-weekly-job-radar.md';
const PAGE = 1000;            // Supabase returns at most 1000 rows per request
const MAX_ROWS = 50_000;
/** Jobs are collected twice a day. Older than this, the pipeline is broken and the counts would be too low. */
const MAX_DATA_AGE_MS = 26 * 3_600_000;

function publishedSnapshots(): Snapshot[] {
  if (!fs.existsSync(OUT_DIR)) return [];
  return fs.readdirSync(OUT_DIR)
    .filter(f => f.endsWith(SUFFIX))
    .map(f => matter(fs.readFileSync(path.join(OUT_DIR, f), 'utf8')).data.radar as Snapshot | undefined)
    .filter((s): s is Snapshot => !!s?.end && !!s.counts);
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  const jobs = () => createClient(url, key, { auth: { persistSession: false } }).from('scraped_jobs');

  const now = new Date();
  const [oldest, latest] = await Promise.all([
    jobs().select('first_seen_at').order('first_seen_at', { ascending: true }).limit(1).maybeSingle(),
    jobs().select('last_seen_at').order('last_seen_at', { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (oldest.error || latest.error) throw new Error(`Query failed: ${(oldest.error ?? latest.error)!.message}`);
  if (!oldest.data || !latest.data) throw new Error('scraped_jobs is empty');
  if (now.getTime() - Date.parse(latest.data.last_seen_at) > MAX_DATA_AGE_MS) {
    throw new Error(`Job data is out of date (last collected ${latest.data.last_seen_at}). Fix scrape-jobs.yml first.`);
  }

  const rows: RadarRow[] = [];
  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await jobs()
      .select('title, company, state, is_remote, seniority, work_rights, first_seen_at')
      .gt('first_seen_at', new Date(now.getTime() - 2 * WEEK_MS).toISOString())
      .lte('first_seen_at', now.toISOString())
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Query failed: ${error.message}`);
    rows.push(...(data as RadarRow[]));
    if (data.length < PAGE) break;
  }

  const radar = buildRadar(rows, now, { collectingSince: new Date(oldest.data.first_seen_at), snapshots: publishedSnapshots() });
  if (radar.counts.total === 0) throw new Error('No new jobs in 7 days. Check scrape-jobs.yml before publishing.');

  const markdown = radarMarkdown(radar);
  if (dryRun) { console.log(markdown); return; }
  const file = path.join(OUT_DIR, `${brisbaneDate(now)}${SUFFIX}`);
  fs.writeFileSync(file, markdown, 'utf8');
  console.log(`Wrote ${path.relative(process.cwd(), file)}: ${radar.counts.total} new ads, baseline ${radar.baseline}`);
}

main().catch(err => { console.error(`❌ ${(err as Error).message}`); process.exit(1); });

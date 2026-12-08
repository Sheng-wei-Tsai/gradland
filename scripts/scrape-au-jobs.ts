/**
 * scrape-au-jobs.ts — the single job ingestion pipeline.
 *
 * Fetches IT roles from every source, normalises them with lib/jobs
 * (IT filter, AU location/state, posting date, salary, work rights,
 * seniority), merges the same job seen on several sources into one row, and
 * upserts into public.scraped_jobs. /api/jobs reads only that table, newest
 * first.
 *
 * Sources (see the research notes in TODO.md):
 *   Employer ATS boards — Greenhouse, Lever, Ashby, SmartRecruiters, Workable,
 *     Recruitee, Breezy, Comeet, iCIMS, SuccessFactors, Workday, Hatch
 *   ACS TechCareers RSS
 *   Aggregators (need keys) — Adzuna (ADZUNA_APP_ID/KEY), JSearch (RAPIDAPI_KEY),
 *     Jooble (JOOBLE_API_KEY, optional)
 *   Remote boards — Remotive, Jobicy (AU-open roles only)
 *
 * Rows the sources stop listing expire after LISTING_GRACE_DAYS.
 *
 * Run: npx tsx --env-file=.env.local scripts/scrape-au-jobs.ts
 *   DRY_RUN=true  — fetch + normalise, print a sample, write nothing
 *   ONLY=adzuna,greenhouse — run a subset of sources
 */

import dotenv from 'dotenv';
import { appendFileSync, existsSync, readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';
import type { Sponsor } from './fetch-au-sponsors';
import type { RawSourceJob } from './sources/types';
import { scrapeGreenhouse }      from './sources/greenhouse';
import { scrapeLever }           from './sources/lever';
import { scrapeACS }             from './sources/acs';
import { scrapeAdzuna }          from './sources/adzuna';
import { scrapeJSearch }         from './sources/jsearch';
import { scrapeJooble }          from './sources/jooble';
import { scrapeRemotive, scrapeJobicy } from './sources/remote-boards';
import { scrapeWorkday }         from './sources/workday';
import { scrapeAshby }           from './sources/ashby';
import { scrapeSmartrecruiters } from './sources/smartrecruiters';
import { scrapeHatch }           from './sources/hatch';
import { scrapeWorkable }        from './sources/workable';
import { scrapeRecruitee }       from './sources/recruitee';
import { scrapeBreezy }          from './sources/breezy';
import { scrapeComeet }          from './sources/comeet';
import { scrapeICIMS }           from './sources/icims';
import { scrapeSuccessFactors }  from './sources/successfactors';
import { normaliseJob, mergeDuplicates, type JobRow } from '../lib/jobs/ingest';
import { normaliseCompany } from '../lib/jobs/classify';

if (existsSync('.env.local')) dotenv.config({ path: '.env.local' });
else dotenv.config();

// ── Sources ───────────────────────────────────────────────────────────────────

interface Source { name: string; run: () => Promise<RawSourceJob[]> }

const SOURCES: Source[] = [
  { name: 'greenhouse',     run: scrapeGreenhouse },
  { name: 'lever',          run: scrapeLever },
  { name: 'ashby',          run: scrapeAshby },
  { name: 'smartrec',       run: scrapeSmartrecruiters },
  { name: 'workable',       run: scrapeWorkable },
  { name: 'recruitee',      run: scrapeRecruitee },
  { name: 'breezy',         run: scrapeBreezy },
  { name: 'comeet',         run: scrapeComeet },
  { name: 'icims',          run: scrapeICIMS },
  { name: 'successfactors', run: scrapeSuccessFactors },
  { name: 'workday',        run: scrapeWorkday },
  { name: 'hatch',          run: scrapeHatch },
  { name: 'acs',            run: scrapeACS },
  { name: 'adzuna',         run: scrapeAdzuna },
  { name: 'jsearch',        run: scrapeJSearch },
  { name: 'jooble',         run: scrapeJooble },
  { name: 'remotive',       run: scrapeRemotive },
  { name: 'jobicy',         run: scrapeJobicy },
];

interface SourceStat { name: string; raw: number; kept: number; error: string | null; ms: number }

// ── Accredited-sponsor overlay ───────────────────────────────────────────────

function loadSponsors(): Set<string> {
  const p = 'data/au-sponsors.json';
  if (!existsSync(p)) return new Set();
  try {
    const list = JSON.parse(readFileSync(p, 'utf8')) as Sponsor[];
    return new Set(list.map(s => normaliseCompany(s.name)).filter(Boolean));
  } catch { return new Set(); }
}

function applySponsors(rows: JobRow[], sponsors: Set<string>): JobRow[] {
  if (!sponsors.size) return rows;
  return rows.map(r => {
    const confirmed = sponsors.has(normaliseCompany(r.company));
    return confirmed ? { ...r, sponsor_confirmed: true, sponsor_signal: true } : r;
  });
}

// ── Database ──────────────────────────────────────────────────────────────────

const REQUIRED_COLUMNS: Array<keyof JobRow | 'first_seen_at' | 'posted_at'> = [
  'id', 'source', 'primary_source', 'sources', 'publisher', 'title', 'company', 'location',
  'state', 'is_remote', 'description', 'salary', 'salary_min', 'salary_max', 'url', 'category',
  'contract_type', 'employment_type', 'seniority', 'work_rights', 'sponsor_signal',
  'sponsor_confirmed', 'created', 'last_seen_at', 'expires_at', 'dedup_key', 'cluster_key',
  'first_seen_at', 'posted_at',
];

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

async function upsert(rows: JobRow[]): Promise<{ saved: number; failed: number; firstError: string | null }> {
  const sb = db();
  let saved = 0, failed = 0, firstError: string | null = null;
  for (let i = 0; i < rows.length; i += 100) {
    const batch = rows.slice(i, i + 100);
    const { error } = await sb.from('scraped_jobs').upsert(batch, { onConflict: 'id' });
    if (error) { failed++; firstError ??= error.message; console.error(`  Upsert batch ${i / 100 + 1}: ${error.message}`); }
    else saved += batch.length;
  }
  return { saved, failed, firstError };
}

// ── Reporting ────────────────────────────────────────────────────────────────

function writeSummary(stats: SourceStat[], unique: number, saved: number | null, pruned: number | null) {
  const lines = [
    '### Job ingestion',
    '',
    '| Source | Raw | Kept (AU IT) | Time | Error |',
    '|---|---:|---:|---:|---|',
    ...stats.map(s => `| ${s.name} | ${s.raw} | ${s.kept} | ${(s.ms / 1000).toFixed(1)}s | ${s.error ?? ''} |`),
    '',
    `**${unique}** unique jobs after merging duplicates` +
      (saved !== null ? ` · **${saved}** saved` : ' · dry run') +
      (pruned !== null ? ` · **${pruned}** expired rows removed` : ''),
  ];
  console.log('\n' + lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const DRY_RUN = process.env.DRY_RUN === 'true';
  const only = process.env.ONLY?.split(',').map(s => s.trim()).filter(Boolean);

  if (!DRY_RUN) {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
      process.exit(1);
    }
    const { error } = await db().from('scraped_jobs').select(REQUIRED_COLUMNS.join(',')).limit(1);
    if (error) {
      console.error(`\n❌ scraped_jobs schema check failed: ${error.message}`);
      console.error('   Apply supabase/020_jobs_v2.sql and supabase/037_jobs_v3.sql to production first.\n');
      process.exit(1);
    }
  }

  const now = new Date();
  const sponsors = loadSponsors();
  const stats: SourceStat[] = [];
  const rows: JobRow[] = [];

  for (const source of SOURCES.filter(s => !only || only.includes(s.name))) {
    console.log(`📋 ${source.name}`);
    const t0 = Date.now();
    let raw: RawSourceJob[] = [], error: string | null = null;
    try { raw = await source.run(); } catch (e) { error = (e as Error).message.slice(0, 160); console.warn(`  ${source.name} failed: ${error}`); }
    const kept = raw.map(r => normaliseJob(r, now)).filter((r): r is JobRow => r !== null);
    rows.push(...kept);
    stats.push({ name: source.name, raw: raw.length, kept: kept.length, error, ms: Date.now() - t0 });
  }

  const unique = applySponsors(mergeDuplicates(rows), sponsors)
    .sort((a, b) => (b.created ?? '').localeCompare(a.created ?? ''));

  if (unique.length === 0) {
    writeSummary(stats, 0, null, null);
    console.error('\n❌ No jobs from any source — scrapers are broken or blocked. Failing the run.');
    process.exit(1);
  }

  if (DRY_RUN) {
    writeSummary(stats, unique.length, null, null);
    console.log('\nNewest 10:');
    for (const j of unique.slice(0, 10)) {
      console.log(`  ${j.created?.slice(0, 10) ?? 'undated   '}  ${j.title} — ${j.company} (${j.state ?? (j.is_remote ? 'remote' : 'AU')}) [${j.sources.map(s => s.name).join('+')}] ${j.work_rights}`);
    }
    return;
  }

  console.log(`\n💾 Saving ${unique.length} jobs...`);
  const { saved, failed, firstError } = await upsert(unique);

  const { count: pruned, error: pruneErr } = await db()
    .from('scraped_jobs')
    .delete({ count: 'exact' })
    .lt('expires_at', now.toISOString());
  if (pruneErr) console.warn(`  Prune warning: ${pruneErr.message}`);

  // Rows written by the pre-v3 scraper used per-source ids ("greenhouse-…",
  // "jora-…"). v3 ids are "job-<hash>", so the same vacancy would otherwise
  // appear twice until the old row expires.
  const { error: legacyErr } = await db().from('scraped_jobs').delete().not('id', 'like', 'job-%');
  if (legacyErr) console.warn(`  Legacy cleanup warning: ${legacyErr.message}`);

  writeSummary(stats, unique.length, saved, pruned ?? 0);

  if (failed > 0) {
    // A green run that saved nothing hid a broken pipeline for three months —
    // any write failure must fail the workflow.
    console.error(`\n❌ ${failed} batch(es) failed (${saved}/${unique.length} saved). First error: ${firstError}`);
    process.exit(1);
  }
  console.log(`\n✅ Done — ${saved} jobs saved`);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });

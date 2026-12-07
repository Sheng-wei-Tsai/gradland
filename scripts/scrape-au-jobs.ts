/**
 * scrape-au-jobs.ts
 *
 * Scrapes IT job listings from:
 *   - Greenhouse direct API  (25 AU tech companies, free public boards API)
 *   - Lever direct API       (15 AU tech companies, free public postings API)
 *   - Jora.com.au            (public HTML aggregator)
 *   - ACS TechCareers RSS    (official RSS)
 *   - Direct ATS APIs        (Workday, Ashby, SmartRecruiters, Workable, Recruitee, Breezy, …)
 *   - Apify actors           (opt-in fallback for Workday + Ashby tenants that block direct API)
 *
 * Results cached in the `scraped_jobs` Supabase table (30-day TTL).
 * Run: npx tsx --env-file=.env.local scripts/scrape-au-jobs.ts
 */

import dotenv from 'dotenv';
import { existsSync, readFileSync } from 'fs';
import { load as cheerioLoad }  from 'cheerio';
import { createClient }         from '@supabase/supabase-js';
import Parser                   from 'rss-parser';
import crypto                   from 'crypto';
import { sourceLabel, formatAttribution, type SourceRef } from '@/lib/jobs-sources';
import type { Sponsor }         from './fetch-au-sponsors';
import { fetchApifyWorkdayJobs, fetchApifyAshbyJobs } from './apify-jobs';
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
import type { RawSourceJob }     from './sources/types';

if (existsSync('.env.local')) dotenv.config({ path: '.env.local' });
else dotenv.config();

// ── Supabase ──────────────────────────────────────────────────────────────────

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const rssParser = new Parser({
  timeout: 20000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    'Accept':     'application/rss+xml,application/xml;q=0.9,*/*;q=0.8',
  },
});

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ScrapedJob {
  id:               string;
  source:           string;
  primary_source:   string;
  sources:          SourceRef[];
  title:            string;
  company:          string;
  location:         string;
  description:      string;
  salary:           string | null;
  salary_min:       number | null;
  salary_max:       number | null;
  url:              string;
  category:         string;
  contract_type:    string | null;
  created:          string;
  dedup_key:        string;
  cluster_key:      string;
  expires_at:       string;
  sponsor_signal:   boolean;
  sponsor_confirmed: boolean;
}

// ── Config ────────────────────────────────────────────────────────────────────

const IT_KEYWORDS = [
  'software developer', 'frontend developer', 'backend developer',
  'full stack developer', 'devops engineer', 'data engineer',
  'QA engineer', 'cloud engineer', 'cyber security',
  // 2026 AI wave — separate queries surface roles the generic "developer" search misses
  'AI engineer', 'machine learning engineer', 'LLM engineer',
  'MLOps engineer', 'computer vision engineer', 'data scientist',
];

const LOCATIONS = ['Brisbane', 'Sydney', 'Melbourne', 'Perth', 'Adelaide'];

const IT_TITLE_RE = /\b(developer|engineer|devops|architect|analyst|scientist|dba|database|software|frontend|backend|fullstack|full.?stack|qa|tester|testing|security|cloud|aws|azure|gcp|machine.?learning|data|python|java|javascript|react|node|php|ruby|golang|kotlin|mobile|android|ios|sre|platform|infrastructure|network|systems|it.?support|helpdesk|cyber|soc|scrum|agile|product.?manager|ux|ui.?ux|devSecOps)\b/i;

function isITJob(title: string): boolean { return IT_TITLE_RE.test(title); }

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';
const DELAY_MS        = 1500;
const SOURCE_DELAY_MS = 3000;

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

function dedupKey(title: string, company: string) {
  return `${title}|${company}`.toLowerCase().replace(/\s+/g, ' ').trim();
}

function expiresAt() {
  const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString();
}

function hashId(source: string, ...parts: string[]) {
  const h = crypto.createHash('sha1').update(parts.join('|')).digest('hex').slice(0, 12);
  return `${source}-${h}`;
}

function normalizeSalary(raw: string | null | undefined) {
  if (!raw?.trim()) return { text: null, min: null, max: null };
  const cleaned = raw.replace(/AUD\s*/gi, '$').replace(/,/g, '');
  const nums = [...cleaned.matchAll(/[\d]+(?:\.\d+)?/g)]
    .map(m => parseFloat(m[0])).filter(n => n > 0);
  if (!nums.length) return { text: raw.trim(), min: null, max: null };
  const lo = Math.min(...nums), hi = Math.max(...nums);
  const fmt = (n: number) => n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${Math.round(n)}`;
  return { text: lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`, min: lo, max: hi > lo ? hi : null };
}

function fromRaw(raw: RawSourceJob): ScrapedJob {
  const sal = normalizeSalary(raw.salary ?? null);
  return makeJob(raw.source, {
    id:           hashId(raw.source, raw.externalId || raw.url, raw.title),
    title:        raw.title,
    company:      raw.company,
    location:     raw.location || 'Australia',
    url:          raw.url,
    description:  raw.description ?? '',
    salary:       sal.text,
    salary_min:   raw.salary_min ?? sal.min,
    salary_max:   raw.salary_max ?? sal.max,
    created:      raw.created ?? new Date().toISOString(),
    dedup_key:    dedupKey(raw.title, raw.company),
    cluster_key:  dedupKey(raw.title, raw.company),
  });
}

function makeJob(source: string, overrides: Partial<ScrapedJob> & Pick<ScrapedJob, 'id' | 'title' | 'company' | 'url'>): ScrapedJob {
  const src    = overrides.sources ?? [{ name: source, label: sourceLabel(source), apply_url: overrides.url }];
  const key    = dedupKey(overrides.title, overrides.company);
  return {
    source,
    primary_source:   source,
    location:         'Australia',
    description:      '',
    salary:           null,
    salary_min:       null,
    salary_max:       null,
    category:         'IT Jobs',
    contract_type:    null,
    created:          new Date().toISOString(),
    dedup_key:        key,
    cluster_key:      key,
    expires_at:       expiresAt(),
    sponsor_signal:   false,
    sponsor_confirmed: false,
    ...overrides,
    sources: src,
  };
}

// ── Sponsor overlay ───────────────────────────────────────────────────────────
// Loads data/au-sponsors.json (seed or PDF-generated) and flags matching jobs.

function loadSponsors(): Sponsor[] {
  const p = 'data/au-sponsors.json';
  if (!existsSync(p)) return [];
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return []; }
}

function jaroWinklerSimple(a: string, b: string): number {
  if (a === b) return 1;
  const maxDist = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const m1 = new Uint8Array(a.length), m2 = new Uint8Array(b.length);
  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    const lo = Math.max(0, i - maxDist), hi = Math.min(i + maxDist + 1, b.length);
    for (let j = lo; j < hi; j++) {
      if (m2[j] || a[i] !== b[j]) continue;
      m1[i] = m2[j] = 1; matches++; break;
    }
  }
  if (!matches) return 0;
  let t = 0, k = 0;
  for (let i = 0; i < a.length; i++) {
    if (!m1[i]) continue; while (!m2[k]) k++;
    if (a[i] !== b[k]) t++; k++;
  }
  const jaro = (matches / a.length + matches / b.length + (matches - t / 2) / matches) / 3;
  if (jaro < 0.7) return jaro;
  let prefix = 0;
  for (let i = 0; i < Math.min(a.length, b.length, 4); i++) {
    if (a[i] === b[i]) prefix++; else break;
  }
  return jaro + prefix * 0.1 * (1 - jaro);
}

function normCo(name: string): string {
  return name.toLowerCase()
    .replace(/\bpty\s*\.?\s*ltd\.?/gi, '').replace(/\blimited\b/gi, '')
    .replace(/\bltd\.?\b/gi, '').replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function applySponsorOverlay(jobs: ScrapedJob[], sponsors: Sponsor[]): ScrapedJob[] {
  if (!sponsors.length) return jobs;
  return jobs.map(j => {
    const jNorm = normCo(j.company);
    const signal = sponsors.some(s => jaroWinklerSimple(s.normalised, jNorm) >= 0.92);
    return signal ? { ...j, sponsor_signal: true } : j;
  });
}

// ── Greenhouse direct API ─────────────────────────────────────────────────────
// Free public: boards-api.greenhouse.io/v1/boards/{slug}/jobs

const GREENHOUSE_FALLBACK_SLUGS = [
  'canva', 'cultureamp', 'octopusdeploy', 'immutable', 'eucalyptus',
  'safetyculture', 'envato', 'mable', 'buildkite', 'go1',
  'aconex', 'healthengine', 'aruma', 'ansarada', 'airwallex',
  'brighte', 'creditorwatch', 'fluentretail', 'up-education', 'whispir',
  'shippit', 'simpro', 'swoop', 'rezdy', 'employmenthero',
];

function loadSlugList(path: string, fallback: string[]): string[] {
  if (!existsSync(path)) return fallback;
  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    return Array.isArray(data) ? data : fallback;
  } catch { return fallback; }
}

const GREENHOUSE_AU_SLUGS = loadSlugList('data/au-greenhouse-slugs.json', GREENHOUSE_FALLBACK_SLUGS);

interface GreenhouseJob { id: number; title: string; location?: { name?: string }; absolute_url: string; updated_at: string; }
interface GreenhouseResponse { jobs: GreenhouseJob[]; }

async function fetchGreenhouseBoard(slug: string): Promise<ScrapedJob[]> {
  try {
    const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`, {
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: GreenhouseResponse = await res.json();
    return (data.jobs ?? [])
      .filter(j => isITJob(j.title))
      .map(j => makeJob('greenhouse', {
        id:       hashId('greenhouse', slug, String(j.id)),
        title:    j.title,
        company:  slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
        location: j.location?.name ?? 'Australia',
        url:      j.absolute_url,
        created:  j.updated_at ?? new Date().toISOString(),
        dedup_key: dedupKey(j.title, slug),
        cluster_key: dedupKey(j.title, slug),
      }));
  } catch (e) {
    if (!(e as Error).message.includes('404')) {
      console.warn(`  Greenhouse ${slug}: ${(e as Error).message}`);
    }
    return [];
  }
}

async function scrapeGreenhouse(): Promise<ScrapedJob[]> {
  const all: ScrapedJob[] = [];
  for (const slug of GREENHOUSE_AU_SLUGS) {
    const jobs = await fetchGreenhouseBoard(slug);
    if (jobs.length) console.log(`  Greenhouse ${slug}: ${jobs.length}`);
    all.push(...jobs);
    await sleep(500);
  }
  return all;
}

// ── Lever direct API ──────────────────────────────────────────────────────────
// Free public: api.lever.co/v0/postings/{slug}?mode=json

const LEVER_FALLBACK_SLUGS = [
  'atlassian', 'realestate', 'carsales', 'afterpay', 'wisetech',
  'deputy', 'airtasker', 'linktree', 'rokt', 'liven',
  'zooplus-au', 'coviu', 'shippit', 'tyro', 'montu',
];

const LEVER_AU_SLUGS = loadSlugList('data/au-lever-slugs.json', LEVER_FALLBACK_SLUGS);

interface LeverPosting {
  id: string;
  text: string;
  categories?: { location?: string; team?: string };
  urls?: { apply?: string; show?: string };
  createdAt?: number;
  salaryRange?: { min?: number; max?: number; currency?: string };
}

async function fetchLeverBoard(slug: string): Promise<ScrapedJob[]> {
  try {
    const res = await fetch(`https://api.lever.co/v0/postings/${slug}?mode=json`, {
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: LeverPosting[] = await res.json();
    return data
      .filter(p => isITJob(p.text ?? ''))
      .map(p => {
        const sal = p.salaryRange;
        const salText = sal?.min && sal?.max
          ? `$${Math.round(sal.min / 1000)}k – $${Math.round(sal.max / 1000)}k`
          : null;
        return makeJob('lever', {
          id:           hashId('lever', slug, p.id),
          title:        p.text ?? '',
          company:      slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '),
          location:     p.categories?.location ?? 'Australia',
          url:          p.urls?.apply ?? p.urls?.show ?? `https://jobs.lever.co/${slug}/${p.id}`,
          salary:       salText,
          salary_min:   sal?.min ?? null,
          salary_max:   sal?.max ?? null,
          created:      p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
          dedup_key:    dedupKey(p.text ?? '', slug),
          cluster_key:  dedupKey(p.text ?? '', slug),
        });
      });
  } catch (e) {
    if (!(e as Error).message.includes('404')) {
      console.warn(`  Lever ${slug}: ${(e as Error).message}`);
    }
    return [];
  }
}

async function scrapeLever(): Promise<ScrapedJob[]> {
  const all: ScrapedJob[] = [];
  for (const slug of LEVER_AU_SLUGS) {
    const jobs = await fetchLeverBoard(slug);
    if (jobs.length) console.log(`  Lever ${slug}: ${jobs.length}`);
    all.push(...jobs);
    await sleep(500);
  }
  return all;
}

// ── Jora scraper ──────────────────────────────────────────────────────────────

async function scrapeJoraPage(keyword: string, location: string): Promise<ScrapedJob[]> {
  const params = new URLSearchParams({ q: keyword, l: location });
  const res = await fetch(`https://au.jora.com/jobs?${params}`, {
    headers: { 'User-Agent': UA, 'Accept': 'text/html', 'Accept-Language': 'en-AU,en;q=0.9' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Jora ${res.status}`);

  const $ = cheerioLoad(await res.text());
  const jobs: ScrapedJob[] = [];

  const cardSel    = '.organic-job, [class*="job-card"][class*="organic"]';
  const allCards   = $('[class*="job-card"][class*="result"]');
  const cards      = $(cardSel).length > 0 ? $(cardSel) : allCards;

  cards.each((_, el) => {
    const saveBtn  = $(el).find('.save-job-button, [class*="save-job"]').first();
    const jobId    = saveBtn.attr('data-job-id') ?? saveBtn.attr('data-id') ?? '';
    const titleEl  = $(el).find('.job-title');
    const rawTitle = titleEl.find('span').first().text().trim() || titleEl.text().trim();
    const half     = rawTitle.slice(0, rawTitle.length / 2);
    const title    = half && rawTitle === half + half ? half : rawTitle;
    const company  = $(el).find('.job-company').text().trim() || 'Unknown';
    const loc      = $(el).find('.job-location').text().trim() || location;
    const sal      = normalizeSalary($(el).find('[class*="salary"]').filter((_, e) => $(e).text().includes('$')).first().text());
    const href     = $(el).find('a[href*="/job/"]').first().attr('href') ?? '';
    const idFromUrl = href.match(/\/job\/[^?]*?-([a-f0-9]{8,})/i)?.[1] ?? jobId;
    const eid      = idFromUrl || jobId;
    const jobUrl   = href
      ? (href.startsWith('http') ? href.split('?')[0] : `https://au.jora.com${href.split('?')[0]}`)
      : (eid ? `https://au.jora.com/job/${eid}` : '');

    if (!title || !eid) return;

    jobs.push(makeJob('jora', {
      id:           `jora-${eid}`,
      title,
      company,
      location:     loc,
      description:  $(el).find('.job-abstract').text().trim(),
      salary:       sal.text,
      salary_min:   sal.min,
      salary_max:   sal.max,
      url:          jobUrl || `https://au.jora.com/jobs?q=${encodeURIComponent(keyword)}&l=${encodeURIComponent(location)}`,
      contract_type: $(el).find('[class*="job-type"]').text().trim() || null,
      dedup_key:    dedupKey(title, company),
      cluster_key:  dedupKey(title, company),
    }));
  });
  return jobs;
}

async function scrapeJora(): Promise<ScrapedJob[]> {
  const all: ScrapedJob[] = [];
  let consecutiveErrors = 0;
  for (const keyword of IT_KEYWORDS) {
    if (consecutiveErrors >= 3) { console.warn('  Jora: too many errors, stopping'); break; }
    for (const location of LOCATIONS) {
      try {
        const jobs = await scrapeJoraPage(keyword, location);
        console.log(`  Jora: "${keyword}" in ${location} → ${jobs.length}`);
        all.push(...jobs); consecutiveErrors = 0;
      } catch (e) {
        consecutiveErrors++;
        const msg = String((e as Error).message);
        if (msg.includes('403') || msg.includes('429')) { console.warn('  Jora blocked — stopping'); return all; }
        console.warn(`  Jora error "${keyword}" ${location}: ${msg}`);
      }
      await sleep(DELAY_MS);
    }
  }
  return all;
}

// ── ACS RSS ───────────────────────────────────────────────────────────────────

async function scrapeACS(): Promise<ScrapedJob[]> {
  try {
    const feed = await rssParser.parseURL('https://techcareers.acs.org.au/rss/jobs');
    const jobs: ScrapedJob[] = [];
    for (const item of feed.items ?? []) {
      const title   = item.title?.replace(/\s*\|.*$/, '').trim() ?? '';
      const company = item.title?.match(/\|\s*(.+)$/)?.[1]?.trim() ?? 'ACS Partner';
      const url     = item.link ?? '';
      if (!title || !url) continue;
      const $      = cheerioLoad(item.content ?? item.summary ?? '');
      const sal    = normalizeSalary($('.salary').text().trim());
      jobs.push(makeJob('acs', {
        id:           hashId('acs', title, company, url),
        title,
        company,
        location:     $('.location').text().trim() || 'Australia',
        description:  $('body').text().replace(/\s+/g, ' ').trim(),
        salary:       sal.text,
        salary_min:   sal.min,
        salary_max:   sal.max,
        url,
        created:      item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
        dedup_key:    dedupKey(title, company),
        cluster_key:  dedupKey(title, company),
      }));
    }
    console.log(`  ACS RSS: ${jobs.length} listings`);
    return jobs;
  } catch (e) {
    console.warn(`  ACS RSS error: ${(e as Error).message}`);
    return [];
  }
}

// ── Deduplication ─────────────────────────────────────────────────────────────

function deduplicateJobs(jobs: ScrapedJob[]): ScrapedJob[] {
  const seen = new Map<string, ScrapedJob>();
  for (const job of jobs) {
    // Preserve distinct city vacancies before writing the shared cache.
    const key = `${job.cluster_key}|${job.location.toLowerCase().trim()}`;
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, job);
    } else {
      // Merge sources if same job from different ATS
      const seenNames = new Set(existing.sources.map(s => s.name));
      const merged    = job.sources.filter(s => !seenNames.has(s.name));
      if (merged.length) {
        existing.sources.push(...merged);
      }
    }
  }
  return Array.from(seen.values());
}

// ── Update attribution strings after dedup ────────────────────────────────────

function refreshAttribution(jobs: ScrapedJob[]): ScrapedJob[] {
  return jobs.map(j => ({ ...j, sources: j.sources }));
}

// ── Upsert ────────────────────────────────────────────────────────────────────

// Every column the scraper writes. Checked before scraping so a schema that is
// behind the code (e.g. migration 020_jobs_v2.sql not applied) fails in seconds
// with a clear message instead of after a 10-minute scrape.
const REQUIRED_COLUMNS = [
  'id', 'source', 'primary_source', 'sources', 'title', 'company', 'location',
  'description', 'salary', 'salary_min', 'salary_max', 'url', 'category',
  'contract_type', 'created', 'dedup_key', 'cluster_key', 'expires_at',
  'sponsor_signal', 'sponsor_confirmed',
] as const;

interface UpsertResult { saved: number; failedBatches: number; firstError: string | null }

async function upsertJobs(jobs: ScrapedJob[]): Promise<UpsertResult> {
  const result: UpsertResult = { saved: 0, failedBatches: 0, firstError: null };
  const BATCH = 50;
  for (let i = 0; i < jobs.length; i += BATCH) {
    const { error } = await sb.from('scraped_jobs').upsert(jobs.slice(i, i + BATCH), { onConflict: 'id' });
    if (error) {
      console.error(`  Upsert error (batch ${Math.floor(i / BATCH) + 1}):`, error.message);
      result.failedBatches++;
      result.firstError ??= error.message;
    } else {
      result.saved += Math.min(BATCH, jobs.length - i);
    }
  }
  return result;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const DRY_RUN  = process.env.DRY_RUN === 'true';
  const SKIP_JORA = process.env.SKIP_JORA === 'true';

  if (!DRY_RUN && (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  if (!DRY_RUN) {
    const { error: schemaErr } = await sb.from('scraped_jobs').select(REQUIRED_COLUMNS.join(',')).limit(1);
    if (schemaErr) {
      console.error(`\n❌ scraped_jobs schema check failed: ${schemaErr.message}`);
      console.error('   The production table is behind the code. Apply supabase/017_scraped_jobs.sql');
      console.error('   and supabase/020_jobs_v2.sql, then re-run this workflow.\n');
      process.exit(1);
    }
  }

  const sponsors = loadSponsors();
  console.log(`🔍 Scraping Australian IT jobs (Greenhouse + Lever + ATS APIs + ACS + Jora)...\n`);
  console.log(`   Sponsor overlay: ${sponsors.length} known 482 sponsors\n`);

  if (!DRY_RUN) {
    const { error: cleanErr } = await sb.from('scraped_jobs').delete().lt('expires_at', new Date().toISOString());
    if (cleanErr) console.warn('Cleanup warning:', cleanErr.message);
    else console.log('✓ Expired jobs cleaned\n');
  }

  console.log('📋 Greenhouse (direct API)...');
  const ghJobs = await scrapeGreenhouse();
  console.log(`  → ${ghJobs.length} Greenhouse jobs\n`);

  await sleep(SOURCE_DELAY_MS);

  console.log('📋 Lever (direct API)...');
  const lvJobs = await scrapeLever();
  console.log(`  → ${lvJobs.length} Lever jobs\n`);

  await sleep(SOURCE_DELAY_MS);

  console.log('📋 ACS TechCareers (RSS)...');
  const acsJobs = await scrapeACS();
  console.log(`  → ${acsJobs.length} ACS jobs\n`);

  // Direct ATS APIs (free, no auth). Removed Dec 2026 after months of zero
  // results: 80,000 Hours (no endpoint), APS Jobs (401, moved to Salesforce),
  // Oracle Taleo (every tenant "fetch failed"), State Gov boards (NSW 403 WAF,
  // WA 404, VIC/QLD 0).
  console.log('📋 Workday + Ashby + Smartrec + Hatch + Workable + Recruitee + Breezy + Comeet + iCIMS + SF (direct)...');
  const [wdRes, ashRes, srRes, hatchRes, wkRes, recRes, brzRes, cmtRes, icimsRes, sfRes] = await Promise.allSettled([
    scrapeWorkday(),
    scrapeAshby(),
    scrapeSmartrecruiters(),
    scrapeHatch(),
    scrapeWorkable(),
    scrapeRecruitee(),
    scrapeBreezy(),
    scrapeComeet(),
    scrapeICIMS(),
    scrapeSuccessFactors(),
  ]);
  const directRaw: RawSourceJob[] = [
    ...(wdRes.status    === 'fulfilled' ? wdRes.value    : []),
    ...(ashRes.status   === 'fulfilled' ? ashRes.value   : []),
    ...(srRes.status    === 'fulfilled' ? srRes.value    : []),
    ...(hatchRes.status === 'fulfilled' ? hatchRes.value : []),
    ...(wkRes.status    === 'fulfilled' ? wkRes.value    : []),
    ...(recRes.status   === 'fulfilled' ? recRes.value   : []),
    ...(brzRes.status   === 'fulfilled' ? brzRes.value   : []),
    ...(cmtRes.status   === 'fulfilled' ? cmtRes.value   : []),
    ...(icimsRes.status === 'fulfilled' ? icimsRes.value : []),
    ...(sfRes.status    === 'fulfilled' ? sfRes.value    : []),
  ];
  const directJobs: ScrapedJob[] = directRaw.map(fromRaw);
  const cnt = (r: PromiseSettledResult<RawSourceJob[]>) => r.status === 'fulfilled' ? r.value.length : 0;
  console.log(`  → WD ${cnt(wdRes)}, Ashby ${cnt(ashRes)}, Smartrec ${cnt(srRes)}, Hatch ${cnt(hatchRes)}, Workable ${cnt(wkRes)}, Recruitee ${cnt(recRes)}, Breezy ${cnt(brzRes)}, Comeet ${cnt(cmtRes)}, iCIMS ${cnt(icimsRes)}, SF ${cnt(sfRes)} (total ${directJobs.length})\n`);

  // Apify becomes opt-in fallback only — set USE_APIFY_FALLBACK=true to re-enable.
  let apifyJobs: ScrapedJob[] = [];
  if (process.env.APIFY_API_KEY && process.env.USE_APIFY_FALLBACK === 'true') {
    console.log('📋 Apify fallback (Workday + Ashby)...');
    const [wdApify, ashApify] = await Promise.all([fetchApifyWorkdayJobs(), fetchApifyAshbyJobs()]);
    apifyJobs = [...wdApify, ...ashApify] as unknown as ScrapedJob[];
    console.log(`  → ${apifyJobs.length} Apify jobs\n`);
  }

  // Jora (last — slower HTML scraper; skip with SKIP_JORA=true for quick probes)
  let joraJobs: ScrapedJob[] = [];
  if (!SKIP_JORA) {
    await sleep(SOURCE_DELAY_MS);
    console.log('📋 Jora (au.jora.com)...');
    const joraRaw = await scrapeJora();
    joraJobs = joraRaw.filter(j => isITJob(j.title));
    console.log(`  → ${joraRaw.length} raw → ${joraJobs.length} IT-filtered Jora jobs\n`);
  } else {
    console.log('📋 Jora — skipped (SKIP_JORA=true)\n');
  }

  // Combine, dedup, sponsor overlay
  const allRaw  = [...ghJobs, ...lvJobs, ...directJobs, ...apifyJobs, ...acsJobs, ...joraJobs];
  const allUniq = deduplicateJobs(allRaw);
  const withSponsor = applySponsorOverlay(refreshAttribution(allUniq), sponsors);
  const sponsorCount = withSponsor.filter(j => j.sponsor_signal).length;

  console.log(`📊 Total: ${allRaw.length} raw → ${allUniq.length} unique (${sponsorCount} with 482 sponsor signal)`);

  if (withSponsor.length === 0) {
    console.error('\n❌ Every source returned 0 jobs — scrapers are broken or blocked. Failing the run.');
    process.exit(1);
  }

  if (DRY_RUN) {
    console.log('\n🔍 DRY RUN — skipping Supabase upsert');
    return;
  }

  console.log('\n💾 Saving to Supabase...');
  const { saved, failedBatches, firstError } = await upsertJobs(withSponsor);
  if (failedBatches > 0) {
    // A green run that saved nothing hid a broken pipeline for three months —
    // any write failure must fail the workflow.
    console.error(`\n❌ ${failedBatches} batch(es) failed to save (${saved}/${withSponsor.length} saved). First error: ${firstError}`);
    process.exit(1);
  }
  console.log(`\n✅ Done — ${saved} jobs saved to scraped_jobs`);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });

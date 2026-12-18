import dotenv from 'dotenv';
import { existsSync } from 'fs';
if (existsSync('.env.local')) dotenv.config({ path: '.env.local' });
else dotenv.config();
import Parser from 'rss-parser';
import { claudeMessage, ClaudeQuotaError } from './llm-claude';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { commitAndPublish } from './lib/git-publish';
import {
  isAuVisaNewsRelevant,
  parseVisaEnrichment,
  type VisaNewsEnrichment,
} from './lib/visa-news-filter';


const parser  = new Parser({ timeout: 20000 });

// ── Config ────────────────────────────────────────────────────────
const MAX_PER_RUN   = 4;
const daysArg = process.argv.indexOf('--days');
const LOOKBACK_DAYS = daysArg >= 0 ? parseInt(process.argv[daysArg + 1], 10) : 1;
const OUT_DIR = path.join(process.cwd(), 'content', 'visa-news');
const REJECTED_FILE = path.join(process.cwd(), 'data', 'visa-news-rejected.json');
const MAX_REJECTED_SLUGS = 300;

function loadRejectedSlugs(): Set<string> {
  try {
    if (!fs.existsSync(REJECTED_FILE)) return new Set();
    const parsed = JSON.parse(fs.readFileSync(REJECTED_FILE, 'utf8'));
    return new Set(Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : []);
  } catch {
    return new Set();
  }
}

function saveRejectedSlugs(slugs: Set<string>): void {
  const trimmed = Array.from(slugs).slice(-MAX_REJECTED_SLUGS);
  fs.mkdirSync(path.dirname(REJECTED_FILE), { recursive: true });
  fs.writeFileSync(REJECTED_FILE, JSON.stringify(trimmed, null, 2) + '\n', 'utf8');
}

// requiresAuFilter: drop items whose title/excerpt does not mention Australia or
// a known Australian visa subclass. Required on broad/global feeds (ABC, SBS,
// study-international) so non-AU stories don't end up tagged "Australia".
//
// Old AU feeds dropped 2026-05-06 — all returned 404/403 or empty:
//   immi.homeaffairs.gov.au/news-media/rss      404
//   abf.gov.au/news-media/rss                   404
//   acs.org.au/news/rss                         403
//   migrationalliance.com.au/feed               404
//   universitiesaustralia.edu.au/feed           empty (channel only)
const RSS_FEEDS: { id: string; label: string; url: string; requiresAuFilter?: boolean }[] = [
  { id: 'abc-news',           label: 'ABC News Australia',     url: 'https://www.abc.net.au/news/feed/51120/rss.xml',  requiresAuFilter: true },
  { id: 'sbs-news',           label: 'SBS News',               url: 'https://www.sbs.com.au/news/feed',                requiresAuFilter: true },
  { id: 'study-international', label: 'Study International',   url: 'https://studyinternational.com/feed/',            requiresAuFilter: true },
];

// Items from feeds with requiresAuFilter are filtered via isAuVisaNewsRelevant()
// in scripts/lib/visa-news-filter.ts (strict AU + visa/migration signals + off-topic blocklist).

// Visa type keywords → subclass tags
const VISA_PATTERNS: { pattern: RegExp; types: string[] }[] = [
  { pattern: /\b482\b|TSS|Temporary Skill Shortage/i,          types: ['482'] },
  { pattern: /\b189\b|Skilled Independent/i,                   types: ['189'] },
  { pattern: /\b190\b|Skilled Nominated/i,                     types: ['190'] },
  { pattern: /\b485\b|Graduate Temporary/i,                    types: ['485'] },
  { pattern: /\b491\b|Skilled Work Regional/i,                 types: ['491'] },
  { pattern: /\b500\b|student visa|international student/i,    types: ['500'] },
  { pattern: /\bPR\b|permanent residence|permanent residency/i, types: ['PR'] },
  { pattern: /\bENS\b|\b186\b/i,                               types: ['186'] },
  { pattern: /\bRSMS\b|\b187\b/i,                              types: ['187'] },
  { pattern: /skilled migration|MLTSSL|STSOL/i,                types: ['skilled'] },
];

// Audience keywords
const AUDIENCE_PATTERNS: { pattern: RegExp; audience: string[] }[] = [
  { pattern: /international student|student visa|500/i, audience: ['students'] },
  { pattern: /482|TSS|skilled worker|sponsored/i,       audience: ['skilled-workers'] },
  { pattern: /permanent residence|PR|189|190|491/i,     audience: ['pr-applicants'] },
  { pattern: /graduate|485/i,                           audience: ['graduates'] },
  { pattern: /employer|sponsor|nomination/i,            audience: ['employers'] },
];

// ── Helpers ───────────────────────────────────────────────────────
function kebabCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s]+/g, '-')
    .slice(0, 60)
    .replace(/-+$/, '');
}

function formatDate(d: Date) { return d.toISOString().split('T')[0]; }

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

function classifyVisaTypes(text: string): string[] {
  const found = new Set<string>();
  for (const { pattern, types } of VISA_PATTERNS) {
    if (pattern.test(text)) types.forEach(t => found.add(t));
  }
  return found.size > 0 ? Array.from(found) : ['general'];
}

function classifyAudience(text: string): string[] {
  const found = new Set<string>();
  for (const { pattern, audience } of AUDIENCE_PATTERNS) {
    if (pattern.test(text)) audience.forEach(a => found.add(a));
  }
  return found.size > 0 ? Array.from(found) : ['skilled-workers'];
}

// ── Fetch items from one RSS feed ─────────────────────────────────
interface FeedItem {
  feedId:    string;
  source:    string;  // matches frontmatter 'source' field
  label:     string;
  title:     string;
  link:      string;
  isoDate:   string;
  excerpt:   string;
  slug:      string;
  visaTypes: string[];
  audience:  string[];
}

async function fetchFeed(feed: typeof RSS_FEEDS[0]): Promise<FeedItem[]> {
  try {
    console.log(`  Fetching ${feed.id}...`);
    const result = await parser.parseURL(feed.url);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - LOOKBACK_DAYS);

    return (result.items ?? [])
      .filter(item => item.isoDate && new Date(item.isoDate) >= cutoff)
      .filter(item => {
        if (!feed.requiresAuFilter) return true;
        const title = item.title ?? '';
        const excerpt = (item.contentSnippet ?? item.content ?? item.summary ?? '').replace(/<[^>]*>/g, '');
        return isAuVisaNewsRelevant(title, excerpt);
      })
      .map(item => {
        const title   = item.title ?? 'Untitled';
        const date    = item.isoDate ? formatDate(new Date(item.isoDate)) : formatDate(new Date());
        const slug    = `${date}-${feed.id}-${kebabCase(title)}`;
        const excerpt = (item.contentSnippet ?? item.content ?? item.summary ?? '')
          .replace(/<[^>]*>/g, '')
          .slice(0, 800);
        const combined = `${title} ${excerpt}`;
        return {
          feedId:    feed.id,
          source:    feed.id,
          label:     feed.label,
          title,
          link:      item.link ?? '',
          isoDate:   item.isoDate ?? '',
          excerpt,
          slug,
          visaTypes: classifyVisaTypes(combined),
          audience:  classifyAudience(combined),
        };
      });
  } catch (err) {
    console.warn(`  WARNING: ${feed.id} feed failed: ${(err as Error).message}`);
    return [];
  }
}

// ── Claude enrichment ─────────────────────────────────────────────
type Enrichment = VisaNewsEnrichment;

const SYSTEM_PROMPT = `You are a plain-English immigration explainer writing for skilled migrants and international students in Australia.
Your audience: people on 482, 485, 189, 190, or 500 visas — NOT lawyers, on tight timelines, anxious about their status.
First decide whether the article is genuinely about Australian visa policy, skilled migration, employer sponsorship, or international student visa rules.
If it is NOT (for example: general property prices, domestic interstate moves, health/euthanasia laws, crime, sports, overseas visas for Australians), return {"isRelevant": false} and nothing else.
Tone: direct, empathetic, never alarmist. Think "knowledgeable friend who works in immigration, not a lawyer giving you a bill."
Always include a reminder to consult a registered migration agent (MARA) where there is legal ambiguity.
Never give legal advice. Return valid JSON only.`;

async function enrich(item: FeedItem): Promise<Enrichment | null> {
  const prompt = `Source: ${item.label}
Title: ${item.title}
URL: ${item.link}
Excerpt: ${item.excerpt || '(no excerpt — infer from title)'}

Return JSON (set "isRelevant": false if this is NOT genuinely about Australian visa/migration/international-student rules):
{
  "isRelevant": true,
  "whatChanged": "2-3 sentences — what exactly changed or was announced? Be specific about dates, numbers, and visa subclasses.",
  "whatItMeansForYou": "2-3 sentences — practical consequence for the affected person. Start with 'If you are on a [visa type]...' where relevant.",
  "actionItems": ["- [ ] Concrete action step 1", "- [ ] Concrete action step 2", "- [ ] Concrete action step 3"],
  "whoIsAffected": "One sentence naming the specific audience (e.g. 'Primary 482 holders in regional NSW' or 'International students at Group of Eight universities').",
  "coverEmoji": "one emoji related to immigration/visas/Australia"
}`;

  try {
    const raw = await claudeMessage({
      model:  'claude-haiku-4-5-20251001',
      system: SYSTEM_PROMPT,
      prompt,
    });
    return parseVisaEnrichment(raw);
  } catch (err: unknown) {
    if (err instanceof ClaudeQuotaError) throw err;
    console.warn(`  WARNING: Claude failed for "${item.title}": ${(err as Error).message}`);
    return null;
  }
}

// ── Write markdown file ───────────────────────────────────────────
function writeMarkdown(item: FeedItem, enrichment: Enrichment | null): string {
  const tags = ['Visa', 'Australia', item.label];
  const emoji = enrichment?.coverEmoji ?? '🛂';
  const dateStr = item.isoDate ? formatDate(new Date(item.isoDate)) : formatDate(new Date());

  const safeTitle   = item.title.replace(/"/g, '\\"');
  const safeExcerpt = (item.excerpt || item.title).slice(0, 160).replace(/"/g, '\\"').replace(/\n/g, ' ');

  const frontmatter = `---
title: "${safeTitle}"
date: "${dateStr}"
source: "${item.source}"
source_url: "${item.link}"
excerpt: "${safeExcerpt}"
visa_types: ${JSON.stringify(item.visaTypes)}
audience: ${JSON.stringify(item.audience)}
tags: ${JSON.stringify(tags)}
coverEmoji: "${emoji}"
auto_generated: true
ai_enriched: ${enrichment !== null}
---

*Source: [${item.label}](${item.link}) — ${dateStr}*

> **Not legal advice.** Always consult a [MARA-registered migration agent](https://www.mara.gov.au/consumer-information/find-a-registered-migration-agent/) for your specific situation.

`;

  if (!enrichment) {
    return frontmatter + `## What changed\n\n${item.excerpt || item.title}\n`;
  }

  const actionItems = Array.isArray(enrichment.actionItems)
    ? enrichment.actionItems.map(a => a.startsWith('- [ ]') ? a : `- [ ] ${a.replace(/^-\s*/, '')}`).join('\n')
    : '- [ ] Review the full announcement on the official source';

  return frontmatter + `## What changed

${enrichment.whatChanged}

## What this means for you

${enrichment.whatItMeansForYou}

## Action items

${actionItems}

## Who is affected

${enrichment.whoIsAffected}

**Visa types:** ${item.visaTypes.join(', ')}
**Audience:** ${item.audience.join(', ')}
`;
}

// ── Main ──────────────────────────────────────────────────────────
async function main() {
  console.log(`\nVisa News pipeline (last ${LOOKBACK_DAYS} day${LOOKBACK_DAYS > 1 ? 's' : ''})\n`);

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  // 1. Fetch all feeds
  console.log('Fetching RSS feeds...');
  const allItems: FeedItem[] = [];
  for (const feed of RSS_FEEDS) {
    const items = await fetchFeed(feed);
    allItems.push(...items);
    console.log(`  ${feed.id}: ${items.length} recent item${items.length !== 1 ? 's' : ''}`);
  }

  // 2. Deduplicate — skip slugs that already have files or were previously rejected as off-topic
  const rejectedSlugs = loadRejectedSlugs();
  const newItems = allItems.filter(item => {
    const filePath = path.join(OUT_DIR, `${item.slug}.md`);
    return !fs.existsSync(filePath) && !rejectedSlugs.has(item.slug);
  });

  console.log(`\n${newItems.length} new item${newItems.length !== 1 ? 's' : ''} (${allItems.length - newItems.length} already exist)\n`);

  if (newItems.length === 0) {
    console.log('Nothing new today — exiting.');
    process.exit(0);
  }

  // 3. Process newest items up to MAX_PER_RUN
  const toProcess = newItems
    .sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime())
    .slice(0, MAX_PER_RUN);

  console.log(`Enriching ${toProcess.length} item${toProcess.length !== 1 ? 's' : ''} with Claude...\n`);

  const written: string[] = [];
  let rejectedChanged = false;
  let quotaExhausted = false;
  const requiresFilterById = new Map(RSS_FEEDS.map(f => [f.id, Boolean(f.requiresAuFilter)]));
  for (const item of toProcess) {
    process.stdout.write(`  -> [${item.feedId}] ${item.title.slice(0, 60)}... `);
    let enrichment: Enrichment | null = null;
    if (!quotaExhausted) {
      try {
        enrichment = await enrich(item);
      } catch (err) {
        if (err instanceof ClaudeQuotaError) {
          quotaExhausted = true;
          console.log('quota hit — skipping remaining broad-feed items');
        } else {
          throw err;
        }
      }
    }
    if (enrichment && !enrichment.isRelevant) {
      rejectedSlugs.add(item.slug);
      rejectedChanged = true;
      console.log('skipped (off-topic)');
      if (!quotaExhausted) await sleep(500);
      continue;
    }
    if (!enrichment && requiresFilterById.get(item.feedId)) {
      console.log('skipped (unverified — enrichment unavailable)');
      continue;
    }
    const md = writeMarkdown(item, enrichment);
    const filePath = path.join(OUT_DIR, `${item.slug}.md`);
    fs.writeFileSync(filePath, md, 'utf8');
    written.push(filePath);
    if (!quotaExhausted || enrichment) {
      console.log(enrichment ? 'enriched' : 'plain');
    }
    if (!quotaExhausted) await sleep(1000);
  }

  if (rejectedChanged) {
    saveRejectedSlugs(rejectedSlugs);
  }

  console.log(`\nWrote ${written.length} file${written.length !== 1 ? 's' : ''} to content/visa-news/`);

  const filesToCommit = rejectedChanged ? [...written, REJECTED_FILE] : written;
  if (filesToCommit.length === 0) {
    console.log('No relevant articles after enrichment — skipping commit.');
    process.exit(0);
  }

  // 4. Commit and publish (direct to main, or via auto-merge PR under branch protection)
  console.log('\nPublishing to GitHub...');
  const dateStr = formatDate(new Date());
  await commitAndPublish({
    add: filesToCommit,
    message: written.length > 0
      ? `visa-news: ${written.length} new article${written.length !== 1 ? 's' : ''} ${dateStr}`
      : `visa-news: record rejected off-topic slugs ${dateStr}`,
  });
}

main().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});

import 'dotenv/config';
import axios from 'axios';
import { claudeMessage, ClaudeQuotaError } from './llm-claude';
import fs from 'fs';
import path from 'path';
import { commitAndPublish } from './lib/git-publish';
import {
  RULES, assessRepo, rankByStarsPerDay, recentlyFeaturedRepos, extractQuickStart, factsLine, clipToSentence, workflowMarkdown,
  type Assessment, type GithubRepo,
} from './lib/githot-select';



// ── Types ────────────────────────────────────────────────────────
interface Candidate extends GithubRepo {
  readme?: string;
}

interface RepoWriteUp {
  tldr:        string;
  useCase:     string;
  workflow?:   string;
  careerAngle: string;
}

interface Pick {
  assessment: Assessment;
  readme?:    string;
  writeUp:    RepoWriteUp;
}

const args    = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');   // print the selection + post, publish nothing
const NO_LLM  = args.includes('--no-llm');    // skip Claude; write-ups fall back to the repo description
const OUT_ARG = args.find(a => a.startsWith('--out='))?.slice('--out='.length);

function ghHeaders(): Record<string, string> {
  const h: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) h['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

// ── 1. Candidates: repos created in the last RULES.maxAgeDays days, by stars ──
async function fetchCandidates(now: Date): Promise<Candidate[]> {
  const since = new Date(now.getTime() - RULES.maxAgeDays * 86_400_000).toISOString().split('T')[0];
  console.log(`🔍 GitHub search: created:>${since} stars:>100, sorted by stars (top 50)`);
  const { data } = await axios.get('https://api.github.com/search/repositories', {
    headers: ghHeaders(),
    params: { q: `created:>${since} stars:>100 fork:false archived:false`, sort: 'stars', order: 'desc', per_page: 50 },
    timeout: 15000,
  });
  return data.items as Candidate[];
}

/** Contributor count, capped at 100 (one page). Null if GitHub can't say yet. */
async function fetchContributors(fullName: string): Promise<number | null> {
  try {
    const { data, status } = await axios.get(`https://api.github.com/repos/${fullName}/contributors`, {
      headers: ghHeaders(), params: { per_page: 100 }, timeout: 8000, validateStatus: s => s < 500,
    });
    if (status !== 200 || !Array.isArray(data)) return null;
    return data.length;
  } catch {
    return null;
  }
}

async function fetchReadme(fullName: string): Promise<string | undefined> {
  try {
    const { data } = await axios.get(`https://api.github.com/repos/${fullName}/readme`, { headers: ghHeaders(), timeout: 8000 });
    return Buffer.from(data.content, 'base64').toString('utf8');
  } catch {
    // Fallback: raw file on the default branch (no API quota, works without a token).
    for (const name of ['README.md', 'readme.md', 'README']) {
      try {
        const { data } = await axios.get(`https://raw.githubusercontent.com/${fullName}/HEAD/${name}`, { timeout: 8000, responseType: 'text' });
        if (typeof data === 'string' && data.length > 0) return data;
      } catch { /* try next */ }
    }
    return undefined;
  }
}

function readRecentPosts(dir: string): { date: string; body: string }[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .map(f => ({ date: f.slice(0, 10), body: fs.readFileSync(path.join(dir, f), 'utf8') }));
}

// ── 2. Select: apply every rule, log every reason ─────────────────
async function selectRepos(now: Date, dir: string): Promise<Assessment[]> {
  const candidates = await fetchCandidates(now);
  const recentlyFeatured = recentlyFeaturedRepos(readRecentPosts(dir), now);
  const first = candidates.map(repo => assessRepo(repo, { now, recentlyFeatured }));

  // Contributor counts cost one API call each, so only fetch them for repos passing everything else.
  const shortlist = rankByStarsPerDay(first.filter(a => a.rejected.length === 0));
  const finalists: Assessment[] = [];
  for (const a of shortlist) {
    if (finalists.length >= RULES.maxPerPost) break;
    const contributors = await fetchContributors(a.repo.full_name);
    const again = assessRepo(a.repo, { now, recentlyFeatured, contributors, requireContributors: true });
    const idx = first.findIndex(x => x.repo.full_name === a.repo.full_name);
    first[idx] = again;
    if (again.rejected.length === 0) finalists.push(again);
  }

  console.log(`\n📋 ${candidates.length} candidates → ${finalists.length} picked\n`);
  console.log('  (👥 = contributors, fetched only for repos that pass every other rule; - = not fetched)\n');
  for (const a of first) {
    const tag = finalists.includes(a) ? 'PICK' : a.rejected.length ? 'drop' : 'spare';
    const c = a.facts.contributors;
    const contrib = c === null ? '   -' : c >= 100 ? ' 100+' : String(c).padStart(4);
    console.log(`  ${tag.padEnd(5)} ${a.repo.full_name.padEnd(42)} ★${String(a.facts.stars).padStart(6)} ${String(a.facts.starsPerDay).padStart(5)}/day  👥${contrib}  ${a.rejected.join('; ')}`);
  }
  return finalists;
}

// ── 3. Write-up: Claude summarises the README for job seekers ──────
const SYSTEM = `You write short, factual notes about open-source GitHub repos for international IT graduates looking for software jobs in Australia.

Rules:
- Use ONLY what the README and description say. If the README doesn't say something, don't claim it.
- Never say why a repo is popular or trending, and never guess at star counts, adoption or who uses it.
- Never write install or usage commands — the post copies those from the README itself.
- No hype words ("game-changer", "revolutionary"). Australian English.
Return valid JSON only.`;

async function writeUp(repo: Candidate, readme: string | undefined, attempt = 1): Promise<RepoWriteUp> {
  const fallback: RepoWriteUp = { tldr: repo.description ?? '', useCase: '', careerAngle: '' };
  if (NO_LLM) return fallback;
  const prompt = `
Repo: ${repo.full_name}
Language: ${repo.language ?? 'unknown'}
Topics: ${(repo.topics ?? []).join(', ') || 'none listed'}
Description: ${repo.description ?? 'no description'}
README (first 6,000 characters):
${readme?.slice(0, 6000) ?? '(no README available)'}

For workflow, give three short plain-text steps (under 100 characters each) only if the README supports all three. Otherwise return []. No commands or invented measurements.
Return JSON:
{
  "tldr": "one sentence: what this repo does",
  "useCase": "One sentence explaining when to use it. Attribute performance claims to the author.",
  "workflow": ["A specific sample input or starting state", "One action using this tool", "An observable result to check"],
  "careerAngle": "Suggest one small portfolio artefact and a failure case to test in under 250 characters."
}`;

  let raw: string;
  try {
    raw = await claudeMessage({ model: 'claude-sonnet-4-6', system: SYSTEM, prompt });
  } catch (err: unknown) {
    if (err instanceof ClaudeQuotaError) throw err;
    if (attempt <= 3) {
      await sleep(attempt * 8000);
      return writeUp(repo, readme, attempt + 1);
    }
    throw err;
  }
  try {
    const parsed = JSON.parse(raw.match(/\{[\s\S]*\}/)?.[0] ?? '');
    const str = (v: unknown, max: number) => (typeof v === 'string' ? clipToSentence(v, max) : '');
    const out = { workflow: readme ? workflowMarkdown(parsed.workflow) : '', tldr: str(parsed.tldr, 300), useCase: str(parsed.useCase, 700), careerAngle: str(parsed.careerAngle, 400) };
    return out.tldr ? out : fallback;
  } catch {
    return fallback;
  }
}

// ── 4. Markdown ───────────────────────────────────────────────────
function formatDate(d: Date) { return d.toISOString().split('T')[0]; }
function formatDisplay(d: Date) {
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function repoToMd(p: Pick, index: number): string {
  const { repo, facts } = p.assessment;
  const topics = (repo.topics ?? []).slice(0, 4).map(t => `\`${t}\``).join(' ');
  const quick  = extractQuickStart(p.readme);
  const parts  = [
    `## ${index + 1}. [${repo.full_name}](${repo.html_url})`,
    factsLine(facts, repo.language) + (topics ? `\n\n${topics}` : ''),
    p.writeUp.tldr,
  ];
  if (p.writeUp.useCase) parts.push(`**Use case**\n\n${p.writeUp.useCase}`);
  if (p.writeUp.workflow) parts.push(p.writeUp.workflow);
  const pipesToShell = quick && /\b(curl|wget)\b[^\n]*\|\s*(sudo\s+)?(ba|z)?sh\b/.test(quick.code);
  parts.push(quick
    ? `**Quick start** *(copied from the README — not run by us)*\n\n\`\`\`${quick.lang}\n${quick.code}\n\`\`\``
      + (pipesToShell ? '\n\n*This pipes a script from the internet straight into your shell. Open the script and read it before you run it.*' : '')
    : `**Quick start**\n\nFor setup instructions, see [the repo](${repo.html_url}#readme).`);
  if (p.writeUp.careerAngle) parts.push(`**For your portfolio or interviews**\n\n${p.writeUp.careerAngle}`);
  return parts.join('\n\n');
}

function writePost(picks: Pick[], date: Date): string {
  const frontmatter = `---
title: "GitHub Hot — ${formatDisplay(date)}"
date: "${formatDate(date)}"
excerpt: "${picks.length} new open-source repos ranked by stars per day, including ${picks.slice(0, 3).map(p => p.assessment.repo.full_name.split('/').pop()).join(', ')}."
tags: ["GitHub", "Open Source", "Tools"]
coverEmoji: "🔥"
auto_generated: true
---

*${picks.length} repos created in the last ${RULES.maxAgeDays} days, ranked by average stars per day. Each one has an open-source licence, is written in a language common in Australian tech job ads, has at least ${RULES.minContributors} contributors and forks of at least ${RULES.minForkRatio * 100}% of its stars, was updated in the past week, and hasn't appeared here in the last ${RULES.dedupeDays} days. Star and fork counts are from the GitHub API on ${formatDisplay(date)}.*

---

`;
  return frontmatter + picks.map(repoToMd).join('\n\n---\n\n') + '\n';
}

// ── Main ─────────────────────────────────────────────────────────
async function main() {
  console.log(`🚀 GitHub Hot pipeline${DRY_RUN ? ' (dry run)' : ''}\n`);
  const now      = new Date();
  const dir      = path.join(process.cwd(), 'content', 'githot');
  const filePath = OUT_ARG ?? path.join(dir, `${formatDate(now)}.md`);

  if (!DRY_RUN && fs.existsSync(filePath)) {
    console.log(`✅ GitHub Hot for ${formatDate(now)} already exists — skipping.`);
    process.exit(0);
  }

  const finalists = await selectRepos(now, dir);
  if (finalists.length < RULES.minPerPost) {
    console.warn(`\n⚠️  Only ${finalists.length} repos passed the rules (need ${RULES.minPerPost}). No post today.`);
    process.exit(0);
  }

  console.log(`\n🤖 Writing up ${finalists.length} repos${NO_LLM ? ' (no LLM)' : ''}...\n`);
  const picks: Pick[] = [];
  for (const a of finalists) {
    process.stdout.write(`   → ${a.repo.full_name}... `);
    const readme = await fetchReadme(a.repo.full_name);
    try {
      picks.push({ assessment: a, readme, writeUp: await writeUp(a.repo, readme) });
      console.log('✓');
    } catch (err) {
      if (err instanceof ClaudeQuotaError) { console.log('quota hit — stopping'); break; }
      console.log(`✗ skipped (${(err as Error).message.slice(0, 50)})`);
    }
    if (!NO_LLM) await sleep(1500);
  }

  if (picks.length < RULES.minPerPost) {
    console.warn(`\n⚠️  Only ${picks.length} write-ups produced. Skipping post — will retry next window.`);
    process.exit(0);
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, writePost(picks, now), 'utf8');
  console.log(`\n📝 Post written → ${path.relative(process.cwd(), filePath)}`);

  if (DRY_RUN) { console.log('Dry run — not publishing.'); return; }
  console.log('\n📤 Publishing to GitHub...');
  await commitAndPublish({ add: [filePath], message: `githot: GitHub Hot ${formatDate(now)}` });
}

main().catch(err => {
  console.error('❌ Failed:', err);
  process.exit(1);
});

/**
 * discover-ats-employers.ts — grow and prune the employer board lists that
 * scripts/scrape-au-jobs.ts reads (data/au-{greenhouse,lever,ashby,
 * smartrecruiters,workable}-slugs.json).
 *
 *  1. Re-check every listed board: boards that now 404 are removed; boards
 *     with no Australian roles right now are reported but kept (hiring is
 *     seasonal).
 *  2. For each company in data/au-employer-candidates.json that isn't listed
 *     yet, try likely board slugs on each ATS and add the first board that
 *     currently has at least one Australian role.
 *
 * Runs monthly in .github/workflows/discover-employers.yml, which opens a PR
 * with the changes. Local: npx tsx scripts/discover-ats-employers.ts
 *   DRY_RUN=true   — report only, don't write files
 *   REPORT_PATH=…  — also write the markdown report to this file
 */

import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'fs';
import {
  ATS_LIST, mergeSlugList, probe, slugCandidates, slugOf, smartRecruitersVariants,
  type Ats, type Candidate, type ProbeResult, type SlugEntry,
} from './sources/discovery';
import { normaliseCompany } from '../lib/jobs/classify';

const FILES: Record<Ats, string> = {
  greenhouse:      'data/au-greenhouse-slugs.json',
  lever:           'data/au-lever-slugs.json',
  ashby:           'data/au-ashby-slugs.json',
  smartrecruiters: 'data/au-smartrecruiters-slugs.json',
  workable:        'data/au-workable-slugs.json',
};

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

function readList(path: string): SlugEntry[] {
  if (!existsSync(path)) return [];
  const d = JSON.parse(readFileSync(path, 'utf8'));
  return Array.isArray(d) ? d : [];
}

interface Found { ats: Ats; slug: string; company: string; r: ProbeResult }

async function main() {
  const DRY_RUN = process.env.DRY_RUN === 'true';
  const candidates = JSON.parse(readFileSync('data/au-employer-candidates.json', 'utf8')) as Candidate[];
  const lists = Object.fromEntries(ATS_LIST.map(a => [a, readList(FILES[a])])) as Record<Ats, SlugEntry[]>;
  let probes = 0, answered = 0;
  const run = async (ats: Ats, slug: string) => {
    probes++;
    const r = await probe(ats, slug);
    if (r.exists !== null) answered++;
    return r;
  };

  // ── 1. Re-check listed boards ──────────────────────────────────────────────
  const dead: Record<Ats, Set<string>> = Object.fromEntries(ATS_LIST.map(a => [a, new Set<string>()])) as Record<Ats, Set<string>>;
  const idle: string[] = [];
  await Promise.all(ATS_LIST.map(async ats => {
    for (const entry of lists[ats]) {
      const slug = slugOf(entry);
      const r = await run(ats, slug);
      if (r.exists === false) dead[ats].add(slug.toLowerCase());
      else if (r.exists && r.au === 0) idle.push(`${ats}/${slug} (${r.total} roles, none in AU)`);
      await sleep(250);
    }
  }));

  // ── 2. Discover new boards ─────────────────────────────────────────────────
  const listedSlugs = new Set(ATS_LIST.flatMap(a => lists[a].map(e => `${a}:${slugOf(e).toLowerCase()}`)));
  const listedCompanies = new Set(ATS_LIST.flatMap(a => lists[a].map(e => normaliseCompany(typeof e === 'string' ? e : e.company))));
  const found: Found[] = [];
  const missed: string[] = [];

  for (const c of candidates) {
    if (listedCompanies.has(normaliseCompany(c.name))) continue;
    let hit: Found | null = null;
    for (const slug of slugCandidates(c)) {
      const tries = ATS_LIST.flatMap(ats =>
        (ats === 'smartrecruiters' ? smartRecruitersVariants(slug) : [slug])
          .filter(s => !listedSlugs.has(`${ats}:${s.toLowerCase()}`))
          .map(s => ({ ats, s })));
      const results = await Promise.all(tries.map(async t => ({ ...t, r: await run(t.ats, t.s) })));
      const best = results.filter(x => x.r.au > 0).sort((a, b) => b.r.auIT - a.r.auIT || b.r.au - a.r.au)[0];
      if (best) { hit = { ats: best.ats, slug: best.s, company: c.name, r: best.r }; break; }
      await sleep(300);
    }
    if (hit) { found.push(hit); console.log(`  + ${hit.company}: ${hit.ats}/${hit.slug} (${hit.r.au} AU roles, ${hit.r.auIT} IT)`); }
    else missed.push(c.name);
  }

  // If almost nothing answered, the network is blocked — don't pretend the boards are fine.
  if (answered < probes * 0.2) {
    console.error(`\n❌ Only ${answered}/${probes} probes got an answer — ATS hosts look unreachable. Nothing written.`);
    process.exit(1);
  }

  // ── 3. Write lists + report ────────────────────────────────────────────────
  const changes: string[] = [];
  for (const ats of ATS_LIST) {
    const added = found.filter(f => f.ats === ats).map(f => ({ slug: f.slug, company: f.company }));
    const next = mergeSlugList(lists[ats], added, dead[ats]);
    const removed = [...dead[ats]];
    if (added.length || removed.length) {
      changes.push(`- **${ats}**: ${lists[ats].length} → ${next.length}` +
        (added.length ? ` · added ${added.map(a => `\`${a.slug}\``).join(', ')}` : '') +
        (removed.length ? ` · removed (404) ${removed.map(s => `\`${s}\``).join(', ')}` : ''));
      if (!DRY_RUN) writeFileSync(FILES[ats], JSON.stringify(next, null, 2) + '\n');
    }
  }

  const report = [
    '### Employer board discovery',
    '',
    `${probes} board lookups · ${found.length} new boards · ${ATS_LIST.reduce((n, a) => n + dead[a].size, 0)} dead boards removed`,
    '',
    changes.length ? changes.join('\n') : '_No list changes._',
    '',
    found.length ? '**New boards (Australian roles at time of check):**\n' + found.map(f => `- ${f.company} — ${f.ats}/\`${f.slug}\`: ${f.r.au} AU roles (${f.r.auIT} IT)`).join('\n') : '',
    '',
    idle.length ? `<details><summary>${idle.length} listed boards with no Australian roles right now (kept)</summary>\n\n${idle.map(i => `- ${i}`).join('\n')}\n</details>` : '',
    '',
    missed.length ? `<details><summary>${missed.length} candidates not found on a public ATS board</summary>\n\n${missed.join(', ')}\n</details>` : '',
  ].join('\n');

  console.log('\n' + report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
  if (process.env.REPORT_PATH) writeFileSync(process.env.REPORT_PATH, report + '\n');
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });

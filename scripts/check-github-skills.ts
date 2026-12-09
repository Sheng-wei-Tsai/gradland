/**
 * Checks every course in lib/github-skills.ts against the github.com/skills org:
 * the repo must exist, must not be archived, and must still be a template
 * (the "Start course" link uses GitHub's "use this template" flow).
 *
 * Also lists active template courses in the org that we don't feature yet,
 * so new official courses get noticed.
 *
 *   npx tsx scripts/check-github-skills.ts        # exits 1 on any problem
 *
 * Uses the Search API (org:skills), so one or two requests cover the whole org.
 */
import { ALL_GH_COURSES } from '../lib/github-skills';

interface OrgRepo { name: string; archived: boolean; is_template: boolean; pushed_at: string }

/** Active official courses we deliberately don't list, with the reason. */
const NOT_LISTED: Record<string, string> = {
  'exercise-template': 'template for authoring courses, not a course',
  'ship-with-quality': 'needs an organisation with GitHub Code Quality; not available on personal accounts',
};

async function fetchOrgRepos(): Promise<OrgRepo[]> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const out: OrgRepo[] = [];
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(`https://api.github.com/search/repositories?q=org:skills&per_page=100&page=${page}`, { headers });
    if (!res.ok) throw new Error(`GitHub search failed: HTTP ${res.status}`);
    const data = await res.json() as { total_count: number; items: OrgRepo[] };
    out.push(...data.items);
    if (out.length >= data.total_count || data.items.length === 0) break;
  }
  return out;
}

async function main() {
  const org = await fetchOrgRepos();
  const byName = new Map(org.map(r => [r.name.toLowerCase(), r]));
  const problems: string[] = [];

  for (const c of ALL_GH_COURSES) {
    const r = byName.get(c.id.toLowerCase());
    if (!r) problems.push(`${c.id}: no such repo in github.com/skills`);
    else if (r.archived) problems.push(`${c.id}: archived by GitHub (last push ${r.pushed_at.slice(0, 10)})`);
    else if (!r.is_template) problems.push(`${c.id}: no longer a template repo, so the start link breaks`);
  }

  const featured = new Set(ALL_GH_COURSES.map(c => c.id.toLowerCase()));
  const unfeatured = org.filter(r => r.is_template && !r.archived && !featured.has(r.name.toLowerCase()) && !(r.name in NOT_LISTED));

  console.log(`Checked ${ALL_GH_COURSES.length} courses against ${org.length} repos in github.com/skills.`);
  if (unfeatured.length) {
    console.log(`\nActive courses we don't list yet (${unfeatured.length}):`);
    for (const r of unfeatured) console.log(`  - ${r.name} (last push ${r.pushed_at.slice(0, 10)})`);
  }
  if (problems.length) {
    console.error(`\n${problems.length} problem(s):`);
    for (const p of problems) console.error(`  ✗ ${p}`);
    process.exit(1);
  }
  console.log('\n✓ Every listed course exists, is active and is a template.');
}

main().catch(err => { console.error(err); process.exit(1); });

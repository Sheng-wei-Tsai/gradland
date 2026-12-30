/**
 * GitHub Hot — candidate selection and the facts we print about each repo.
 *
 * Pure functions only (no network) so the rules are unit-tested and the
 * daily script (scripts/run-githot.ts) can log exactly why each repo was
 * kept or dropped.
 *
 * What the post claims, and what backs each claim:
 *   - "stars", "forks", "licence", "created", "last push" → GitHub REST API fields, printed as-is.
 *   - "≈N stars/day"     → stars ÷ days since creation (our arithmetic, labelled as an average).
 *   - "contributors"     → GitHub contributors API count (first page of 100, so "100+" when capped).
 *   - "Quick start"      → a fenced code block copied verbatim from the README; never generated.
 * Nothing in the post says *why* a repo is popular: we can't verify that.
 */

export interface GithubRepo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  created_at: string;
  pushed_at: string;
  archived?: boolean;
  fork?: boolean;
  license?: { spdx_id: string | null } | null;
}

/** Languages that show up in Australian software / data / cloud job ads. */
export const JOB_STACK_LANGUAGES = new Set([
  'TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'C#', 'Kotlin', 'Rust', 'Swift',
  'PHP', 'Ruby', 'Dart', 'Scala', 'C++', 'C', 'HCL', 'Shell', 'Jupyter Notebook', 'Vue', 'Svelte', 'SQL',
]);

/**
 * Off-topic or legally risky for a careers audience: cheats, piracy, credential stealers,
 * crypto pump schemes. Matched on name, description and topics.
 * ("emulator" alone is fine — Android emulators are normal test tooling; see GAME_EMULATION.)
 */
export const BLOCKED_TERMS =
  /\b(roms?|game cheats?|cheat (?:engine|menus?|codes?)|aimbot|crack(?:ed|s)?|keygen|pira(?:cy|ted)|warez|torrent(?:s|ing)?|jailbreak|stealer|ddos|memecoin|nsfw|unblocked|airdrop (?:farm|hunt|claim)\w*)\b/i;

/** Console/game emulation (copyright risk): an emulation word AND a console/game word. */
const EMULATION = /\bemulat(?:e|es|or|ors|ion|ing)\b|\bcompatibility layer\b/i;
const CONSOLE = /\b(xbox|playstation|ps[1-5]|nintendo|switch|wii|gamecube|n64|gba|nds|3ds|snes|nes|sega|arcade|game(?:s)?)\b/i;

export const RULES = {
  /** Only repos created within this many days are candidates. */
  maxAgeDays: 30,
  /** Must have been pushed to within this many days. */
  maxDaysSincePush: 7,
  /** Forks ÷ stars below this looks like stars without use (bought or purely viral). */
  minForkRatio: 0.01,
  /** Single-author repos are often demos; we want something a team maintains. */
  minContributors: 2,
  /** Skip repos featured in GitHub Hot within this many days. */
  dedupeDays: 21,
  minPerPost: 3,
  maxPerPost: 5,
} as const;

const DAY = 86_400_000;

export interface RepoFacts {
  stars: number;
  forks: number;
  ageDays: number;
  starsPerDay: number;
  forkRatio: number;
  daysSincePush: number;
  licence: string | null;
  contributors: number | null;
}

export function repoFacts(repo: GithubRepo, now: Date, contributors: number | null = null): RepoFacts {
  const ageDays = Math.max(1, Math.round((now.getTime() - Date.parse(repo.created_at)) / DAY));
  const spdx = repo.license?.spdx_id ?? null;
  return {
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    ageDays,
    starsPerDay: Math.round(repo.stargazers_count / ageDays),
    forkRatio: repo.stargazers_count > 0 ? repo.forks_count / repo.stargazers_count : 0,
    daysSincePush: Math.max(0, Math.floor((now.getTime() - Date.parse(repo.pushed_at)) / DAY)),
    licence: spdx && spdx !== 'NOASSERTION' ? spdx : null,
    contributors,
  };
}

export interface Assessment {
  repo: GithubRepo;
  facts: RepoFacts;
  /** Empty = passes every rule. */
  rejected: string[];
}

/**
 * Check one repo against every rule and return all the reasons it fails (not just the first),
 * so the run log shows the full picture. On the first pass contributors aren't fetched yet
 * (null passes); the final pass sets `requireContributors` so an unknown count is rejected.
 */
export function assessRepo(
  repo: GithubRepo,
  opts: {
    now: Date;
    recentlyFeatured: Set<string>;
    contributors?: number | null;
    /** Final pass: a contributor count GitHub couldn't give us is a rejection, not a pass. */
    requireContributors?: boolean;
  },
): Assessment {
  const facts = repoFacts(repo, opts.now, opts.contributors ?? null);
  const rejected: string[] = [];
  const haystack = [repo.name, repo.description ?? '', ...(repo.topics ?? [])].join(' ');
  const blocked = haystack.match(BLOCKED_TERMS)
    ?? (EMULATION.test(haystack) && CONSOLE.test(haystack) ? ['game emulation'] : null);

  if (repo.fork) rejected.push('is a fork');
  if (repo.archived) rejected.push('archived');
  if (!repo.description?.trim()) rejected.push('no description');
  if (facts.ageDays > RULES.maxAgeDays) rejected.push(`created ${facts.ageDays} days ago (> ${RULES.maxAgeDays})`);
  if (facts.daysSincePush > RULES.maxDaysSincePush) rejected.push(`no push for ${facts.daysSincePush} days`);
  if (!facts.licence) rejected.push('no licence');
  if (!repo.language || !JOB_STACK_LANGUAGES.has(repo.language)) rejected.push(`language ${repo.language ?? 'unknown'} not in AU job stack`);
  if (blocked) rejected.push(`off-topic term "${blocked[0]}"`);
  if (facts.forkRatio < RULES.minForkRatio) rejected.push(`fork ratio ${(facts.forkRatio * 100).toFixed(2)}% < ${RULES.minForkRatio * 100}%`);
  if (facts.contributors === null) {
    if (opts.requireContributors) rejected.push('contributor count unavailable');
  } else if (facts.contributors < RULES.minContributors) {
    rejected.push(`${facts.contributors} contributor(s)`);
  }
  if (opts.recentlyFeatured.has(repo.full_name.toLowerCase())) rejected.push(`featured in the last ${RULES.dedupeDays} days`);

  return { repo, facts, rejected };
}

/** Rank passing repos by average stars per day since creation (not total stars). */
export function rankByStarsPerDay(list: Assessment[]): Assessment[] {
  return [...list].sort((a, b) => b.facts.starsPerDay - a.facts.starsPerDay || b.facts.stars - a.facts.stars);
}

/**
 * Repos featured in GitHub Hot posts dated within `days` of `now`.
 * `posts` = [{ date: 'YYYY-MM-DD', body: markdown }].
 */
export function recentlyFeaturedRepos(posts: { date: string; body: string }[], now: Date, days: number = RULES.dedupeDays): Set<string> {
  const out = new Set<string>();
  const cutoff = now.getTime() - days * DAY;
  for (const p of posts) {
    if (Date.parse(p.date) < cutoff) continue;
    for (const m of p.body.matchAll(/^## \d+\. \[([^\]]+)\]\(https:\/\/github\.com\//gm)) out.add(m[1].toLowerCase());
  }
  return out;
}

const INSTALL_HINT = /\b(npm (i|install)|npx |pnpm (add|dlx)|yarn (add|dlx)|bun (add|x)|pip3? install|uv (add|pip|tool|venv)|pipx install|go (install|get)|cargo (install|add)|brew install|docker (run|compose)|git clone|curl .*\|\s*(ba)?sh)\b/;
/** The command has to start a line (optionally after "$ " or "sudo "): prose that merely mentions one doesn't count. */
const INSTALL_LINE = new RegExp(`^[ \\t]*(?:\\$[ \\t]+)?(?:sudo[ \\t]+)?(?:${INSTALL_HINT.source})`, 'm');

/**
 * The first fenced code block in the README that contains an install/run command,
 * returned verbatim (trimmed, max 12 lines). Null when the README has none.
 */
export function extractQuickStart(readme: string | undefined): { lang: string; code: string } | null {
  if (!readme) return null;
  for (const m of readme.matchAll(/^(```|~~~)([\w+-]*)[^\n]*\n([\s\S]*?)^\1\s*$/gm)) {
    const code = m[3].replace(/\s+$/, '');
    if (!INSTALL_LINE.test(code)) continue;
    const lines = code.split('\n');
    return { lang: m[2] || 'bash', code: lines.length > 12 ? lines.slice(0, 12).join('\n') + '\n# … (see README)' : code };
  }
  return null;
}

/**
 * "**13,708 stars** · created 6 days ago (≈2,285/day) · 412 forks · 9 contributors · MIT licence · Rust"
 * (stars first and language last: lib/posts.ts parses both from this line for cards.)
 */
export function factsLine(f: RepoFacts, language: string | null): string {
  const n = (x: number) => x.toLocaleString('en-AU');
  const contrib = f.contributors === null ? null : f.contributors >= 100 ? '100+ contributors' : `${f.contributors} contributor${f.contributors === 1 ? '' : 's'}`;
  return [
    `**${n(f.stars)} stars**`,
    `created ${f.ageDays} day${f.ageDays === 1 ? '' : 's'} ago (≈${n(f.starsPerDay)}/day)`,
    `${n(f.forks)} forks`,
    contrib,
    f.licence ? `${f.licence} licence` : null,
    language,
  ].filter(Boolean).join(' · ');
}

/**
 * Shorten LLM text to at most `max` characters without cutting mid-word:
 * keep whole sentences when possible, otherwise stop at a word and add "…".
 */
export function clipToSentence(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max);
  const lastEnd = Math.max(...['. ', '! ', '? '].map(p => head.lastIndexOf(p)));
  if (lastEnd >= max * 0.3) return head.slice(0, lastEnd + 1);
  const lastSpace = head.slice(0, max - 1).lastIndexOf(' ');
  return (lastSpace > 0 ? head.slice(0, lastSpace) : head.slice(0, max - 1)).replace(/[,;:\s]+$/, '') + '…';
}

/** A backtick fence longer than any backtick run inside `code`, so README code that itself contains ``` can't close it early. */
export function fenceFor(code: string): string {
  const longest = Math.max(0, ...(code.match(/`+/g) ?? []).map(r => r.length));
  return '`'.repeat(Math.max(3, longest + 1));
}

/**
 * Posts are rendered as MDX, where a bare "<6" or "{" in prose is parsed as JSX/an expression and
 * fails the whole page (2026-12-17 returned HTTP 500 on "(<6 ms"). Escape them outside inline code.
 */
export function mdxSafe(text: string): string {
  const escape = (prose: string) =>
    prose.replace(/(?<!\\)[<{}]/g, c => ({ '<': '&lt;', '{': '&#123;', '}': '&#125;' })[c] as string);
  // Code spans open and close with the same number of backticks (`a`, ``a ` b``): copy those verbatim.
  let out = '';
  let last = 0;
  for (const m of text.matchAll(/(`+)[^\n]*?(?<!`)\1(?!`)/g)) {
    out += escape(text.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + escape(text.slice(last));
}

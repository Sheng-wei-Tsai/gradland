import { describe, it, expect } from 'vitest';
import {
  assessRepo, rankByStarsPerDay, recentlyFeaturedRepos, extractQuickStart, factsLine, repoFacts, clipToSentence, fenceFor, mdxSafe,
  type GithubRepo,
} from '@/scripts/lib/githot-select';

const NOW = new Date('2026-12-09T00:00:00Z');

function repo(over: Partial<GithubRepo> = {}): GithubRepo {
  return {
    name: 'tool', full_name: 'acme/tool', html_url: 'https://github.com/acme/tool',
    description: 'A CLI for doing a thing', stargazers_count: 3000, forks_count: 120,
    language: 'TypeScript', topics: ['cli'], created_at: '2026-11-29T00:00:00Z', pushed_at: '2026-12-08T00:00:00Z',
    archived: false, fork: false, license: { spdx_id: 'MIT' },
    ...over,
  };
}
const opts = { now: NOW, recentlyFeatured: new Set<string>() };

describe('assessRepo', () => {
  it('passes a licensed, active, job-stack repo with real forks', () => {
    expect(assessRepo(repo(), { ...opts, contributors: 6, requireContributors: true }).rejected).toEqual([]);
  });

  it('reports every failing rule, not just the first', () => {
    const r = assessRepo(repo({ license: null, language: 'HLSL', forks_count: 2, pushed_at: '2026-11-20T00:00:00Z' }), opts).rejected;
    expect(r).toEqual(expect.arrayContaining([
      'no licence', 'language HLSL not in AU job stack', 'no push for 19 days', expect.stringMatching(/^fork ratio 0\.07%/),
    ]));
  });

  it('drops console emulators and piracy, but not Android emulator test tooling or Apple AirDrop', () => {
    expect(assessRepo(repo({ description: 'Xbox One emulator for PC' }), opts).rejected).toContain('off-topic term "game emulation"');
    expect(assessRepo(repo({ description: 'Download ROMs fast' }), opts).rejected.join()).toMatch(/off-topic term "ROMs"/);
    expect(assessRepo(repo({ description: 'Run tests on Android emulators with an agent' }), opts).rejected).toEqual([]);
    expect(assessRepo(repo({ description: 'AirDrop-style file sharing for Linux' }), opts).rejected).toEqual([]);
  });

  it('treats an unknown contributor count as a pass only before the final check', () => {
    expect(assessRepo(repo(), opts).rejected).toEqual([]);
    expect(assessRepo(repo(), { ...opts, contributors: null, requireContributors: true }).rejected).toEqual(['contributor count unavailable']);
    expect(assessRepo(repo(), { ...opts, contributors: 1, requireContributors: true }).rejected).toEqual(['1 contributor(s)']);
  });

  it('skips repos older than 30 days and repos featured in the last 21 days', () => {
    expect(assessRepo(repo({ created_at: '2026-10-01T00:00:00Z' }), opts).rejected.join()).toMatch(/created 69 days ago/);
    expect(assessRepo(repo(), { ...opts, recentlyFeatured: new Set(['acme/tool']) }).rejected).toEqual(['featured in the last 21 days']);
  });
});

describe('ranking and facts', () => {
  it('ranks by stars per day, so a newer repo beats an older one with more total stars', () => {
    const old = assessRepo(repo({ full_name: 'a/old', stargazers_count: 9000, created_at: '2026-11-09T00:00:00Z' }), opts); // 300/day
    const fresh = assessRepo(repo({ full_name: 'a/fresh', stargazers_count: 4000, created_at: '2026-12-01T00:00:00Z' }), opts); // 500/day
    expect(rankByStarsPerDay([old, fresh]).map(a => a.repo.full_name)).toEqual(['a/fresh', 'a/old']);
  });

  it('prints total stars (not "this week") with the age that explains them, and keeps the card parser format', () => {
    const line = factsLine(repoFacts(repo(), NOW, 6), 'TypeScript');
    expect(line).toBe('**3,000 stars** · created 10 days ago (≈300/day) · 120 forks · 6 contributors · MIT licence · TypeScript');
    expect(line).not.toMatch(/this week/);
    expect(line).toMatch(/\*\*([\d,]+)\s+stars/);           // lib/posts.ts star parser
    expect(line).toMatch(/·\s+([A-Za-z+#]+)\s*$/);           // lib/posts.ts language parser
  });
});

describe('recentlyFeaturedRepos', () => {
  it('collects repo names from posts inside the window only', () => {
    const posts = [
      { date: '2026-12-01', body: '## 1. [Acme/Tool](https://github.com/Acme/Tool)\n\ntext\n\n## 2. [b/c](https://github.com/b/c)' },
      { date: '2026-10-01', body: '## 1. [old/repo](https://github.com/old/repo)' },
    ];
    expect([...recentlyFeaturedRepos(posts, NOW)].sort()).toEqual(['acme/tool', 'b/c']);
  });
});

describe('extractQuickStart', () => {
  it('copies the first install block verbatim and ignores non-install blocks', () => {
    const readme = '# X\n\n```ts\nconst a = 1;\n```\n\n## Install\n\n```bash\nnpm install -g acme-tool\nacme init\n```\n';
    expect(extractQuickStart(readme)).toEqual({ lang: 'bash', code: 'npm install -g acme-tool\nacme init' });
  });

  it('returns null when the README has no install command (we never invent one)', () => {
    expect(extractQuickStart('# X\n\nJust prose.\n\n```json\n{"a":1}\n```\n')).toBeNull();
    expect(extractQuickStart(undefined)).toBeNull();
  });

  it('truncates long blocks and says so', () => {
    const body = ['pip install acme', ...Array.from({ length: 20 }, (_, i) => `step ${i}`)].join('\n');
    const out = extractQuickStart('```sh\n' + body + '\n```')!;
    expect(out.code.split('\n')).toHaveLength(13);
    expect(out.code).toMatch(/# … \(see README\)$/);
  });

  it('skips prose that only mentions a command (rust-anything README, 2026-12-09)', () => {
    const readme = [
      '```text',
      'Install Rust Anything with npm i -g rust-anything, then run rust-anything setup.',
      '```',
      '',
      '```bash',
      '$ npm i -g rust-anything',
      'rust-anything setup',
      '```',
    ].join('\n');
    expect(extractQuickStart(readme)).toEqual({ lang: 'bash', code: '$ npm i -g rust-anything\nrust-anything setup' });
    expect(extractQuickStart('```text\nInstall it with npm i -g x, then run x.\n```')).toBeNull();
  });
});

describe('clipToSentence', () => {
  it('leaves short text alone', () => {
    expect(clipToSentence('One. Two.', 100)).toBe('One. Two.');
  });

  it('cuts at the last full sentence instead of mid-word (Battery Monitor write-up, 2026-12-09)', () => {
    const text = 'This project is a strong reference point for C++ roles. You could build a similar portfolio piece surfacing data through a native tray icon.';
    const out = clipToSentence(text, 120);
    expect(out).toBe('This project is a strong reference point for C++ roles.');
  });

  it('falls back to a word boundary with an ellipsis when there is no sentence end', () => {
    const out = clipToSentence('alpha beta gamma delta epsilon', 18);
    expect(out).toBe('alpha beta gamma…');
    expect(out.length).toBeLessThanOrEqual(18);
  });
});

describe('blocklist precision', () => {
  it('blocks game cheats but not tools that merely have "cheat" in the name', () => {
    expect(assessRepo(repo({ description: 'Cheat engine for Unity games' }), opts).rejected.join()).toMatch(/off-topic/);
    expect(assessRepo(repo({ name: 'cheat-on-content', description: 'A Claude Code skill suite that scores content before you post' }), opts).rejected).toEqual([]);
  });
});

describe('fenceFor', () => {
  it('uses three backticks for ordinary code', () => {
    expect(fenceFor('npm i -g acme')).toBe('```');
  });

  it('uses a longer fence when the code itself contains backtick fences (review finding)', () => {
    const code = 'cat > README.md <<EOF\n```js\nconsole.log(1)\n```\nEOF';
    expect(fenceFor(code)).toBe('````');
    expect(fenceFor('x ````` y')).toBe('``````');
  });
});

describe('mdxSafe', () => {
  it('escapes characters MDX would parse as JSX or expressions (2026-12-17 page returned HTTP 500 on "(<6 ms")', () => {
    expect(mdxSafe('a credible benchmark story (<6 ms capture)')).toBe('a credible benchmark story (&lt;6 ms capture)');
    expect(mdxSafe('config like {"a": 1}')).toBe('config like &#123;"a": 1&#125;');
  });

  it('leaves inline code untouched, where MDX does not parse', () => {
    expect(mdxSafe('run `if (a < b) { go() }` then <3')).toBe('run `if (a < b) { go() }` then &lt;3');
  });

  it('leaves double-backtick code spans untouched too (review finding on #859)', () => {
    expect(mdxSafe('use ``a < b`` and `x` then <3')).toBe('use ``a < b`` and `x` then &lt;3');
    expect(mdxSafe('``const { a } = b``')).toBe('``const { a } = b``');
  });

  it('leaves characters the writer already escaped with a backslash alone', () => {
    expect(mdxSafe('fewer than \\<3 rivals')).toBe('fewer than \\<3 rivals');
  });
});

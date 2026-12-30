import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';

interface Step { name?: string; id?: string; run?: string; with?: Record<string, unknown>; env?: Record<string, string> }
const workflow = parse(readFileSync('.github/workflows/daily-career-edge.yml', 'utf8'));
const steps: Step[] = workflow.jobs['career-edge'].steps;
const step = (name: string) => steps.find(s => s.name === name)!;

const QUEUE = 'data/career-edge-queue.md';
const RESUME = '- [ ] [job-applications] Two page resume — pathway:485 — cross_link:/jobs';
const VISA = '- [ ] [pr-pathway] Reading the 482 minimum salary — pathway:482 — cross_link:/au-insights';
const article = (pillar: string, tag = 'Career Edge') => `---\ntitle: "T"\ntags: ["Career Edge", "${tag}"]\n${pillar && `pillar: "${pillar}"\n`}---\nBody\n`;

const roots: string[] = [];
afterEach(() => { for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true }); });

/** Runs the real Publish script against a throwaway remote, with a stand-in for `gh`. */
function publish({ files, tick, weekday = '2', mainMoves = false }: { files: Record<string, string>; tick?: string; weekday?: string; mainMoves?: boolean }) {
  const root = mkdtempSync(path.join(tmpdir(), 'career-edge-'));
  roots.push(root);
  const [remote, repo, bin] = ['remote.git', 'repo', 'bin'].map(d => path.join(root, d));
  const url = `url.${remote}.insteadOf`;
  const env: NodeJS.ProcessEnv = {
    ...process.env, PATH: `${bin}:${process.env.PATH}`, HOME: root, RUNNER_TEMP: root, GH_LOG: path.join(root, 'gh.log'),
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: url, GIT_CONFIG_VALUE_0: 'https://x-access-token:t@github.com/o/r.git',
    GITHUB_REPOSITORY: 'o/r', PUSH_TOKEN: 't', GH_TOKEN: 't', TODAY: '2026-12-24', WEEKDAY: weekday, RETRY_DELAY: '0',
  };
  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, env, encoding: 'utf8', stdio: 'pipe' }).trim();
  const write = (file: string, text: string) => { mkdirSync(path.dirname(path.join(repo, file)), { recursive: true }); writeFileSync(path.join(repo, file), text); };

  mkdirSync(bin); mkdirSync(repo);
  writeFileSync(path.join(bin, 'gh'), '#!/bin/sh\nprintf "%s\\n" "$*" >> "$GH_LOG"\n');
  chmodSync(path.join(bin, 'gh'), 0o755);
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', remote], { env });
  git('init', '-q', '-b', 'main'); git('config', 'user.name', 'bot'); git('config', 'user.email', 'bot@test');
  git('remote', 'add', 'origin', remote);
  write(QUEUE, `${RESUME}\n${VISA}\n`);
  write('content/career-edge/old.md', article('ai-screening'));
  git('add', '.'); git('commit', '-qm', 'base'); git('push', '-q', 'origin', 'main');
  const base = git('rev-parse', 'HEAD');

  if (mainMoves) {
    write('README.md', 'moved'); git('add', '.'); git('commit', '-qm', 'someone else'); git('push', '-q', 'origin', 'main'); git('reset', '-q', '--hard', base);
  }
  for (const [file, text] of Object.entries(files)) write(file, text);
  if (tick) write(QUEUE, readFileSync(path.join(repo, QUEUE), 'utf8').replace(tick, tick.replace('- [ ]', '- [x] 2026-12-24')));
  git('add', '.'); git('commit', '-qm', 'career-edge: topic', '--allow-empty');

  const result = spawnSync('bash', ['-c', step('Publish').run!], { cwd: repo, env: { ...env, BASE: base }, encoding: 'utf8' });
  const onRemote = (ref: string) => { git('fetch', '-q', 'origin', ref); return git('diff', '--name-only', base, 'FETCH_HEAD').split('\n').filter(Boolean); };
  return {
    status: result.status, output: result.stdout + result.stderr,
    main: onRemote('main'),
    branches: git('ls-remote', '--heads', remote).split('\n').map(l => l.split('refs/heads/')[1]).filter(b => b !== 'main'),
    onRemote,
    gh: existsSync(env.GH_LOG!) ? readFileSync(env.GH_LOG!, 'utf8') : '',
  };
}

const NEW = 'content/career-edge/2026-12-24-topic.md';
const BRANCH = 'career-edge/visa-2026-12-24';

describe('career-edge publishing', () => {
  it('sends a resume article straight to main, even if main has moved', () => {
    const r = publish({ files: { [NEW]: article('job-applications') }, tick: RESUME, mainMoves: true });
    expect(r.status, r.output).toBe(0);
    expect(r.main.sort()).toEqual(['README.md', NEW, QUEUE].sort());
    expect(r.branches).toEqual([]);
    expect(r.gh).toBe('');
  }, 20_000);

  it.each([
    ['a [pr-pathway] article', article('pr-pathway'), VISA, '4'],
    ['a [pr-pathway] article started by hand on another day', article('pr-pathway'), VISA, '2'],
    ['a visa topic filed under another pillar', article('job-applications'), VISA, '2'],
    ['an article tagged Visa', article('job-applications', 'Visa'), RESUME, '2'],
    ['an article with no pillar', article(''), RESUME, '2'],
    ['anything written in the Thursday slot', article('job-applications'), RESUME, '4'],
  ])('holds %s for review and keeps it off main', (_, text, tick, weekday) => {
    const r = publish({ files: { [NEW]: text }, tick, weekday });
    expect(r.status, r.output).toBe(0);
    expect(r.main).toEqual([QUEUE]);                    // ticked, so next week doesn't repeat it
    expect(r.branches).toEqual([BRANCH]);
    expect(r.onRemote(BRANCH)).toEqual([NEW]);          // no queue change, so merging can't conflict
    expect(r.gh).toContain(`pr create --repo o/r --base main --head ${BRANCH}`);
    expect(r.gh).not.toMatch(/merge|--auto/);
  }, 20_000);

  it('holds edits to a published visa article', () => {
    const r = publish({ files: { [NEW]: article('job-applications'), 'content/career-edge/old.md': article('pr-pathway') }, tick: RESUME });
    expect(r.main).toEqual([QUEUE]);
    expect(r.branches).toEqual([BRANCH]);
  }, 20_000);

  it('records a blocked topic on main without opening a PR', () => {
    const r = publish({ files: { [QUEUE]: `${RESUME}\n${VISA.replace('- [ ]', '- [!] 2026-12-24')}\n` }, weekday: '4' });
    expect(r.status, r.output).toBe(0);
    expect(r.main).toEqual([QUEUE]);
    expect(r.gh).toBe('');
  }, 20_000);

  it('publishes nothing outside the article folder and the queue', () => {
    const r = publish({ files: { 'app/page.tsx': 'x' } });
    expect(r.status, r.output).toBe(0);
    expect(r.main).toEqual([]);
    expect(r.branches).toEqual([]);
  }, 20_000);
});

it('gives the writer no way to push', () => {
  expect(steps[0].with!['persist-credentials']).toBe(false);
  const writer = step('Generate Career Edge article');
  expect(JSON.stringify(writer.env)).not.toMatch(/GITHUB_TOKEN|BOT_APP/);
  expect(steps.slice(0, steps.indexOf(writer)).map(s => s.run ?? '').join('\n')).not.toContain('x-access-token');
  expect(writer.env!.NO_PUSH).toContain('Do not pull, push or open a PR');
  expect(writer.run).toContain('${NO_PUSH}');
});

it('skips the day when a visa article is already waiting', () => {
  expect(steps.find(s => s.id === 'guard')!.run).toContain('git ls-remote origin "refs/heads/career-edge/visa-${TODAY}"');
});

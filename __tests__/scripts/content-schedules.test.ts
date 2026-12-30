import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseDocument } from 'yaml';

const load = (name: string) => {
  const doc = parseDocument(readFileSync(`.github/workflows/${name}.yml`, 'utf8'));
  expect(doc.errors).toEqual([]);
  return doc.toJS();
};
const crons = (name: string): string[] => load(name).on.schedule.map((s: { cron: string }) => s.cron);
const CHANGED = ['daily-posts', 'daily-career-edge', 'daily-claude-news', 'daily-claude-skill', 'daily-diagrams', 'idle-posts', 'weekly-job-radar'];

describe('content schedules', () => {
  it('runs visa news daily and the AI feeds weekly, each from its own cron', () => {
    const { on, jobs } = load('daily-posts');
    const cronFor = (job: string) => jobs[job].if.match(/schedule == '([^']+)'/)[1];
    expect(cronFor('visa-news')).toBe('30 18 * * *');
    expect(cronFor('ai-news')).toBe('45 18 * * 6');
    expect(cronFor('githot')).toBe('45 18 * * 6');
    expect(cronFor('digest')).toBe('0 11 * * 0');
    const listed = on.schedule.map((s: { cron: string }) => s.cron).sort();
    expect([...new Set(Object.keys(jobs).map(cronFor))].sort()).toEqual(listed);
  });

  it('runs the other content jobs on the agreed days', () => {
    expect(crons('daily-career-edge')).toEqual(['0 16 * * 2,4']);
    expect(crons('idle-posts')).toEqual(['0 6 * * 1,4']);
    expect(crons('weekly-job-radar')).toEqual(['0 21 * * 0']);
    for (const name of ['daily-claude-news', 'daily-claude-skill', 'daily-diagrams']) {
      expect(crons(name)).toEqual([expect.stringMatching(/^\d+ \d+ \* \* \d$/)]);
    }
  });

  it('has valid shell in every step', () => {
    const scripts = CHANGED.flatMap(name => Object.values<{ steps: { run?: string }[] }>(load(name).jobs).flatMap(j => j.steps.map(s => s.run ?? '')));
    const result = spawnSync('bash', ['-n'], { input: scripts.map(s => `f() {\n:\n${s}\n}`).join('\n'), encoding: 'utf8' });
    expect(result.stderr).toBe('');
    execFileSync('bash', ['-n', 'scripts/claude-idle-trigger.sh']);
  });

  it('sends the job radar to a person, never straight to main', () => {
    const steps = load('weekly-job-radar').jobs.radar.steps.map((s: { run?: string }) => s.run ?? '').join('\n');
    expect(steps).toContain('gh pr create');
    expect(steps).not.toMatch(/gh pr merge|--auto|push (?:-f )?origin main/);
  });
});

describe('idle-posts-due.sh', () => {
  const due = (dates: string[], today = '2026-12-24') =>
    spawnSync('bash', ['scripts/idle-posts-due.sh'], { input: dates.map(d => `${d}-a-post.md\n`).join(''), encoding: 'utf8', env: { ...process.env, TODAY: today } }).status === 0;

  it('allows the Monday and Thursday rhythm', () => {
    expect(due(['2026-12-17', '2026-12-21'])).toBe(true);                  // Thursday
    expect(due(['2026-12-21', '2026-12-24'], '2026-12-28')).toBe(true);    // Monday
    expect(due([], '2027-01-01')).toBe(true);
  });

  it('refuses a second post within 3 days and a third within 7', () => {
    expect(due(['2026-12-24'])).toBe(false);
    expect(due(['2026-12-22'])).toBe(false);
    expect(due(['2026-12-18', '2026-12-21'])).toBe(false);
  });
});

describe('career article queue', () => {
  const open = readFileSync('data/career-edge-queue.md', 'utf8').split('\n').filter(l => l.startsWith('- [ ] ['));
  const pillars = readFileSync('app/career-edge/[slug]/page.tsx', 'utf8');
  it('uses the documented format and pillars the page can label', () => {
    for (const line of open) {
      const match = line.match(/^- \[ \] \[([a-z-]+)\] .+ — pathway:(?:485|482|186|190) — cross_link:\/[a-z/-]+$/);
      expect(match, line).not.toBeNull();
      expect(pillars).toContain(`'${match![1]}':`);
    }
  });
});

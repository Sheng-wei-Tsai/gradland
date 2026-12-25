import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKILL_PATHS, getAllSkillIds } from '@/lib/skill-paths';
import { SKILL_CONTENT } from '@/lib/skill-content';

const COUNTED: Record<string, string[]> = {
  'junior-frontend': ['html-basics', 'rest-apis', 'web-performance'],
  'junior-fullstack': ['nodejs-express', 'postgresql', 'nextjs'],
  'junior-backend': ['python-basics', 'fastapi', 'system-design-basics'],
  'junior-data-engineer': ['sql-advanced', 'airflow', 'dbt'],
  'junior-devops': ['linux-cli', 'kubernetes', 'aws-fundamentals'],
};

const REQUIRED_TOPIC_IDS: Record<string, string[]> = {
  'html-basics': ['document-structure', 'semantic-elements', 'forms', 'accessibility-attrs', 'meta-seo'],
  'rest-apis': ['http-methods', 'fetch-patterns'],
  'web-performance': ['baseline', 'layout-shift', 'slow-click', 'split-map'],
  'nodejs-express': ['express-input', 'express-route', 'express-errors'],
  postgresql: ['unique-place', 'claim-insert', 'vacancy-join', 'outbox-transaction'],
  nextjs: ['app-router', 'server-vs-client'],
  'python-basics': ['roster-environment', 'valid-shift', 'load-roster', 'fixture-test'],
  fastapi: ['claim-schema', 'claim-dependency', 'contract-check', 'durable-work'],
  'system-design-basics': ['peak-load', 'stale-data', 'retry-key', 'queue-delivery'],
  'sql-advanced': ['find-conflicts', 'rank-copies', 'inspect-join'],
  airflow: ['task-order', 'run-window', 'atomic-retry'],
  dbt: ['source-chain', 'test-keys', 'test-balance'],
  'linux-cli': ['local-listener', 'shell-health', 'log-counts', 'script-permissions'],
  kubernetes: ['lab-context', 'service-selector', 'probe-choice', 'rollout-undo'],
  'aws-fundamentals': ['aws-request', 'aws-identity', 'aws-budget', 'aws-alarms'],
};

const PACKAGE = ['Sample input', 'Worked solution', 'Expected output', 'Subtle failure', 'Check the fix', 'Portfolio artefact', 'Trade-off'];

describe('learn role practice coverage', () => {
  it('maps five paths and counts each deepened lesson once', () => {
    expect(SKILL_PATHS.map(path => path.id)).toEqual([...Object.keys(COUNTED), 'junior-ai-engineer']);
    const counted = Object.values(COUNTED).flat();
    expect(counted).toHaveLength(15);
    expect(new Set(counted).size).toBe(15);
    for (const [pathId, lessonIds] of Object.entries(COUNTED)) {
      const path = SKILL_PATHS.find(item => item.id === pathId)!;
      const ids = getAllSkillIds(path);
      const phases = path.phases.map(phase => phase.skills.map(skill => skill.id));
      expect(lessonIds.every(id => ids.includes(id))).toBe(true);
      expect(phases.some(phase => phase.includes(lessonIds[0]))).toBe(true);
      expect(new Set(lessonIds.map(id => phases.findIndex(phase => phase.includes(id)))).size).toBeGreaterThan(1);
    }
  });

  it('keeps prior topic IDs and adds a worked practice package to each counted lesson', () => {
    for (const lessonId of Object.values(COUNTED).flat()) {
      const lesson = SKILL_CONTENT[lessonId];
      const topicIds = lesson.topics.map(topic => topic.id);
      for (const required of REQUIRED_TOPIC_IDS[lessonId]) {
        expect(topicIds, lessonId).toContain(required);
      }
      const practice = lesson.topics.find(topic => topic.id === 'worked-practice');
      expect(practice, lessonId).toBeDefined();
      for (const label of PACKAGE) {
        expect(practice!.example, `${lessonId} ${label}`).toContain(label);
      }
      expect(practice!.example).not.toMatch(/TODO|lorem ipsum|example\.com\/placeholder/i);
    }
  });

  it('keeps shared lesson identity across paths', () => {
    expect(getAllSkillIds(SKILL_PATHS[1])).toContain('html-basics');
    expect(getAllSkillIds(SKILL_PATHS[0])).toContain('nextjs');
    expect(getAllSkillIds(SKILL_PATHS[2])).toContain('postgresql');
    expect(SKILL_CONTENT['html-basics']).toBe(SKILL_CONTENT['html-basics']);
    expect(SKILL_CONTENT['html-basics'].realWorld).toMatch(/HTML/i);
  });

  it('does not copy the milestone lab interview prompts', () => {
    const practices = Object.values(COUNTED).flat().map(id => SKILL_CONTENT[id].topics.find(topic => topic.id === 'worked-practice')!.example);
    const joined = practices.join('\n');
    expect(joined).not.toContain('Sydney');
    expect(joined).not.toContain('Perth');
    expect(joined).not.toContain('A17');
    expect(joined).not.toContain('K7');
  });
});

describe('learn role practice fixtures', () => {
  const run = spawnSync(process.execPath, [resolve('__tests__/fixtures/learn-role-practice/run-worked-examples.mjs')], {
    encoding: 'utf8',
  });

  it('executes the local fixtures', () => {
    expect(run.status, run.stderr).toBe(0);
  });

  const results = run.status === 0 ? JSON.parse(run.stdout) as Record<string, unknown> : {};
  const bag = results as {
    search: { afterRace: string[]; staleFirstWestIgnored: string[] };
    bookingRace: { count: number; first: { owner_id: number }; second: null };
    refunds: { conflicts: string[]; net: number; deduped: unknown[] };
    rerun: { first: number; retry: number; late: number; lateRetry: number; rows: number };
    dbt: { uniqueFails: string[]; uniqueAfter: unknown[]; missingDays: string[] };
    pagination: { page1: number[]; page2: number[]; offsetPage2: number[] };
    pythonRoster: { cleaned: string; empty: string; trueFlag: string };
    claim: { ok: number; stringId: number; extraOwner: number; zero: number };
    lookup: { found: { status: number }; bad: { status: number }; missing: { status: number }; down: { status: number; body: { error: string } } };
    save: { afterFail: { saved: boolean; label: string; alert: string }; afterRetry: { saved: boolean; label: string; alert: null } };
    readiness: { endpoints: string[]; versions: string[] };
    iam: { wide: string[]; least: string[]; wideResource: string[] };
    linux: { healthy: boolean; unready: boolean };
    cls: { renderedHeight: number };
  };

  it('keeps the latest workshop search', () => {
    expect(bag.search.afterRace).toEqual(['W2', 'W4']);
    expect(bag.search.staleFirstWestIgnored).toEqual(['W1', 'W3']);
  });

  it('lets one booking insert win', () => {
    expect(bag.bookingRace.count).toBe(1);
    expect(bag.bookingRace.first.owner_id).toBe(11);
    expect(bag.bookingRace.second).toBeNull();
  });

  it('stops on conflicting refunds and totals the repaired feed', () => {
    expect(bag.refunds.conflicts).toEqual(['R2']);
    expect(bag.refunds.net).toBe(-800);
    expect(bag.refunds.deduped).toHaveLength(3);
  });

  it('rebuilds a trading day without doubling a retry', () => {
    expect(bag.rerun).toMatchObject({ first: 1500, retry: 1500, late: 1300, lateRetry: 1300, rows: 3 });
  });

  it('fails dbt-style unique and missing-day checks', () => {
    expect(bag.dbt.uniqueFails).toEqual(['E1']);
    expect(bag.dbt.uniqueAfter).toEqual([]);
    expect(bag.dbt.missingDays).toEqual(['2026-07-03']);
  });

  it('keeps keyset pages stable after an insert', () => {
    expect(bag.pagination.page1).toEqual([10, 20]);
    expect(bag.pagination.page2).toEqual([30, 40]);
    expect(bag.pagination.offsetPage2).toEqual([20, 30]);
  });

  it('rejects a boolean roster ID in Python', () => {
    expect(bag.pythonRoster.cleaned).toBe('[8, 1, 1]');
    expect(bag.pythonRoster.empty).toBe('[]');
    expect(bag.pythonRoster.trueFlag).toBe('False');
  });

  it('enforces the claim and lookup contracts', () => {
    expect(bag.claim).toEqual({ ok: 201, stringId: 422, extraOwner: 422, zero: 422 });
    expect(bag.lookup.found.status).toBe(200);
    expect(bag.lookup.bad.status).toBe(400);
    expect(bag.lookup.missing.status).toBe(404);
    expect(bag.lookup.down).toEqual({ status: 500, body: { error: 'Request failed' } });
  });

  it('recovers a failed workshop save and keeps unready pods out of traffic', () => {
    expect(bag.save.afterFail).toEqual({ saved: false, label: 'Save', alert: 'Could not save W2' });
    expect(bag.save.afterRetry).toEqual({ saved: true, label: 'Saved', alert: null });
    expect(bag.readiness.endpoints).toEqual(['v1-a', 'v1-b']);
    expect(bag.readiness.versions).toEqual(['v1']);
  });

  it('allows only the least-privilege label read', () => {
    expect(bag.iam.wide).toEqual(['allow', 'allow', 'allow', 'allow']);
    expect(bag.iam.least).toEqual(['allow', 'deny', 'deny', 'deny']);
    expect(bag.iam.wideResource).toEqual(['allow', 'deny', 'deny', 'allow']);
  });

  it('reserves the hall image ratio on a 375 px viewport', () => {
    expect(bag.cls.renderedHeight).toBe(211);
    expect(bag.linux.unready).toBe(false);
    expect(bag.linux.healthy).toBe(true);
  });
});

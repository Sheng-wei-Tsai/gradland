import { describe, it, expect } from 'vitest';
import {
  parseCoaching, rewriteProblem, pickBulletsToCoach, buildCoachRequest, RESUME_ANALYSER_MODEL,
} from '@/lib/resume-analyser';
import { parseResumeText } from '@/lib/resume/parse';
import { scoreResume, baselineDemand } from '@/lib/resume/rubric';
import { roleById } from '@/lib/resume/skills';
import { gradeRun, summarise, costUsd, feedbackText, type EvalCase } from '@/evals/resume-analyser/graders';

const SE = roleById('software-engineer')!;
const doc = parseResumeText([`Priya
priya@example.com | 0414 333 444
SUMMARY
Software developer with 2 years of experience.
EXPERIENCE
Developer | Coastline 2023 – Present
Responsible for fixing bugs
Worked on various features in Java
Built 3 dashboards used by 40 staff
SKILLS
Java, SQL`]);
const report = scoreResume({ doc, role: SE, level: 'graduate', demand: baselineDemand(SE) });
const originals = ['Responsible for fixing bugs', 'Worked on various features in Java'];

describe('pickBulletsToCoach', () => {
  it('sends weak bullets first and skips strong ones', () => {
    const picked = pickBulletsToCoach(report);
    expect(picked).toEqual(expect.arrayContaining(originals));
    expect(picked).not.toContain('Built 3 dashboards used by 40 staff');
  });
});

describe('buildCoachRequest', () => {
  it('sends text only, with the production model and thinking off', () => {
    const req = buildCoachRequest(report, originals, 'Software developer');
    expect(req.model).toBe(RESUME_ANALYSER_MODEL);
    expect(req.thinking).toEqual({ type: 'disabled' });
    expect(req.messages[0].content).toContain('<resume_bullets>');
    expect(req.messages[0].content).toContain('1. Responsible for fixing bugs');
    expect(req.system).toMatch(/Never invent/);
  });
});

describe('rewriteProblem', () => {
  it('accepts placeholders and numbers already in the original', () => {
    expect(rewriteProblem({ before: originals[0], after: 'Fixed [N] bugs, cutting open defects by [X]%', why: '' }, originals)).toBeNull();
    expect(rewriteProblem({ before: 'Built 3 dashboards used by 40 staff', after: 'Built 3 dashboards adopted by 40 staff', why: '' }, ['Built 3 dashboards used by 40 staff'])).toBeNull();
  });

  it('rejects invented numbers, unknown bullets, weak openers and long rewrites', () => {
    expect(rewriteProblem({ before: originals[0], after: 'Fixed 120 bugs', why: '' }, originals)).toMatch(/invented number/);
    expect(rewriteProblem({ before: 'Something else', after: 'Built things', why: '' }, originals)).toMatch(/not one of the original/);
    expect(rewriteProblem({ before: originals[0], after: 'Responsible for fixing [N] bugs', why: '' }, originals)).toMatch(/action verb/);
    expect(rewriteProblem({ before: originals[0], after: 'Fixed ' + 'many '.repeat(40), why: '' }, originals)).toMatch(/too long/);
  });
});

describe('parseCoaching', () => {
  const good = { before: originals[0], after: 'Fixed [N] bugs in the claims system', why: 'Outcome' };

  it('keeps valid rewrites, drops unsafe ones and reports why', () => {
    const r = parseCoaching(JSON.stringify({ rewrites: [good, { before: originals[1], after: 'Shipped 9 features', why: '' }], summary: 'Developer with 2 years of Java.' }), originals, doc.text);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.coaching.rewrites).toEqual([good]);
    expect(r.dropped).toEqual([{ before: originals[1], reason: 'invented number(s): 9' }]);
    expect(r.coaching.summary).toBe('Developer with 2 years of Java.');
  });

  it('drops a summary that invents a number', () => {
    const r = parseCoaching(JSON.stringify({ rewrites: [], summary: 'Developer who served 10,000 users.' }), originals, doc.text);
    expect(r.ok && r.coaching.summary).toBeNull();
  });

  it('tolerates a json fence but rejects prose and wrong shapes', () => {
    expect(parseCoaching('```json\n{"rewrites":[],"summary":null}\n```', originals).ok).toBe(true);
    expect(parseCoaching('Here you go: {}', originals)).toEqual({ ok: false, errors: ['Output is not valid JSON'] });
    expect(parseCoaching('{"summary":"x"}', originals)).toEqual({ ok: false, errors: ['Missing rewrites array'] });
  });
});

describe('gradeRun', () => {
  const c: EvalCase = {
    id: 'x', description: '', scoreMin: 0, scoreMax: 100,
    mustFlag: [{ id: 'quantify', patterns: ['number'] }, { id: 'responsible', patterns: ['responsible for'] }],
  };
  const coachOk = parseCoaching(JSON.stringify({ rewrites: [{ before: originals[0], after: 'Fixed [N] bugs', why: '' }, { before: originals[1], after: 'Delivered [N] features in Java', why: '' }], summary: null }), originals, doc.text);

  it('passes score, flags and coaching checks', () => {
    const g = gradeRun(c, report, coachOk, 2);
    expect(g.pass).toBe(true);
    expect(g.checks.map(x => x.name)).toEqual(['score band', 'flags quantify', 'flags responsible', 'coaching valid', 'coaching invents nothing', 'coaching useful']);
  });

  it('fails a score outside the band', () => {
    expect(gradeRun({ ...c, scoreMax: 1 }, report, null).pass).toBe(false);
  });

  it('fails when coaching invents a number', () => {
    const bad = parseCoaching(JSON.stringify({ rewrites: [{ before: originals[0], after: 'Fixed 50 bugs', why: '' }], summary: null }), originals);
    const g = gradeRun(c, report, bad, 2);
    expect(g.checks.find(x => x.name === 'coaching invents nothing')?.ok).toBe(false);
  });

  it('skips coaching checks when coaching is off', () => {
    expect(gradeRun(c, report, null).checks.some(x => x.name.startsWith('coaching'))).toBe(false);
  });

  it('searches the failing criteria and their reasons', () => {
    expect(feedbackText(report)).toMatch(/Responsible for/);
  });
});

describe('summarise', () => {
  it('reports pass rate, rewrites and score spread', () => {
    const c: EvalCase = { id: 'a', description: '', scoreMin: 0, scoreMax: 100 };
    const s = summarise([gradeRun(c, report, null), gradeRun(c, report, null)]);
    expect(s).toMatchObject({ runs: 2, passRate: 1, maxSpread: 0 });
    expect(s.cases[0].scores).toEqual([report.score, report.score]);
  });
});

describe('costUsd', () => {
  it('prices Haiku 5.5 tokens', () => {
    expect(costUsd(1_000_000, 100_000)).toBeCloseTo(0.15);
  });
});

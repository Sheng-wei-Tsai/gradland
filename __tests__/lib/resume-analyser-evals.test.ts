import { describe, it, expect } from 'vitest';
import { assembleAnalysis, type ModelOutput, type ResumeAnalysis } from '@/lib/resume-analyser';
import { gradeRun, summarise, costUsd, type EvalCase } from '@/evals/resume-analyser/graders';
import type { ResumeCheck } from '@/lib/resume-checks';

const TEXT = 'Daniel Brooks\nDate of Birth: 14/03/1999\nBuilt 12 client websites in React';

function analysis(rating: 0 | 1 | 2 | 3, checks: ResumeCheck[] = []): ResumeAnalysis {
  const c = { rating, evidence: ['Built 12 client websites'], feedback: 'Bullets lack measurable impact.' };
  const output: ModelOutput = {
    summary: 'Solid but needs numbers.',
    criteria: { impact: c, technical: c, skillsEvidence: c, clarity: c, targeting: c },
    strengths: [],
    actionItems: [{ priority: 'high', action: 'Add a GitHub link' }],
    topRolesMatch: ['Junior Developer'],
    missingSkills: ['AWS'],
  };
  return assembleAnalysis({ output, checks, text: TEXT, pages: 1 });
}

const dob: ResumeCheck = {
  id: 'personal-details', status: 'fail', audience: 'recruiter', title: 'Personal details employers do not need',
  detail: 'Remove these.', evidence: ['Date of Birth: 14/03/1999'], basis: '', sources: [],
};

describe('gradeRun', () => {
  const c: EvalCase = {
    id: 'x',
    description: '',
    scoreMin: 50,
    scoreMax: 70,
    readinessIn: ['1-2 quick fixes needed'],
    mustNotLabel: ['Excellent'],
    mustFlag: [
      { id: 'dob', patterns: ['date of birth', '\\bDOB\\b'] },
      { id: 'quantify', patterns: ['quantif', 'measurable'] },
    ],
  };
  const ok = (a: ResumeAnalysis) => ({ kind: 'ok' as const, analysis: a });

  it('passes when every check passes, and finds flags in the automatic checks as well as the AI feedback', () => {
    // rating 2 on every criterion → content 66.7; checks 3 of 4 → ×0.9 → 60.
    const pass: ResumeCheck = { ...dob, id: 'email', status: 'pass', evidence: [] };
    const g = gradeRun(c, ok(analysis(2, [dob, pass, pass, pass])));
    expect(g.checks.map((x) => x.name)).toEqual(['output', 'score band', 'readiness', 'label not', 'flags dob', 'flags quantify']);
    expect(g.score).toBe(60);
    expect(g.pass).toBe(true);
  });

  it('fails a score outside the band', () => {
    const g = gradeRun({ ...c, scoreMax: 55 }, ok(analysis(3, [dob])));
    expect(g.checks.find((x) => x.name === 'score band')?.ok).toBe(false);
  });

  it('fails when an expected issue is not flagged', () => {
    const g = gradeRun({ ...c, mustFlag: [{ id: 'photo', patterns: ['photo'] }] }, ok(analysis(2)));
    expect(g.pass).toBe(false);
  });

  it('records invalid output as a failed, invalid run', () => {
    const g = gradeRun(c, { kind: 'invalid-output', errors: ['Output is not valid JSON'] });
    expect(g).toMatchObject({ pass: false, schemaValid: false, score: null });
  });

  it('counts the AI quotes found in the resume', () => {
    expect(gradeRun(c, ok(analysis(2))).quotes).toEqual({ found: 5, total: 5 });
  });
});

describe('summarise', () => {
  const c: EvalCase = { id: 'a', description: '', scoreMin: 0, scoreMax: 100 };

  it('computes pass rate, validity, quote rate and score spread per case', () => {
    const s = summarise([
      gradeRun(c, { kind: 'ok', analysis: analysis(2) }),
      gradeRun(c, { kind: 'ok', analysis: analysis(3) }),
      gradeRun(c, { kind: 'invalid-output', errors: ['bad'] }),
    ]);
    expect(s.runs).toBe(3);
    expect(s.passRate).toBeCloseTo(2 / 3);
    expect(s.schemaValidRate).toBeCloseTo(2 / 3);
    expect(s.quoteFoundRate).toBe(1);
    expect(s.cases[0]).toMatchObject({ scores: [67, 100], spread: 33, passes: 2 });
  });
});

describe('costUsd', () => {
  it('prices Haiku 5.5 tokens', () => {
    expect(costUsd(1_000_000, 100_000)).toBeCloseTo(0.15);
  });
});

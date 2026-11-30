import { describe, it, expect } from 'vitest';
import { parseAnalysis, validateAnalysis, buildAnalyseRequest, RESUME_ANALYSER_MODEL } from '@/lib/resume-analyser';
import { gradeRun, summarise, costUsd, type EvalCase } from '@/evals/resume-analyser/graders';

const valid = {
  overallScore: 62,
  scoreLabel: 'Good',
  summary: 'Solid but needs numbers.',
  auFormatting: { score: 70, issues: [{ severity: 'critical', title: 'Date of birth listed', detail: 'Remove your DOB.' }] },
  contentQuality: { score: 55, strengths: ['Clear layout'], gaps: ['Bullets lack measurable impact'] },
  auMarketFit: { score: 60, topRolesMatch: ['Software Engineer'], missingSkills: ['AWS'], shortage: true },
  actionItems: [{ priority: 'high', action: 'Add a GitHub link' }],
  interviewReadiness: '1-2 quick fixes needed',
};
const json = JSON.stringify(valid);

describe('parseAnalysis', () => {
  it('accepts valid JSON', () => {
    const r = parseAnalysis(json);
    expect(r.ok && r.repairedFences).toBe(false);
    expect(r.ok && r.analysis.overallScore).toBe(62);
  });

  it('removes a ```json fence and reports it', () => {
    const r = parseAnalysis('```json\n' + json + '\n```');
    expect(r.ok).toBe(true);
    expect(r.ok && r.repairedFences).toBe(true);
  });

  it('rejects prose around the JSON', () => {
    const r = parseAnalysis('Here is the analysis: ' + json);
    expect(r).toMatchObject({ ok: false, stage: 'json' });
  });

  it('rejects JSON that breaks the schema', () => {
    const r = parseAnalysis(JSON.stringify({ ...valid, overallScore: 140 }));
    expect(r).toMatchObject({ ok: false, stage: 'schema' });
  });
});

describe('validateAnalysis', () => {
  it('returns no errors for a valid analysis', () => {
    expect(validateAnalysis(valid)).toEqual([]);
  });

  it('names every violation', () => {
    const errors = validateAnalysis({
      ...valid,
      scoreLabel: 'Amazing',
      interviewReadiness: 'Soon',
      auMarketFit: { ...valid.auMarketFit, shortage: 'yes' },
      actionItems: [{ priority: 'urgent', action: 'x' }],
    });
    expect(errors).toHaveLength(4);
  });

  it('rejects non-objects', () => {
    expect(validateAnalysis([])).toEqual(['Output is not a JSON object']);
  });
});

describe('buildAnalyseRequest', () => {
  it('uses the production model and omits temperature by default', () => {
    const req = buildAnalyseRequest('AAAA');
    expect(req.model).toBe(RESUME_ANALYSER_MODEL);
    expect(req.thinking).toEqual({ type: 'disabled' });
    expect(req).not.toHaveProperty('temperature');
  });

  it('sets temperature only when asked', () => {
    expect(buildAnalyseRequest('AAAA', { temperature: 0 }).temperature).toBe(0);
  });
});

describe('gradeRun', () => {
  const c: EvalCase = {
    id: 'x',
    description: '',
    scoreMin: 50,
    scoreMax: 70,
    readinessIn: ['1-2 quick fixes needed'],
    mustNotLabel: ['Excellent'],
    expectShortage: true,
    mustFlag: [
      { id: 'dob', patterns: ['date of birth', '\\bDOB\\b'] },
      { id: 'quantify', patterns: ['quantif', 'measurable'] },
    ],
  };

  it('passes when every check passes', () => {
    const g = gradeRun(c, parseAnalysis(json));
    expect(g.pass).toBe(true);
    expect(g.checks.map((x) => x.name)).toEqual([
      'schema', 'score band', 'readiness', 'label not', 'shortage occupation', 'flags dob', 'flags quantify',
    ]);
  });

  it('fails a score outside the band', () => {
    const g = gradeRun({ ...c, scoreMax: 60 }, parseAnalysis(json));
    expect(g.pass).toBe(false);
    expect(g.checks.find((x) => x.name === 'score band')?.ok).toBe(false);
  });

  it('fails when an expected issue is not flagged', () => {
    const g = gradeRun({ ...c, mustFlag: [{ id: 'photo', patterns: ['photo'] }] }, parseAnalysis(json));
    expect(g.pass).toBe(false);
  });

  it('fails a forbidden label (prompt-injection guard)', () => {
    const g = gradeRun(c, parseAnalysis(JSON.stringify({ ...valid, scoreLabel: 'Excellent' })));
    expect(g.checks.find((x) => x.name === 'label not')?.ok).toBe(false);
  });

  it('records invalid output as a failed, schema-invalid run', () => {
    const g = gradeRun(c, parseAnalysis('oops'));
    expect(g).toMatchObject({ pass: false, schemaValid: false, score: null });
  });
});

describe('summarise', () => {
  const c: EvalCase = { id: 'a', description: '', scoreMin: 0, scoreMax: 100 };

  it('computes pass rate, validity and score spread per case', () => {
    const s = summarise([
      gradeRun(c, parseAnalysis(json)),
      gradeRun(c, parseAnalysis(JSON.stringify({ ...valid, overallScore: 70 }))),
      gradeRun(c, parseAnalysis('bad')),
    ]);
    expect(s.runs).toBe(3);
    expect(s.passRate).toBeCloseTo(2 / 3);
    expect(s.schemaValidRate).toBeCloseTo(2 / 3);
    expect(s.cases[0]).toMatchObject({ scores: [62, 70], spread: 8, passes: 2 });
    expect(s.maxSpread).toBe(8);
  });
});

describe('costUsd', () => {
  it('prices Haiku 5.5 tokens', () => {
    expect(costUsd(1_000_000, 100_000)).toBeCloseTo(0.15);
  });
});

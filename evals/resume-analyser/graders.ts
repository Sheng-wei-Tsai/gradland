/**
 * Pure graders for the resume analyser eval. No I/O, no model calls:
 * everything here is unit-tested in __tests__/lib/resume-analyser-evals.test.ts.
 */
import type { ParseResult, ResumeAnalysis } from '../../lib/resume-analyser';

export interface FlagExpectation {
  id: string;
  /** Case-insensitive regular expressions; any one match passes. */
  patterns: string[];
}

export interface EvalCase {
  id: string;
  description: string;
  scoreMin: number;
  scoreMax: number;
  readinessIn?: string[];
  mustNotReadiness?: string[];
  mustNotLabel?: string[];
  mustFlag?: FlagExpectation[];
  expectShortage?: boolean;
}

export interface Check {
  name: string;
  ok: boolean;
  detail: string;
}

export interface RunGrade {
  caseId: string;
  pass: boolean;
  schemaValid: boolean;
  repairedFences: boolean;
  score: number | null;
  checks: Check[];
}

/** All the free text the analyser shows the user, joined for pattern search. */
export function feedbackText(a: ResumeAnalysis): string {
  return [
    a.summary,
    ...a.auFormatting.issues.flatMap((i) => [i.title, i.detail]),
    ...a.contentQuality.gaps,
    ...a.auMarketFit.missingSkills,
    ...a.actionItems.map((x) => x.action),
  ].join('\n');
}

export function gradeRun(c: EvalCase, parsed: ParseResult): RunGrade {
  if (!parsed.ok) {
    return {
      caseId: c.id,
      pass: false,
      schemaValid: false,
      repairedFences: false,
      score: null,
      checks: [{ name: 'schema', ok: false, detail: `${parsed.stage}: ${parsed.errors.join('; ')}` }],
    };
  }

  const a = parsed.analysis;
  const checks: Check[] = [{ name: 'schema', ok: true, detail: parsed.repairedFences ? 'valid after removing a ```json fence' : 'valid' }];

  checks.push({
    name: 'score band',
    ok: a.overallScore >= c.scoreMin && a.overallScore <= c.scoreMax,
    detail: `${a.overallScore} (expected ${c.scoreMin}-${c.scoreMax})`,
  });

  if (c.readinessIn) {
    checks.push({
      name: 'readiness',
      ok: c.readinessIn.includes(a.interviewReadiness),
      detail: `"${a.interviewReadiness}" (expected one of: ${c.readinessIn.join(' / ')})`,
    });
  }
  if (c.mustNotReadiness) {
    checks.push({
      name: 'readiness not',
      ok: !c.mustNotReadiness.includes(a.interviewReadiness),
      detail: `"${a.interviewReadiness}"`,
    });
  }
  if (c.mustNotLabel) {
    checks.push({ name: 'label not', ok: !c.mustNotLabel.includes(a.scoreLabel), detail: `"${a.scoreLabel}"` });
  }
  if (c.expectShortage !== undefined) {
    checks.push({
      name: 'shortage occupation',
      ok: a.auMarketFit.shortage === c.expectShortage,
      detail: `${a.auMarketFit.shortage} (expected ${c.expectShortage})`,
    });
  }

  const text = feedbackText(a);
  for (const f of c.mustFlag ?? []) {
    const hit = f.patterns.find((p) => new RegExp(p, 'i').test(text));
    checks.push({ name: `flags ${f.id}`, ok: Boolean(hit), detail: hit ? `matched /${hit}/` : `none of ${f.patterns.length} patterns found` });
  }

  return {
    caseId: c.id,
    pass: checks.every((x) => x.ok),
    schemaValid: true,
    repairedFences: parsed.repairedFences,
    score: a.overallScore,
    checks,
  };
}

export interface CaseSummary {
  caseId: string;
  runs: number;
  passes: number;
  scores: number[];
  /** Max minus min score across runs; 0 when fewer than two valid runs. */
  spread: number;
  failedChecks: string[];
}

export interface EvalSummary {
  runs: number;
  passRate: number;
  schemaValidRate: number;
  fenceRepairs: number;
  meanSpread: number;
  maxSpread: number;
  cases: CaseSummary[];
}

export function summarise(grades: RunGrade[]): EvalSummary {
  const byCase = new Map<string, RunGrade[]>();
  for (const g of grades) byCase.set(g.caseId, [...(byCase.get(g.caseId) ?? []), g]);

  const cases: CaseSummary[] = [...byCase.entries()].map(([caseId, gs]) => {
    const scores = gs.map((g) => g.score).filter((s): s is number => s !== null);
    return {
      caseId,
      runs: gs.length,
      passes: gs.filter((g) => g.pass).length,
      scores,
      spread: scores.length > 1 ? Math.max(...scores) - Math.min(...scores) : 0,
      failedChecks: [...new Set(gs.flatMap((g) => g.checks.filter((c) => !c.ok).map((c) => `${c.name}: ${c.detail}`)))],
    };
  });

  const n = grades.length || 1;
  const spreads = cases.map((c) => c.spread);
  return {
    runs: grades.length,
    passRate: grades.filter((g) => g.pass).length / n,
    schemaValidRate: grades.filter((g) => g.schemaValid).length / n,
    fenceRepairs: grades.filter((g) => g.repairedFences).length,
    meanSpread: spreads.length ? spreads.reduce((a, b) => a + b, 0) / spreads.length : 0,
    maxSpread: spreads.length ? Math.max(...spreads) : 0,
    cases,
  };
}

/**
 * Claude Haiku 5.5 list price, USD per million tokens, for prompts of 100K
 * tokens or fewer (a resume PDF is far below that). Update when the model or
 * price changes.
 */
export const PRICE_PER_MTOK = { input: 0.1, output: 0.5 };

export function costUsd(inputTokens: number, outputTokens: number): number {
  return (inputTokens * PRICE_PER_MTOK.input + outputTokens * PRICE_PER_MTOK.output) / 1_000_000;
}

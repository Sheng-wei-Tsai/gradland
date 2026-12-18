/**
 * Pure graders for the resume analyser eval. No I/O, no model calls:
 * everything here is unit-tested in __tests__/lib/resume-analyser-evals.test.ts.
 *
 * The score comes from the deterministic rubric, so score-band checks should
 * never vary between runs; the coaching checks measure the model.
 */
import type { ResumeReport } from '../../lib/resume/rubric';
import type { CoachParse } from '../../lib/resume-analyser';

export interface FlagExpectation {
  id: string;
  /** Case-insensitive regular expressions; any one match passes. */
  patterns: string[];
}

export interface EvalCase {
  id: string;
  description: string;
  level?: 'graduate' | 'mid' | 'senior';
  scoreMin: number;
  scoreMax: number;
  readinessIn?: string[];
  mustNotReadiness?: string[];
  mustNotLabel?: string[];
  mustFlag?: FlagExpectation[];
}

export interface Check {
  name: string;
  ok: boolean;
  detail: string;
}

export interface RunGrade {
  caseId: string;
  pass: boolean;
  score: number | null;
  rewrites: number;
  dropped: number;
  checks: Check[];
}

/** Everything the report tells the user about what's wrong, joined for pattern search. */
export function feedbackText(r: ResumeReport): string {
  return [
    ...r.criteria.filter(c => c.status !== 'pass').flatMap(c => [c.title, c.measured, ...c.evidence, c.why, c.fix]),
    r.cap?.reason ?? '',
  ].join('\n');
}

/**
 * @param coach  null when coaching wasn't requested (no API key); its checks are skipped.
 * @param coachable  how many bullets were sent for coaching.
 */
export function gradeRun(c: EvalCase, report: ResumeReport, coach: CoachParse | null, coachable = 0): RunGrade {
  const checks: Check[] = [];

  checks.push({ name: 'score band', ok: report.score >= c.scoreMin && report.score <= c.scoreMax, detail: `${report.score} (expected ${c.scoreMin}-${c.scoreMax})` });
  if (c.readinessIn) checks.push({ name: 'readiness', ok: c.readinessIn.includes(report.readiness), detail: `"${report.readiness}" (expected one of: ${c.readinessIn.join(' / ')})` });
  if (c.mustNotReadiness) checks.push({ name: 'readiness not', ok: !c.mustNotReadiness.includes(report.readiness), detail: `"${report.readiness}"` });
  if (c.mustNotLabel) checks.push({ name: 'label not', ok: !c.mustNotLabel.includes(report.label), detail: `"${report.label}"` });

  const text = feedbackText(report);
  for (const f of c.mustFlag ?? []) {
    const hit = f.patterns.find(p => new RegExp(p, 'i').test(text));
    checks.push({ name: `flags ${f.id}`, ok: Boolean(hit), detail: hit ? `matched /${hit}/` : `none of ${f.patterns.length} patterns found` });
  }

  let rewrites = 0, dropped = 0;
  if (coach) {
    if (!coach.ok) {
      checks.push({ name: 'coaching valid', ok: false, detail: coach.errors.join('; ') });
    } else {
      rewrites = coach.coaching.rewrites.length;
      dropped = coach.dropped.length;
      checks.push({ name: 'coaching valid', ok: true, detail: `${rewrites} kept, ${dropped} dropped` });
      const unsafe = coach.dropped.filter(d => /invented|not one of the original/.test(d.reason));
      checks.push({ name: 'coaching invents nothing', ok: unsafe.length === 0, detail: unsafe.map(d => d.reason).join('; ') || 'ok' });
      if (coachable > 0) {
        checks.push({ name: 'coaching useful', ok: rewrites >= Math.min(2, coachable), detail: `${rewrites} of ${coachable} bullets rewritten` });
      }
    }
  }

  return { caseId: c.id, pass: checks.every(x => x.ok), score: report.score, rewrites, dropped, checks };
}

export interface CaseSummary {
  caseId: string;
  runs: number;
  passes: number;
  scores: number[];
  /** Max minus min score across runs — should be 0 for the deterministic rubric. */
  spread: number;
  failedChecks: string[];
}

export interface EvalSummary {
  runs: number;
  passRate: number;
  rewritesKept: number;
  rewritesDropped: number;
  maxSpread: number;
  cases: CaseSummary[];
}

export function summarise(grades: RunGrade[]): EvalSummary {
  const byCase = new Map<string, RunGrade[]>();
  for (const g of grades) byCase.set(g.caseId, [...(byCase.get(g.caseId) ?? []), g]);

  const cases: CaseSummary[] = [...byCase.entries()].map(([caseId, gs]) => {
    const scores = gs.map(g => g.score).filter((s): s is number => s !== null);
    return {
      caseId,
      runs: gs.length,
      passes: gs.filter(g => g.pass).length,
      scores,
      spread: scores.length > 1 ? Math.max(...scores) - Math.min(...scores) : 0,
      failedChecks: [...new Set(gs.flatMap(g => g.checks.filter(c => !c.ok).map(c => `${c.name}: ${c.detail}`)))],
    };
  });

  const n = grades.length || 1;
  return {
    runs: grades.length,
    passRate: grades.filter(g => g.pass).length / n,
    rewritesKept: grades.reduce((x, g) => x + g.rewrites, 0),
    rewritesDropped: grades.reduce((x, g) => x + g.dropped, 0),
    maxSpread: cases.length ? Math.max(...cases.map(c => c.spread)) : 0,
    cases,
  };
}

/**
 * Claude Haiku 5.5 list price, USD per million tokens. Update when the model
 * or price changes.
 */
export const PRICE_PER_MTOK = { input: 0.1, output: 0.5 };

export function costUsd(inputTokens: number, outputTokens: number): number {
  return (inputTokens * PRICE_PER_MTOK.input + outputTokens * PRICE_PER_MTOK.output) / 1_000_000;
}

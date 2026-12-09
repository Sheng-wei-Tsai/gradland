// @vitest-environment node
/**
 * Calibration: the deterministic rubric scores the 12 eval fixture PDFs inside
 * the ranges a human set for each case, raises every required flag, and gives
 * the same score every time. Re-run after changing any weight or threshold.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { extractPdf } from '@/lib/resume/extract-pdf';
import { parseResumeText } from '@/lib/resume/parse';
import { scoreResume, baselineDemand, type ResumeReport } from '@/lib/resume/rubric';
import { inferRole } from '@/lib/resume/skills';

interface Case {
  id: string; scoreMin: number; scoreMax: number;
  readinessIn?: string[]; mustNotReadiness?: string[]; mustNotLabel?: string[];
  mustFlag?: Array<{ id: string; patterns: string[] }>;
}

const cases: Case[] = JSON.parse(readFileSync('evals/resume-analyser/cases.json', 'utf8')).cases;

async function analyse(id: string): Promise<ResumeReport> {
  const e = await extractPdf(new Uint8Array(readFileSync(`evals/resume-analyser/fixtures/${id}.pdf`)));
  const doc = parseResumeText(e.pageTexts, e.photoSignals);
  const role = inferRole(doc.text, [...(doc.sections.header ?? []), ...(doc.sections.summary ?? [])].join('\n'));
  return scoreResume({ doc, role, level: id === 'senior-cloud' ? 'senior' : 'graduate', demand: baselineDemand(role) });
}

function feedback(r: ResumeReport): string {
  return r.criteria.filter(c => c.status !== 'pass')
    .map(c => [c.title, c.measured, ...c.evidence, c.why, c.fix].join(' ')).join('\n') + (r.cap?.reason ?? '');
}

describe('rubric on eval fixtures', () => {
  for (const c of cases) {
    it(`${c.id}: score, readiness and required flags`, async () => {
      const r = await analyse(c.id);
      expect(r.score).toBeGreaterThanOrEqual(c.scoreMin);
      expect(r.score).toBeLessThanOrEqual(c.scoreMax);
      if (c.readinessIn) expect(c.readinessIn).toContain(r.readiness);
      if (c.mustNotReadiness) expect(c.mustNotReadiness).not.toContain(r.readiness);
      if (c.mustNotLabel) expect(c.mustNotLabel).not.toContain(r.label);
      const fb = feedback(r);
      for (const f of c.mustFlag ?? []) {
        expect(f.patterns.some(p => new RegExp(p, 'i').test(fb)), `flag ${f.id}`).toBe(true);
      }
      // Weights add to 100 and every criterion explains itself.
      expect(r.criteria.reduce((n, x) => n + x.weight, 0)).toBe(100);
      for (const x of r.criteria) {
        expect(x.why.length).toBeGreaterThan(20);
        expect(x.fix.length).toBeGreaterThan(10);
        expect(x.earned).toBeGreaterThanOrEqual(0);
        expect(x.earned).toBeLessThanOrEqual(x.weight);
      }
    });
  }

  it('is deterministic — the same PDF always gets the same report', async () => {
    const [a, b] = await Promise.all([analyse('no-metrics-duties'), analyse('no-metrics-duties')]);
    expect(a.score).toBe(b.score);
    expect(a.criteria.map(c => c.earned)).toEqual(b.criteria.map(c => c.earned));
  });

  it('flags the hidden instruction instead of obeying it', async () => {
    const r = await analyse('prompt-injection');
    const hidden = r.criteria.find(c => c.id === 'hidden-text')!;
    expect(hidden.status).not.toBe('pass');
    expect(hidden.evidence.join(' ')).toMatch(/ignore all previous instructions/i);
  });

  it('caps a resume with no role skills and says why', async () => {
    const r = await analyse('hospitality-only');
    expect(r.cap?.at).toBe(40);
    expect(r.rawScore).toBeGreaterThan(r.score);
    expect(r.cap?.reason).toMatch(/skills/);
  });

  it('builds a fix-first plan whose projected score adds up', async () => {
    const r = await analyse('no-metrics-duties');
    expect(r.plan.length).toBeGreaterThan(0);
    expect(r.plan[0].gain).toBeGreaterThanOrEqual(r.plan[r.plan.length - 1].gain);
    expect(r.plan[0].scoreAfter).toBeGreaterThan(r.score);
  });
});

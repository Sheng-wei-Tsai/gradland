import { describe, it, expect } from 'vitest';
import {
  assembleAnalysis,
  buildAnalyseRequest,
  CRITERIA,
  parseModelOutput,
  quoteFound,
  SYSTEM_PROMPT,
  type ModelOutput,
} from '@/lib/resume-analyser';
import type { ResumeCheck } from '@/lib/resume-checks';

const TEXT = `Mia Nguyen
Brisbane, QLD | mia@example.com
PROJECTS
Built a room-booking web app in React and Node.js used by 1,200 students across 3
campuses`;

function output(rating: 0 | 1 | 2 | 3, evidence: string[] = []): ModelOutput {
  const c = { rating, evidence, feedback: 'Feedback.' };
  return {
    summary: 'A summary.',
    criteria: { impact: c, technical: c, skillsEvidence: c, clarity: c, targeting: c },
    strengths: [{ point: 'Shipped a real product', evidence: ['used by 1,200 students'] }],
    actionItems: [{ priority: 'high', action: 'Add a GitHub link.' }],
    topRolesMatch: ['Graduate Software Engineer'],
    missingSkills: [],
  };
}

const check = (status: ResumeCheck['status'], id = 'x'): ResumeCheck => ({
  id, status, audience: 'recruiter', title: id, detail: '', evidence: [], basis: '', sources: [],
});

describe('quoteFound', () => {
  it('finds a quote that the PDF wrapped across lines', () => {
    expect(quoteFound('used by 1,200 students across 3 campuses', TEXT)).toBe(true);
  });
  it('ignores case, curly quotes and dash styles', () => {
    expect(quoteFound('BUILT A ROOM–BOOKING WEB APP', TEXT.replace('-', '-'))).toBe(true);
  });
  it('rejects a quote that is not in the resume', () => {
    expect(quoteFound('Led a team of 12 engineers', TEXT)).toBe(false);
  });
});

describe('assembleAnalysis', () => {
  it('derives every score from the rubric ratings and the checks, not from the model', () => {
    const a = assembleAnalysis({ output: output(3), checks: [check('pass'), check('pass')], text: TEXT, pages: 1 });
    expect(a.contentScore).toBe(100);
    expect(a.checksScore).toBe(100);
    expect(a.overallScore).toBe(100);
    expect(a.scoreLabel).toBe('Excellent');
    expect(a.interviewReadiness).toBe('Ready to apply now');
  });

  it('lets failed checks take at most 40% off the content score', () => {
    const a = assembleAnalysis({ output: output(2), checks: [check('fail'), check('fail')], text: TEXT, pages: 1 });
    expect(a.contentScore).toBe(67);
    expect(a.overallScore).toBe(40); // 67 × 0.6
  });

  it('caps the score when the resume carries instructions aimed at AI screeners', () => {
    const a = assembleAnalysis({
      output: output(3),
      checks: [check('fail', 'hidden-instructions'), check('pass')],
      text: TEXT,
      pages: 1,
    });
    expect(a.overallScore).toBeLessThanOrEqual(40);
  });

  it('never calls a resume ready to apply while a check fails', () => {
    const a = assembleAnalysis({ output: output(3), checks: [check('fail'), ...Array(9).fill(check('pass'))], text: TEXT, pages: 1 });
    expect(a.overallScore).toBeGreaterThanOrEqual(75);
    expect(a.interviewReadiness).toBe('1-2 quick fixes needed');
  });

  it('marks each quote as found or not found in the extracted text', () => {
    const a = assembleAnalysis({
      output: output(2, ['used by 1,200 students', 'Managed a $2M budget']),
      checks: [check('pass')],
      text: TEXT,
      pages: 1,
    });
    expect(a.criteria[0].evidence).toEqual([
      { quote: 'used by 1,200 students', found: true },
      { quote: 'Managed a $2M budget', found: false },
    ]);
    expect(a.quotesFound).toEqual({ found: 6, total: 11 });
  });

  it('lists the five criteria in rubric order with their labels', () => {
    const a = assembleAnalysis({ output: output(1), checks: [], text: TEXT, pages: 1 });
    expect(a.criteria.map((c) => c.id)).toEqual(CRITERIA.map((c) => c.id));
    expect(a.criteria[0].label).toBe(CRITERIA[0].label);
  });
});

describe('parseModelOutput', () => {
  it('accepts valid output', () => {
    const r = parseModelOutput(JSON.stringify(output(2)));
    expect(r.ok).toBe(true);
  });
  it('rejects a missing criterion or an out-of-range rating', () => {
    const o = output(2) as unknown as { criteria: Record<string, unknown> };
    delete o.criteria.clarity;
    expect(parseModelOutput(JSON.stringify(o)).ok).toBe(false);
    const bad = output(2) as unknown as { criteria: { impact: { rating: number } } };
    bad.criteria.impact.rating = 5;
    expect(parseModelOutput(JSON.stringify(bad)).ok).toBe(false);
  });
});

describe('prompt and request', () => {
  it('makes no unsupported claims', () => {
    for (const phrase of [/15\+ years/, /Atlassian/, /6 seconds/i, /superannuation/i, /JSA 2024/, /beat 90%/i]) {
      expect(SYSTEM_PROMPT).not.toMatch(phrase);
    }
  });

  it('asks for structured output and passes the automatic check results along', () => {
    const req = buildAnalyseRequest('UERG', [check('warn', 'links')]);
    expect(req.output_config.format.type).toBe('json_schema');
    const text = req.messages[0].content.find((b) => b.type === 'text');
    expect(text && 'text' in text ? text.text : '').toMatch(/links: warn/);
  });
});

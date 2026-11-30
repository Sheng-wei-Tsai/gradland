/**
 * Resume analyser: prompt, model call, output parsing and schema validation.
 *
 * Shared by the API route (app/api/resume-analyse/route.ts) and the offline
 * eval (scripts/eval-resume-analyser.ts), so the eval always measures the
 * exact prompt and settings that production uses.
 */
import type Anthropic from '@anthropic-ai/sdk';

/**
 * Claude Haiku 5.5: the low-cost model, about 30x cheaper than Sonnet 4.6 for
 * this prompt. Thinking is off because the task is structured extraction and
 * thinking tokens would count against max_tokens.
 */
export const RESUME_ANALYSER_MODEL = 'claude-haiku-5-5';
/** The full analysis runs about 2,000 output tokens; 2048 truncated most outputs. */
export const RESUME_ANALYSER_MAX_TOKENS = 4096;

export const SYSTEM_PROMPT = `You are a senior Australian IT recruiter and career coach with 15+ years of experience hiring for companies like Atlassian, Canva, CBA, and Accenture. You review resumes specifically for the Australian IT job market.

Analyse the provided resume PDF and return a JSON response with this exact structure:
{
  "overallScore": <number 0-100>,
  "scoreLabel": <"Excellent" | "Strong" | "Good" | "Needs Work" | "Major Revision Needed">,
  "summary": <2-3 sentence overall verdict focused on interview readiness for AU IT roles>,
  "auFormatting": {
    "score": <0-100>,
    "issues": [{ "severity": "critical"|"warning"|"pass", "title": <string>, "detail": <string> }]
  },
  "contentQuality": {
    "score": <0-100>,
    "strengths": [<string>],
    "gaps": [<string>]
  },
  "auMarketFit": {
    "score": <0-100>,
    "topRolesMatch": [<string>],
    "missingSkills": [<string>],
    "shortage": <boolean — true if candidate's skills align with JSA shortage occupations>
  },
  "actionItems": [
    { "priority": "high"|"medium"|"low", "action": <specific thing to change or add> }
  ],
  "interviewReadiness": <"Ready to apply now" | "1-2 quick fixes needed" | "Significant revision needed" | "Complete rewrite recommended">
}

Australian IT market context to apply:
- AU standard: 2 pages max for grads, 3 for senior. No photo, no DOB, no full home address.
- Use AU English spelling (analyse, colour, organisation).
- Quantified achievements (numbers, %, $) are highly valued by AU recruiters.
- GitHub/portfolio links are expected for tech roles.
- Super (superannuation) is separate from salary — candidates should know this.
- Key shortage occupations (JSA 2024): Software Engineer, DevOps/Cloud, Cyber Security, Data Engineer, ML Engineer.
- ATS keywords matter — LinkedIn/SEEK algorithms scan for tech stack terms.
- AU recruiters spend ~6 seconds on first pass — first 1/3 of resume must hook them.
- STAR format preferred for experience bullets (Situation, Task, Action, Result).

Be specific and actionable. Reference actual content from the resume in your feedback.
Return ONLY the JSON — no markdown fences, no preamble.`;

export const USER_INSTRUCTION =
  'Analyse this resume for the Australian IT job market. Return the JSON analysis as instructed.';

export const SCORE_LABELS = ['Excellent', 'Strong', 'Good', 'Needs Work', 'Major Revision Needed'] as const;
export const READINESS_VALUES = [
  'Ready to apply now',
  '1-2 quick fixes needed',
  'Significant revision needed',
  'Complete rewrite recommended',
] as const;
const SEVERITIES = ['critical', 'warning', 'pass'] as const;
const PRIORITIES = ['high', 'medium', 'low'] as const;

export interface ResumeAnalysis {
  overallScore: number;
  scoreLabel: (typeof SCORE_LABELS)[number];
  summary: string;
  auFormatting: {
    score: number;
    issues: Array<{ severity: (typeof SEVERITIES)[number]; title: string; detail: string }>;
  };
  contentQuality: { score: number; strengths: string[]; gaps: string[] };
  auMarketFit: { score: number; topRolesMatch: string[]; missingSkills: string[]; shortage: boolean };
  actionItems: Array<{ priority: (typeof PRIORITIES)[number]; action: string }>;
  interviewReadiness: (typeof READINESS_VALUES)[number];
}

export interface AnalyseOptions {
  model?: string;
  /** Omitted by default, which uses the API default. Set by the eval to compare settings. */
  temperature?: number;
}

/** Build the exact Messages API request production sends. */
export function buildAnalyseRequest(pdfBase64: string, opts: AnalyseOptions = {}) {
  return {
    model: opts.model ?? RESUME_ANALYSER_MODEL,
    max_tokens: RESUME_ANALYSER_MAX_TOKENS,
    thinking: { type: 'disabled' as const },
    ...(opts.temperature === undefined ? {} : { temperature: opts.temperature }),
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user' as const,
        content: [
          {
            type: 'document' as const,
            source: { type: 'base64' as const, media_type: 'application/pdf' as const, data: pdfBase64 },
          },
          { type: 'text' as const, text: USER_INSTRUCTION },
        ],
      },
    ],
  };
}

/**
 * Call the model and return its raw text, token usage and stop reason.
 * Throws on API errors. stopReason 'max_tokens' means the JSON was cut off.
 */
export async function requestAnalysis(client: Anthropic, pdfBase64: string, opts: AnalyseOptions = {}) {
  const message = await client.messages.create(buildAnalyseRequest(pdfBase64, opts));
  const text = message.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
  return { raw: text, usage: message.usage, stopReason: message.stop_reason };
}

export type ParseResult =
  | { ok: true; analysis: ResumeAnalysis; repairedFences: boolean }
  | { ok: false; stage: 'json' | 'schema'; errors: string[] };

/**
 * Parse and validate model output. Tolerates a ```json fence (the model
 * sometimes adds one despite the instruction), but nothing else: anything
 * that is not valid JSON matching the schema is rejected.
 */
export function parseAnalysis(raw: string): ParseResult {
  let text = raw.trim();
  let repairedFences = false;
  const fenced = text.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/);
  if (fenced) {
    text = fenced[1].trim();
    repairedFences = true;
  }

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, stage: 'json', errors: ['Output is not valid JSON'] };
  }

  const errors = validateAnalysis(value);
  if (errors.length) return { ok: false, stage: 'schema', errors };
  return { ok: true, analysis: value as ResumeAnalysis, repairedFences };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isScore = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
const isStrArr = (v: unknown) => Array.isArray(v) && v.every((s) => typeof s === 'string');
const oneOf = (list: readonly string[], v: unknown) => typeof v === 'string' && list.includes(v);

/** Return every schema violation (empty array = valid). */
export function validateAnalysis(v: unknown): string[] {
  const e: string[] = [];
  if (!isObj(v)) return ['Output is not a JSON object'];

  if (!isScore(v.overallScore)) e.push('overallScore must be a number 0-100');
  if (!oneOf(SCORE_LABELS, v.scoreLabel)) e.push('scoreLabel is not an allowed value');
  if (typeof v.summary !== 'string' || !v.summary.trim()) e.push('summary must be a non-empty string');
  if (!oneOf(READINESS_VALUES, v.interviewReadiness)) e.push('interviewReadiness is not an allowed value');

  const f = v.auFormatting;
  if (!isObj(f) || !isScore(f.score)) e.push('auFormatting.score must be a number 0-100');
  else if (
    !Array.isArray(f.issues) ||
    !f.issues.every((i) => isObj(i) && oneOf(SEVERITIES, i.severity) && typeof i.title === 'string' && typeof i.detail === 'string')
  ) e.push('auFormatting.issues has an invalid item');

  const c = v.contentQuality;
  if (!isObj(c) || !isScore(c.score)) e.push('contentQuality.score must be a number 0-100');
  else if (!isStrArr(c.strengths) || !isStrArr(c.gaps)) e.push('contentQuality.strengths and gaps must be string arrays');

  const m = v.auMarketFit;
  if (!isObj(m) || !isScore(m.score)) e.push('auMarketFit.score must be a number 0-100');
  else {
    if (!isStrArr(m.topRolesMatch) || !isStrArr(m.missingSkills)) e.push('auMarketFit role and skill lists must be string arrays');
    if (typeof m.shortage !== 'boolean') e.push('auMarketFit.shortage must be a boolean');
  }

  if (
    !Array.isArray(v.actionItems) ||
    !v.actionItems.every((a) => isObj(a) && oneOf(PRIORITIES, a.priority) && typeof a.action === 'string')
  ) e.push('actionItems has an invalid item');

  return e;
}

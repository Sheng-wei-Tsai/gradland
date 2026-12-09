/**
 * One full resume analysis: read the PDF, run the automatic checks, ask the
 * model for rubric ratings, and assemble the result. Used by the API route and
 * the offline eval so both run the same steps. Server only.
 */
import type Anthropic from '@anthropic-ai/sdk';
import { runResumeChecks, type ResumeCheck } from './resume-checks';
import { extractResumePdf } from './resume-pdf';
import { assembleAnalysis, parseModelOutput, requestAnalysis, type AnalyseOptions, type ResumeAnalysis } from './resume-analyser';

/** Below this many characters the PDF has no usable text layer, so there is nothing to rate. */
export const NO_TEXT_THRESHOLD = 20;

export type AnalysisRun =
  | { kind: 'ok'; analysis: ResumeAnalysis; usage: Anthropic.Usage }
  | { kind: 'unreadable' }
  | { kind: 'no-text'; checks: ResumeCheck[]; pages: number }
  | { kind: 'invalid-output'; stage: 'json' | 'schema'; errors: string[]; stopReason: string | null; usage: Anthropic.Usage };

/** Throws on API errors; every other outcome is a returned value. */
export async function analyseResumePdf(client: Anthropic, bytes: Uint8Array, opts: AnalyseOptions = {}): Promise<AnalysisRun> {
  let pdf;
  try {
    // pdf.js takes ownership of the buffer it is given, so pass a copy.
    pdf = await extractResumePdf(new Uint8Array(bytes));
  } catch {
    return { kind: 'unreadable' };
  }

  const checks = runResumeChecks(pdf);
  if (pdf.text.replace(/\s/g, '').length < NO_TEXT_THRESHOLD) return { kind: 'no-text', checks, pages: pdf.pages };

  const base64 = Buffer.from(bytes).toString('base64');
  const { raw, usage, stopReason } = await requestAnalysis(client, base64, checks, opts);
  const parsed = parseModelOutput(raw);
  if (!parsed.ok) return { kind: 'invalid-output', stage: parsed.stage, errors: parsed.errors, stopReason, usage };

  return {
    kind: 'ok',
    analysis: assembleAnalysis({ output: parsed.output, checks, text: pdf.text, pages: pdf.pages, model: opts.model }),
    usage,
  };
}

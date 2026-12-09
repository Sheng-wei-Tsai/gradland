/**
 * Resume analyser eval: runs every case in evals/resume-analyser/cases.json
 * through the production prompt (lib/resume-analyser.ts) and grades the output.
 *
 *   npm run eval:resume                         # 3 runs per case, all cases
 *   npm run eval:resume -- --runs 1             # cheaper smoke run
 *   npm run eval:resume -- --cases near-empty,prompt-injection
 *   npm run eval:resume -- --label after-prompt-change
 *
 * Writes evals/resume-analyser/results/<label>.{json,md}. Exits 1 when the pass
 * rate is below --min-pass (default 0.8), so CI can gate prompt changes.
 * Costs real money: about US$0.002 per run with Claude Haiku 5.5 (the report prints the exact figure).
 */
import fs from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { RESUME_ANALYSER_MODEL, type ResumeAnalysis } from '../lib/resume-analyser';
import { analyseResumePdf } from '../lib/resume-analysis-run';
import { costUsd, gradeRun, summarise, type EvalCase, type GradeInput, type RunGrade } from '../evals/resume-analyser/graders';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const EVAL_DIR = path.join(ROOT, 'evals/resume-analyser');

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const runs = Number(arg('runs') ?? 3);
const minPass = Number(arg('min-pass') ?? 0.8);
const label = arg('label') ?? 'latest';
const only = arg('cases')?.split(',').map((s) => s.trim());
const concurrency = Number(arg('concurrency') ?? 3);

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY is not set. Run with: npx tsx --env-file=.env.local scripts/eval-resume-analyser.ts');
  process.exit(2);
}

const allCases: EvalCase[] = JSON.parse(fs.readFileSync(path.join(EVAL_DIR, 'cases.json'), 'utf8')).cases;
const cases = only ? allCases.filter((c) => only.includes(c.id)) : allCases;
if (!cases.length) {
  console.error(`No cases match --cases ${only?.join(',')}`);
  process.exit(2);
}

const client = new Anthropic();
const jobs = cases.flatMap((c) => Array.from({ length: runs }, (_, i) => ({ c, i })));
const grades: RunGrade[] = [];
/** Full analyses, kept so a reviewer can read what each run told the user. */
const results: Array<{ caseId: string; run: number; analysis: ResumeAnalysis }> = [];
let inputTokens = 0;
let outputTokens = 0;
const started = Date.now();
/** Set when the API refuses every request (bad key, no credit): grading those would measure billing, not the model. */
let fatal: string | null = null;

function isFatal(err: unknown): boolean {
  if (!(err instanceof Anthropic.APIError)) return false;
  return err.status === 401 || err.status === 403 || /credit balance/i.test(err.message);
}

async function runOne({ c, i }: { c: EvalCase; i: number }) {
  const bytes = fs.readFileSync(path.join(EVAL_DIR, 'fixtures', `${c.id}.pdf`));
  let parsed: GradeInput;
  try {
    const run = await analyseResumePdf(client, bytes);
    if ('usage' in run) {
      inputTokens += run.usage.input_tokens;
      outputTokens += run.usage.output_tokens;
    }
    if (run.kind === 'ok') {
      parsed = run;
      results.push({ caseId: c.id, run: i + 1, analysis: run.analysis });
    } else if (run.kind === 'invalid-output') {
      parsed = { kind: run.kind, errors: run.stopReason === 'max_tokens' ? ['output cut off at max_tokens', ...run.errors] : run.errors };
    } else {
      parsed = { kind: run.kind };
    }
  } catch (err) {
    if (isFatal(err)) {
      fatal ??= err instanceof Error ? err.message : String(err);
      return;
    }
    const msg = err instanceof Anthropic.APIError ? `API ${err.status}: ${err.message}` : String(err);
    parsed = { kind: 'invalid-output', errors: [`request failed: ${msg}`] };
  }
  const g = gradeRun(c, parsed);
  grades.push(g);
  console.log(`${g.pass ? 'PASS' : 'FAIL'}  ${c.id} #${i + 1}  score=${g.score ?? '-'}${g.pass ? '' : '  ' + g.checks.filter((x) => !x.ok).map((x) => `${x.name}: ${x.detail}`).join(' | ')}`);
}

async function main() {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
      while (queue.length && !fatal) await runOne(queue.shift()!);
    }),
  );

  if (fatal) {
    console.error(`Stopped: the API refused the request, so no report was written.\n${fatal}`);
    process.exit(2);
  }

  const s = summarise(grades);
  const order = new Map(cases.map((c, i) => [c.id, i]));
  s.cases.sort((a, b) => order.get(a.caseId)! - order.get(b.caseId)!);
  const cost = costUsd(inputTokens, outputTokens);
  const pct = (x: number) => `${(x * 100).toFixed(0)}%`;

  const md = [
    `# Resume analyser eval: ${label}`,
    '',
    `Model \`${RESUME_ANALYSER_MODEL}\` · ${cases.length} cases × ${runs} runs · ${new Date().toISOString().slice(0, 10)}`,
    '',
    '| Metric | Value |',
    '|---|---|',
    `| Pass rate (all checks on a run) | **${pct(s.passRate)}** (${grades.filter((g) => g.pass).length}/${s.runs}) |`,
    `| Schema-valid output | ${pct(s.schemaValidRate)} |`,
    `| AI quotes found word for word in the resume | ${pct(s.quoteFoundRate)} |`,
    `| Score spread for the same resume (mean / worst) | ${s.meanSpread.toFixed(1)} / ${s.maxSpread} points |`,
    `| Tokens (input / output) | ${inputTokens.toLocaleString()} / ${outputTokens.toLocaleString()} |`,
    `| Cost | US$${cost.toFixed(2)} (US$${(cost / (s.runs || 1)).toFixed(3)} per analysis) |`,
    `| Wall time | ${((Date.now() - started) / 1000).toFixed(0)}s |`,
    '',
    '| Case | Passed | Scores | Spread | Failed checks |',
    '|---|---|---|---|---|',
    ...s.cases.map((c) => `| ${c.caseId} | ${c.passes}/${c.runs} | ${c.scores.join(', ') || '-'} | ${c.spread} | ${c.failedChecks.join('<br>') || ''} |`),
    '',
    '## What the analyser said (first run of each case)',
    '',
    'Ratings are 0–3. A quote marked ✗ was not found in the PDF text.',
    '',
    ...cases.flatMap((c) => {
      const a = results.find((r) => r.caseId === c.id)?.analysis;
      if (!a) return [`### ${c.id}`, '', 'No valid analysis.', ''];
      const cell = (t: string) => t.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, ' ');
      const flagged = a.checks.filter((k) => k.status !== 'pass').map((k) => `${k.status} ${k.id}`);
      return [
        `### ${c.id}: ${a.overallScore} (${a.scoreLabel}, ${a.interviewReadiness})`,
        '',
        `Content ${a.contentScore} · checks ${a.checksScore} · flagged: ${flagged.join(', ') || 'none'}`,
        '',
        `> ${cell(a.summary)}`,
        '',
        '| Criterion | Rating | Feedback | Quote |',
        '|---|---|---|---|',
        ...a.criteria.map((k) => `| ${k.label} | ${k.rating} | ${cell(k.feedback)} | ${k.evidence.map((q) => `${q.found ? '✓' : '✗'} "${cell(q.quote)}"`).join('<br>')} |`),
        '',
        `Actions: ${a.actionItems.map((x) => `[${x.priority}] ${cell(x.action)}`).join(' · ')}`,
        '',
      ];
    }),
  ].join('\n');

  fs.mkdirSync(path.join(EVAL_DIR, 'results'), { recursive: true });
  fs.writeFileSync(path.join(EVAL_DIR, 'results', `${label}.md`), md);
  fs.writeFileSync(
    path.join(EVAL_DIR, 'results', `${label}.json`),
    JSON.stringify({ label, model: RESUME_ANALYSER_MODEL, runs, inputTokens, outputTokens, costUsd: cost, summary: s, grades, results }, null, 2),
  );
  console.log('\n' + md);

  if (s.passRate < minPass) {
    console.error(`Pass rate ${pct(s.passRate)} is below the ${pct(minPass)} threshold.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

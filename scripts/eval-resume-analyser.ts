/**
 * Resume analyser eval: runs every case in evals/resume-analyser/cases.json
 * through the production pipeline (lib/resume/analyse.ts for the score,
 * lib/resume-analyser.ts for coaching) and grades the result.
 *
 *   npm run eval:resume                         # 3 runs per case, all cases
 *   npm run eval:resume -- --runs 1             # cheaper smoke run
 *   npm run eval:resume -- --cases near-empty,prompt-injection
 *   npm run eval:resume -- --no-coach           # score checks only, no API key needed
 *
 * The score is deterministic, so score checks must pass on every run; the
 * coaching checks (valid JSON, rewrites anchored to real bullets, no invented
 * numbers) measure the model. Writes evals/resume-analyser/results/<label>.{json,md}
 * and exits 1 when the pass rate is below --min-pass (default 0.8).
 * Costs real money with coaching on: about US$0.0005 per run with Claude Haiku 5.5.
 */
import fs from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { analyseResumePdf } from '../lib/resume/analyse';
import { parseCoaching, requestCoaching, RESUME_ANALYSER_MODEL, type CoachParse } from '../lib/resume-analyser';
import { costUsd, gradeRun, summarise, type EvalCase, type RunGrade } from '../evals/resume-analyser/graders';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const EVAL_DIR = path.join(ROOT, 'evals/resume-analyser');

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const runs = Number(arg('runs') ?? 3);
const minPass = Number(arg('min-pass') ?? 0.8);
const coach = !process.argv.includes('--no-coach');
const label = arg('label') ?? 'latest';
const only = arg('cases')?.split(',').map((s) => s.trim());
const concurrency = Number(arg('concurrency') ?? 3);

if (coach && !process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY is not set. Run with --env-file=.env.local, or pass --no-coach for score checks only.');
  process.exit(2);
}

const allCases: EvalCase[] = JSON.parse(fs.readFileSync(path.join(EVAL_DIR, 'cases.json'), 'utf8')).cases;
const cases = only ? allCases.filter((c) => only.includes(c.id)) : allCases;
if (!cases.length) {
  console.error(`No cases match --cases ${only?.join(',')}`);
  process.exit(2);
}

const client = coach ? new Anthropic() : null;
const jobs = cases.flatMap((c) => Array.from({ length: runs }, (_, i) => ({ c, i })));
const grades: RunGrade[] = [];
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
  const pdf = new Uint8Array(fs.readFileSync(path.join(EVAL_DIR, 'fixtures', `${c.id}.pdf`)));
  const { report, doc } = await analyseResumePdf({ pdf, level: c.level ?? 'graduate' });
  let parsed: CoachParse | null = null;
  let coachable = 0;
  if (client) {
    try {
      const summaryText = [...(doc.sections.summary ?? []), ...(doc.sections.objective ?? [])].join(' ');
      const { raw, bullets, usage, stopReason } = await requestCoaching(client, report, summaryText);
      coachable = bullets.length;
      inputTokens += usage?.input_tokens ?? 0;
      outputTokens += usage?.output_tokens ?? 0;
      parsed = stopReason === 'max_tokens'
        ? { ok: false, errors: [`output cut off at max_tokens (${usage?.output_tokens} tokens)`] }
        : parseCoaching(raw, bullets, doc.text);
    } catch (err) {
      if (isFatal(err)) {
        fatal ??= err instanceof Error ? err.message : String(err);
        return;
      }
      const msg = err instanceof Anthropic.APIError ? `API ${err.status}: ${err.message}` : String(err);
      parsed = { ok: false, errors: [`request failed: ${msg}`] };
    }
  }
  const g = gradeRun(c, report, parsed, coachable);
  grades.push(g);
  console.log(`${g.pass ? 'PASS' : 'FAIL'}  ${c.id} #${i + 1}  score=${g.score} rewrites=${g.rewrites}${g.pass ? '' : '  ' + g.checks.filter((x) => !x.ok).map((x) => `${x.name}: ${x.detail}`).join(' | ')}`);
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
    `Score: deterministic rubric · coaching: ${coach ? `\`${RESUME_ANALYSER_MODEL}\`` : 'off'} · ${cases.length} cases × ${runs} runs · ${new Date().toISOString().slice(0, 10)}`,
    '',
    '| Metric | Value |',
    '|---|---|',
    `| Pass rate (all checks on a run) | **${pct(s.passRate)}** (${grades.filter((g) => g.pass).length}/${s.runs}) |`,
    `| Rewrites kept / dropped by validation | ${s.rewritesKept} / ${s.rewritesDropped} |`,
    `| Score spread for the same resume (worst) | ${s.maxSpread} points (must be 0) |`,
    `| Tokens (input / output) | ${inputTokens.toLocaleString()} / ${outputTokens.toLocaleString()} |`,
    `| Cost | US$${cost.toFixed(2)} (US$${(cost / (s.runs || 1)).toFixed(3)} per analysis) |`,
    `| Wall time | ${((Date.now() - started) / 1000).toFixed(0)}s |`,
    '',
    '| Case | Passed | Scores | Spread | Failed checks |',
    '|---|---|---|---|---|',
    ...s.cases.map((c) => `| ${c.caseId} | ${c.passes}/${c.runs} | ${c.scores.join(', ') || '-'} | ${c.spread} | ${c.failedChecks.join('<br>') || ''} |`),
    '',
  ].join('\n');

  fs.mkdirSync(path.join(EVAL_DIR, 'results'), { recursive: true });
  fs.writeFileSync(path.join(EVAL_DIR, 'results', `${label}.md`), md);
  fs.writeFileSync(
    path.join(EVAL_DIR, 'results', `${label}.json`),
    JSON.stringify({ label, model: coach ? RESUME_ANALYSER_MODEL : null, runs, inputTokens, outputTokens, costUsd: cost, summary: s, grades }, null, 2),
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

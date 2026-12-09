/**
 * Probe GitHub Models from CI to see what the content pipelines get back.
 *
 *   GH_MODELS_TOKEN=... npx tsx scripts/github-models-probe.ts
 *
 * Prints the raw status, content-type, final URL and body head of the
 * catalog and inference endpoints, then calls githubModelsMessage() once per
 * mapped model. Exits 1 if any mapped model fails, so the smoke workflow
 * shows red while GitHub Models is not answering.
 */
import { githubModelsMessage } from './llm-github';

const token = process.env.GH_MODELS_TOKEN || process.env.GITHUB_MODELS_TOKEN;
if (!token) {
  console.error('GH_MODELS_TOKEN not set');
  process.exit(1);
}

async function raw(label: string, url: string, init: RequestInit) {
  try {
    const res = await fetch(url, init);
    const body = await res.text();
    console.log(`\n[${label}] ${init.method ?? 'GET'} ${url}`);
    console.log(`  status:        ${res.status} ${res.statusText}`);
    console.log(`  content-type:  ${res.headers.get('content-type') ?? '(none)'}`);
    console.log(`  redirected:    ${res.redirected}${res.redirected ? ` → ${res.url}` : ''}`);
    for (const h of ['server', 'x-github-request-id', 'x-ms-request-id', 'deprecation', 'sunset', 'link']) {
      const v = res.headers.get(h);
      if (v) console.log(`  ${h}: ${v}`);
    }
    console.log(`  body (${body.length} bytes): ${body.slice(0, 300).replace(/\s+/g, ' ')}`);
  } catch (err) {
    console.log(`\n[${label}] ${url} → fetch threw: ${(err as Error).message}`);
  }
}

const auth = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

async function main() {
  await raw('catalog', 'https://models.github.ai/catalog/models', { headers: auth });
  await raw('inference', 'https://models.github.ai/inference/chat/completions', {
    method: 'POST',
    redirect: 'manual',
    headers: { ...auth, 'Content-Type': 'application/json', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({
      model: 'mistral-ai/ministral-3b',
      messages: [{ role: 'user', content: 'Reply with the word pong.' }],
      max_tokens: 5,
    }),
  });

  let failures = 0;
  for (const model of ['claude-haiku-4-5-20251001', 'claude-sonnet-4-6', 'claude-opus-4-7']) {
    try {
      const out = await githubModelsMessage({ model, prompt: 'Reply with the word pong.', timeoutMs: 30_000 });
      console.log(`\n✓ ${model}: GitHub Models answered: ${out.slice(0, 80)}`);
    } catch (err) {
      failures++;
      console.log(`\n✗ ${model}: ${(err as Error).message}`);
    }
  }
  if (failures) {
    console.error(`\n${failures} of 3 mapped models failed — content pipelines will fall back to the Claude CLI.`);
    process.exit(1);
  }
}

main();

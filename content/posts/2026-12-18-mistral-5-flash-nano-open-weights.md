---
title: "Mistral 5 Flash and Nano: 1M-Token Context, Open Weights"
date: "2026-12-18"
excerpt: "Mistral dropped two open-weight reasoning models with 1M-token context windows and pricing well below Claude Haiku. Here's what matters for developers building AI apps."
tags: ["AI", "TypeScript", "Next.js"]
coverEmoji: "⚡"
auto_generated: true
source_url: "https://mistral.ai/news/mistral-5/"
---

Mistral shipped two new models yesterday: Mistral 5 Flash and Mistral 5 Nano. The headline is a 1M-token context window on both, open weights on Hugging Face, and pricing that makes Claude Haiku look expensive. Worth paying attention to if you're building anything AI-powered.

## What they are

Both models use a mixture-of-experts (MoE) architecture — a large parameter count on paper, but only a fraction is active per inference. This is why the price-to-performance is good.

**Mistral 5 Flash** is the main event: 422B total parameters, 24B active. Reports put it close to DeepSeek R1 on reasoning benchmarks. It supports tool calling, structured JSON output, image and PDF input, and prompt caching.

**Mistral 5 Nano** runs with 95B total parameters, 7B active. Half the price of Flash, same 1M context window, same feature set. For classification, extraction, and summarisation tasks where you don't need heavy reasoning, Nano is the one to benchmark first.

Both models are available as open weights on Hugging Face under a modified MIT licence. That means you can self-host if you have the hardware, or run them via any provider that hosts Mistral models.

## Pricing vs. what you're probably using

Via OpenRouter today:

| Model | Input ($/M tokens) | Output ($/M tokens) |
|---|---|---|
| Mistral 5 Flash | $0.105 | $0.30 |
| Mistral 5 Nano | $0.053 | $0.15 |
| Claude Haiku 3.5 | $0.80 | $4.00 |
| Claude Sonnet 4.x | $3.00 | $15.00 |

Nano is roughly 15× cheaper than Haiku on output tokens. For high-volume, lower-stakes work — classifiers, extractors, formatters — that gap matters.

## Dropping them into a Next.js route

Both models are available via the Mistral API and OpenRouter. OpenRouter is the easiest starting point because it uses the OpenAI-compatible API you're probably already set up with.

```typescript
// lib/mistral.ts
import OpenAI from 'openai'

export const mistralFlash = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY!,
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL!,
  },
})

export const FLASH  = 'mistralai/mistral-5-flash'
export const NANO   = 'mistralai/mistral-5-nano'
```

Then in an API route:

```typescript
// app/api/extract/route.ts
import { mistralFlash, NANO } from '@/lib/mistral'
import { z } from 'zod'
import { zodResponseFormat } from 'openai/helpers/zod'

const SkillsSchema = z.object({
  skills:      z.array(z.string()),
  experience:  z.number().describe('years of experience mentioned'),
  seniority:   z.enum(['junior', 'mid', 'senior', 'lead']),
})

export async function POST(request: Request) {
  const { resumeText } = await request.json()

  const result = await mistralFlash.beta.chat.completions.parse({
    model: NANO,
    messages: [
      {
        role: 'user',
        content: `Extract structured data from this resume:\n\n${resumeText}`,
      },
    ],
    response_format: zodResponseFormat(SkillsSchema, 'skills_extraction'),
  })

  return Response.json(result.choices[0].message.parsed)
}
```

If you'd rather use the official Mistral SDK for its native streaming and tool-call helpers:

```bash
npm install @mistralai/mistralai
```

```typescript
import Mistral from '@mistralai/mistralai'

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY! })

const stream = await client.chat.stream({
  model: 'mistral-5-flash-latest',
  messages: [{ role: 'user', content: prompt }],
})

for await (const chunk of stream) {
  process.stdout.write(chunk.data.choices[0]?.delta.content ?? '')
}
```

## The 1M-token window in practice

A million tokens is roughly 750,000 words, or a codebase in the tens of thousands of lines. The practical implication: you don't need to chunk documents or build a retrieval layer for most things you'd actually want to analyse.

Pass a full PDF, a whole repo's worth of files, or a year of support tickets in one shot and ask the question directly. No vector database, no chunk boundaries cutting through important context, no retrieval errors.

One caveat the reports flag: independent long-context benchmark results weren't available at launch. Treat the 1M figure as a hardware capability, not a guarantee of coherent reasoning across the full window. Worth testing on your actual use case before committing.

## What I'd build with this

**Full-repo code auditor.** Bundle every `.ts` and `.tsx` file in a Next.js project into a single prompt and ask Flash to identify security issues, inconsistent patterns, and dead code. No chunking. One pass. At $0.105/M tokens, reviewing a 50,000-line codebase costs under a dollar.

**Job application summariser without RAG.** Drop the full job description, the company's last three blog posts, the candidate's resume, and a cover letter template into Nano and generate a tailored draft. Everything in context at once — the output is noticeably better than when you have to retrieve and assemble fragments.

**High-volume document classifier.** If you're processing thousands of documents (contracts, support tickets, resumes at scale), Nano at $0.053/M input is worth running against your current Haiku or GPT-4o-mini setup. At that volume the cost difference adds up fast.

## My take

The open weights are the most interesting part. Having a 1M-context reasoning model you can run yourself or fine-tune removes a category of vendor-lock concerns. For product features you can't send through a third-party API, that matters.

Flash and Nano just went on my benchmark list for every new AI feature build. At those prices the floor for "worth trying" is basically zero.

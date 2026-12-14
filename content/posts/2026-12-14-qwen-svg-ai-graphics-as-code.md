---
title: "Qwen-SVG Generates Graphics as Code — Here's Why That Matters for Web Dev"
date: "2026-12-14"
excerpt: "Alibaba's Qwen-SVG doesn't output PNGs. It outputs SVG markup — paths, gradients, animations — that renders natively in the browser. That's a different kind of AI image generation."
tags: ["AI", "SVG", "Next.js", "TypeScript"]
coverEmoji: "🎨"
auto_generated: true
source_url: "https://github.com/QwenLM/Qwen-SVG"
---

AI image generation has had a persistent web problem: it outputs pixels. You get a PNG, host it on a CDN, and now you're dealing with fixed resolution, no CSS interaction, no animations, and file sizes that dwarf what the image actually represents. It's a rasterised dead end.

Qwen-SVG, which Alibaba's Qwen team dropped last week to 3,100+ GitHub stars, takes a different approach. Instead of generating pixels, it generates SVG code — `<path>` elements, `<linearGradient>` fills, `<animateTransform>` keyframes. The browser renders it natively. You can inspect it, animate it with CSS, edit individual elements, and it scales to any size with zero quality loss.

That's worth paying attention to.

## What it actually generates

The model encodes four types of output as SVG markup.

**CodeImage** — vector images built from paths and gradients. The model traces object outlines with Bézier curves, adds `<linearGradient>` fills for lighting and material, and groups elements by object using `<g>`. The structure maps to meaning: each group is a recognisable part of the scene, not an arbitrary cluster of pixels.

**CodeVideo** — animation using `<animateTransform>` and CSS `@keyframes`. Not a GIF, not an MP4 — the motion is code. Named keyframes controlling separate objects, timing functions, transform sequences. You can read it.

**CodeLanguage** — text that takes two forms: editable `<text>` elements for typeset layouts, or `<path>` elements tracing calligraphic stroke shapes when you need handwriting or East Asian script.

**CodeAudio** — the strangest one. Sound encoded as `<cosine>` elements containing discrete cosine transform frequency coefficients. A tiny JavaScript decoder reconstructs the waveform at render time. 107 lines of SVG code reconstructs 73,168 audio samples in one of their demos. The whole thing — animation, subtitle text, background audio — fits in a single `.svg` file a browser opens directly.

The key idea from the paper: instead of learning to map inputs to latent spaces you can't read, the model learns to write SVG, a language that is already interpretable, composable, and executable.

## Calling it from TypeScript

Qwen models go through Alibaba's DashScope API, which exposes an OpenAI-compatible endpoint. The `openai` SDK works with a base URL swap.

```typescript
import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.DASHSCOPE_API_KEY,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
})

const result = await client.chat.completions.create({
  model: 'qwen-svg',
  messages: [
    {
      role: 'user',
      content:
        'Draw a simple bar chart showing monthly active users: ' +
        'Jan 1200, Feb 1800, Mar 2400, Apr 3100, May 3800, Jun 4600. ' +
        'Use a teal colour scheme, clean sans-serif labels.',
    },
  ],
})

const svg = result.choices[0].message.content
// Raw SVG markup — no URL, no base64, just code
```

The response is the SVG string itself. You can inject it directly into the DOM, serve it with `Content-Type: image/svg+xml`, or write it to disk as an asset.

## A Next.js route that generates SVG on demand

Here's how I'd wire this up as an API route — returning the SVG directly so the browser can render it as an image or the client can inject it inline.

```typescript
// app/api/generate-diagram/route.ts
import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { requireSubscription, checkEndpointRateLimit } from '@/lib/subscription'

const qwen = new OpenAI({
  apiKey: process.env.DASHSCOPE_API_KEY!,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
})

export async function POST(req: NextRequest) {
  await requireSubscription(req)
  await checkEndpointRateLimit(req, 'generate-diagram', 10, 3600)

  const { prompt } = await req.json()
  if (!prompt || typeof prompt !== 'string' || prompt.length > 500) {
    return NextResponse.json({ error: 'Invalid prompt' }, { status: 400 })
  }

  const result = await qwen.chat.completions.create({
    model: 'qwen-svg',
    messages: [{ role: 'user', content: prompt }],
  })

  const svg = result.choices[0].message.content ?? ''

  return new NextResponse(svg, {
    headers: { 'Content-Type': 'image/svg+xml' },
  })
}
```

On the client, injecting it inline gives you full CSS control:

```tsx
'use client'
import { useState } from 'react'

export function DiagramGenerator({ prompt }: { prompt: string }) {
  const [svg, setSvg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function generate() {
    setLoading(true)
    const res = await fetch('/api/generate-diagram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    })
    if (res.ok) setSvg(await res.text())
    setLoading(false)
  }

  if (loading) return <div className="skeleton" style={{ height: 240 }} />

  return (
    <div>
      {svg ? (
        // dangerouslySetInnerHTML is fine here — this is model-generated SVG,
        // not user-supplied HTML. Treat it like you'd treat a chart library output.
        <div dangerouslySetInnerHTML={{ __html: svg }} style={{ width: '100%' }} />
      ) : (
        <button onClick={generate}>Generate diagram</button>
      )}
    </div>
  )
}
```

The SVG scales to whatever width the container has. No `width`/`height` attributes needed on the component, no `next/image` wrapper, no CDN origin to add to `remotePatterns`.

## What I'd build with this

**Dynamic salary charts for visa tracker pages.** Right now Gradland's salary content is static. A Qwen-SVG integration could generate a styled bar chart from a prompt like "show median software engineer salary: 485 visa $95k, 482 sponsor $112k, PR $128k, citizen $135k" — no charting library dependency, no Recharts in the bundle, fully responsive output.

**Auto-generated visa timeline diagrams.** The 485 → 482 → PR pathway is linear but has lots of steps with variable timing. I could prompt "draw a horizontal timeline: visa lodged March 2026, bridging visa July 2026, interview November 2026, decision pending" and get back an SVG I can drop straight into the page. Currently I'd build this by hand with divs.

**On-demand icons from text descriptions.** I keep a static icon set that gets stale. With SVG generation, I can generate task-specific icons when I need them: "draw a minimal icon: graduation cap overlaid with a location pin" → a 300-byte inline SVG that never loads from a CDN, never flashes, and can be re-coloured with a CSS `fill` variable.

## My read on this

The underlying idea — representing perception as code rather than raw signal — is genuinely interesting research. Pixels are implicit: you can't look at a bitmap and understand what objects are where. SVG is explicit: the model has to reason about shapes, composition, and relationships to produce valid output. That structural constraint might actually improve coherence.

Practically speaking: the DashScope sign-up friction is real, and the model's availability outside of China is still patchy. The API availability for `qwen-svg` specifically is worth confirming against the current DashScope docs before building on it.

But the broader point stands regardless of this specific model. SVG has always been the most underused output format in AI tooling. Everything generates PNGs. PNGs don't animate, don't scale, can't be targeted by CSS selectors, and have to be hosted. Any model that outputs code I can inspect and render natively is immediately more useful to me than one that returns a URL to a JPEG — even before getting into the multimodal theory.

Watch the open-weight replications of this approach. That's when it gets cheap enough to run in every content generation pipeline.

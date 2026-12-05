---
title: "Forma: Headless 3D Modeling Built for AI Agents"
date: "2026-12-05"
excerpt: "A 1.7 MB Rust binary just replaced 953 MB of headless Blender for AI-driven 3D modeling — with an MCP server included."
tags: ["AI", "Rust", "MCP", "Agents"]
coverEmoji: "🧊"
auto_generated: true
source_url: "https://github.com/wrong-nebula/forma"
---

If you've tried giving an AI agent 3D modelling abilities, headless Blender is the obvious choice. It's also a terrible one — 953 MB installation, 1.3-second cold starts, `bpy` scripts that snap at the slightest prompt variation. This week, [Forma](https://github.com/wrong-nebula/forma) landed with 8,000 GitHub stars: a pure-Rust 3D modelling engine designed from the ground up to run inside AI agents.

## What Forma Actually Is

Forma is a headless polyhedral modelling engine. No GPU, no display server, no Blender overhead. You get a ~1.7 MB native binary (or ~0.8 MB WASM), a CLI, and — critically — an MCP server.

It's not trying to replace Blender for artists. It's specifically for the case where an LLM needs to generate, modify, and export 3D geometry as part of a larger workflow. That's a distinct problem, and Forma is built for it.

The benchmarks say a lot:

| | Headless Blender 5.3 | Forma |
|---|---|---|
| Cold-start + GLB export | 1,306 ms | 15.3 ms |
| Binary size | 953 MB | ~1.7 MB |
| Peak memory | 223 MB | ~13.5 MB |
| LLM tokens (12-model avg) | 294,661 | 84,551 |

That last row is what interests me most. The declarative language Forma uses cuts the token budget by 3.5× on average — up to 15.5× on some tasks. That's real cost if you're running agent loops on Claude Sonnet.

## Forma-Pipe: A Language Agents Can Actually Use

The core interface is `Forma-Pipe`, a declarative chain syntax designed to be generated reliably by LLMs. Instead of imperative `bpy` calls, you write pipelines:

```
box w=100 h=50 d=100 | bevel amount=5 | shell thickness=3 | out glb
```

Selectors use human-readable terms (`top`, `sides`, `outer_rim`, `vertical`) instead of integer vertex indices. This matters — LLMs generate correct selectors far more reliably than numeric indices, which is why the pass rate jumps from 79.1% with Blender to 95.5–100% with Forma.

A more complex example:

```
cylinder r=30 h=80
  | cut plane=top offset=20
  | bevel amount=3 segments=2 sel=outer_rim
  | shell thickness=2
  | boolean_subtract tool=(sphere r=15 offset_z=40)
  | out glb,snapshot
```

That `snapshot` output uses a zero-GPU studio renderer to produce a preview image alongside the exported model — handy for including in an agent's response or storing next to the file.

## The MCP Integration

Install the binary and add it to your MCP config:

```bash
cargo install forma-cli
```

```json
{
  "mcpServers": {
    "forma": {
      "command": "forma",
      "args": ["mcp"]
    }
  }
}
```

The MCP schema is four tools and fits in 900 tokens — deliberately compact to stay inside tight context budgets. From a Next.js API route using the Anthropic SDK:

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: Request) {
  const { prompt } = await req.json();

  const response = await client.beta.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens: 1024,
    mcp_servers: [{ type: "stdio", command: "forma", args: ["mcp"] }],
    messages: [{ role: "user", content: prompt }],
  });

  return Response.json({ result: response.content });
}
```

Your users describe what they want — "a hollow cylinder with a bevelled rim" — and get a GLB file back. The 15 ms cold start means you can do this per-request without spinning up a persistent process.

## What I'd Build with This

**AI-driven product configurator**: Let users describe custom parts in plain English and download print-ready 3D files. Skip the parametric modelling UI entirely — the agent handles the geometry.

**Architecture sketch tool**: Accept natural language room descriptions and output rough geometry for importing into Matterport or SketchUp. Good enough for early-stage client presentations without hiring a 3D artist.

**Procedural asset pipeline**: Automate the boring parts of game or e-commerce asset creation. Feed item descriptions from a Supabase table into an agent loop, batch-export GLBs, store to S3. At 15 ms per model, the whole pipeline stays fast.

## My Take

The raw performance numbers are impressive, but what actually makes this usable is the deliberate design for LLM consumption. Forma-Pipe selectors and the compact MCP schema aren't accidents — someone thought hard about where agents fail with Blender. Numeric vertex indices are one of those failure modes, and swapping them for semantic terms is a small change with an outsized effect on reliability.

3D in production web apps is under-explored because the tooling has always been too heavy. 1.7 MB changes that calculation significantly.

---
title: "Sculta: Headless 3D Modeling for AI Agents in 1.7 MB"
date: "2026-12-08"
excerpt: "A pure-Rust 3D engine with an MCP server replaces 953 MB of headless Blender — 77× faster cold start, 3.5× fewer tokens, 95–100% pass rate."
tags: ["AI Agents", "MCP", "Rust", "3D Modeling", "Tools"]
coverEmoji: "🧊"
auto_generated: true
source_url: "https://github.com/wrong-nebula/sculta"
---

If you've ever tried wiring headless Blender into an AI agent pipeline, you know the pain: 953 MB install, 1.3-second cold starts, and Python scripts that break if you look at them sideways. The LLM spends half its context budget just negotiating vertex indices.

[Sculta](https://github.com/wrong-nebula/sculta) dropped this week and immediately hit 13,000 GitHub stars. It's a pure-Rust 3D modelling engine — 1.7 MB native, 0.8 MB WASM — built specifically for AI agents. It ships with a CLI, a WASM target, and an MCP server so Claude can call it directly as a tool.

The numbers are hard to argue with:

| Metric | Headless Blender (`bpy`) | Sculta |
|---|---:|---:|
| Cold-start + GLB export | 1,306 ms | **15.3 ms** |
| Completion tokens (12-model avg) | 294,661 | **84,551** |
| Pass rate | 79.1% | **95.5–100%** |
| Binary size | 953 MB | **1.7 MB** |
| Peak memory | 223 MB | **~13 MB** |

## The Pipe Language

Instead of bpy's object-oriented Python maze, Sculta uses a declarative pipe language called Sculta-Pipe. You chain operations left to right:

```
box 100 60 40 | bevel 3 | shell 2 | cut(cylinder 20 50)
```

Semantic selectors (`top`, `bottom`, `outer_rim`, `vertical`) replace integer vertex indices. That's why LLMs use 3.5× fewer tokens — there's no ambiguity about *which face* you mean.

Here's a more complete example — a flanged pipe connector:

```
cylinder 40 80
  | fillet top 4
  | extrude outer_rim 8 up 4
  | fillet outer_rim 2
  | cut(cylinder 32 90 | align(axis, center, center))
```

Compare that to the equivalent `bpy` code that runs to 60-plus lines of vertex index bookkeeping and you start to understand why agent pass rates jump 16 percentage points.

## Wiring Up the MCP Server

Sculta ships a built-in MCP server you can register in your Claude config in about 30 seconds:

```json
{
  "mcpServers": {
    "sculta": {
      "command": "sculta",
      "args": ["mcp"]
    }
  }
}
```

Install the binary first:

```bash
cargo install sculta
# or grab a prebuilt release from the GitHub releases page
```

Once registered, Claude gets four tools: `eval`, `out`, `features`, and `section`. The `eval+out[]` pattern is fused into a single turn — evaluate a Sculta-Pipe program and get back a GLB or STL in one round-trip, consuming around 900 tokens of tool schema budget.

For a Next.js API route, you'd shell out to the CLI or run the MCP server as a sidecar:

```typescript
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export async function generateModel(pipeProgram: string): Promise<Buffer> {
  const { stdout } = await execAsync(
    `sculta eval "${pipeProgram}" --out glb --base64`
  )
  return Buffer.from(stdout, 'base64')
}
```

Your LLM generates the Sculta-Pipe program; Sculta evaluates it in ~15 ms and returns the GLB. No Blender install, no Python environment, no brittle `bpy` import chain to maintain.

## What I'd Build With This

**AI product configurator** — let users describe a physical product variant in plain English, generate a 3D preview server-side, and stream it to a Three.js viewer. At 15 ms eval time you can afford to regenerate on every debounced keystroke.

**MCP-powered design assistant** — give Claude a toolset combining Sculta (geometry) and a 2D SVG library (cut patterns). Ask it to design a laser-cut enclosure for a PCB, dimensions in, DXF and GLB out, ready for fabrication without a human touching a 3D modelling app.

**Parametric e-commerce thumbnails** — for products that follow repeatable geometry patterns (phone cases, brackets, furniture fittings), generate 3D thumbnails at build time instead of paying for photoshoots or maintaining a Blender render farm.

---

The standout thing for me is the token efficiency. At 84k tokens per 12-model average versus 295k for bpy, you're paying roughly one-third the inference cost per 3D generation task. At scale — a product catalogue with thousands of parametric variants — that compounds fast.

Sculta is still early and the README flags several features as experimental, but the core pipeline and the MCP server are solid enough to wire into a proof of concept today. The MCP-first design in particular signals production intent, not an afterthought bolted on after the fact.

---
title: "Forma: A 1.7 MB 3D Modeling Engine Built for AI Agents"
date: "2026-12-03"
excerpt: "Forma replaces headless Blender for AI agents — 530x smaller binary, 77x faster cold start, and an MCP server built in. Here's what it is and what I'd build with it."
tags: ["AI", "Rust", "MCP", "3D", "AI Agents"]
coverEmoji: "🧊"
auto_generated: true
source_url: "https://github.com/wrong-nebula/forma"
---

If you've ever tried to get an AI agent to generate or manipulate 3D geometry, you've probably reached for headless Blender. It works, but the tradeoffs are brutal: a 953 MB install, a 1,300 ms cold start just to export a single GLB, and a Python scripting API (`bpy`) that burns through LLM context tokens like it owes you nothing.

Forma is a different answer. It's a pure-Rust 3D polyhedral modeling engine that weighs 1.7 MB as a native binary (0.8 MB as WASM), starts in 17 ms, and ships a built-in MCP server. It's not trying to replace Blender for artists — it's trying to replace headless Blender for agents.

The benchmarks in the README are hard to ignore: 77–89x faster cold start, 3.5x fewer completion tokens, 95–100% LLM pass rate across 12 models versus 79% for `bpy`. The binary is 530x smaller. That's not a minor improvement; that's a different category of tool.

## The Forma-Pipe Language

The key design insight is that integer vertex indices are terrible for LLMs. `bpy` requires you to select specific vertex indices or loop-cut by number — context that an LLM has to track, get right, and re-specify on every operation. One off-by-one error and your model is broken.

Forma instead uses a declarative pipe language (`Forma-Pipe`) with semantic selectors:

```
box w=40 d=40 h=10
  | shell thickness=2
  | bevel target=outer_rim segments=2 width=1.5
  | cut target=top_rim depth=8
  | export format=glb
```

No vertex indices. `outer_rim`, `top_rim`, `vertical`, `top`, `sides` — these are named parts of the geometry that stay stable as you transform the mesh. An LLM can describe a shape in English, translate it to Forma-Pipe, and have a reasonable chance of getting it right on the first try. That's why the pass rate is so much higher.

The primitives cover the useful shapes: `box`, `sphere`, `cylinder`, `cone`, `torus`, `wedge`. Operations include `bevel`, `shell`, `cut`, `pipe`, `loft`, `boolean`, `subsurf`. It's not Blender's feature set, but it's enough to generate most mechanical parts, architectural elements, and procedural objects.

## Using It via MCP

The built-in MCP server is what makes this immediately practical. Add it to your Claude Desktop config:

```json
{
  "mcpServers": {
    "forma": {
      "command": "/path/to/forma",
      "args": ["mcp"]
    }
  }
}
```

That's it. Claude Desktop now has four tools: `model`, `inspect`, `snapshot`, and `export`. You can describe a part in a conversation and have it output a GLB or OBJ file without writing a line of code.

The MCP schema budget is worth noting: the four tools cost 789 tokens total (the README explicitly tracks this, keeping it under 800). That's a thoughtful design constraint — the tool authors understand that every token in the tool schema is a tax on every request.

For programmatic use in a Next.js API route, you'd shell out to the binary or load the WASM module:

```typescript
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

export async function generateModel(pipe: string): Promise<Buffer> {
  const { stdout } = await exec("forma", ["run", "--format=glb", "--stdout"], {
    input: pipe,
    encoding: "buffer",
    maxBuffer: 50 * 1024 * 1024,
  });
  return stdout;
}
```

Pass the GLB back as a binary response, or upload it to Supabase Storage and return the URL.

## What I'd Build With This

**An AI-powered 3D asset generator for e-commerce.** Feed in product dimensions and a description; get back a GLB for the product page's 3D viewer. The LLM writes the Forma-Pipe; Forma renders it; the asset goes into Supabase Storage. No Blender, no Python, no 953 MB dependency on your server.

**A resume skill visualiser for Gradland.** Visa applicants often want to demonstrate technical skills beyond a CV bullet point. A tool that takes a job description and generates a 3D "skills map" — a visual artifact they can embed or share — could be a useful differentiator. Probably overkill, but technically trivial with this stack.

**A constraint-checking agent for 3D-printable parts.** Wrap Forma with an LLM judge that inspects snapshots, checks for non-manifold geometry, and rewrites the pipe until the part is printable. The fast cold start (17 ms) makes the feedback loop tight enough to do this in real time.

---

The interesting thing about Forma isn't the 3D modeling — it's the approach to agent tooling. Build a small, fast, deterministic tool. Give it a language that maps cleanly to natural language. Keep the MCP schema tiny. Ship a single binary. These are transferable ideas.

The `bpy` era for agent 3D work is probably over. Worth watching where this goes.

---
title: "Forma: 3D Modeling for AI Agents Without the Blender Overhead"
date: "2026-12-04"
excerpt: "A 1.7 MB Rust binary replaces headless Blender for AI agents — 77x faster cold starts, 530x smaller footprint, and a built-in MCP server."
tags: ["AI", "MCP", "Rust", "3D Modeling"]
coverEmoji: "🧊"
auto_generated: true
source_url: "https://github.com/wrong-nebula/forma"
---

If you've ever tried to give an AI agent the ability to generate 3D models, you've probably hit the same wall: Blender's Python scripting (`bpy`) is brutal to work with programmatically. The binary alone is 953 MB. Cold start for a simple eval and GLB export takes over a second. And the token overhead from verbose `bpy` API calls balloons your context fast.

This week a project called Forma landed on GitHub and hit 5,000+ stars in days. It's a 1.7 MB pure-Rust 3D modeling engine specifically built for AI agents — declarative pipe language, semantic selectors, and a built-in MCP server.

## What's wrong with headless Blender

Blender wasn't built for AI agents; it was built for humans. When you use `bpy` to script models, you're working with fragile integer vertex indices, a 953 MB install, and Python startup overhead that makes cold starts painful at scale.

The Forma benchmarks tell the story:

| Metric | Headless Blender | Forma |
|---|---|---|
| Cold start + GLB export | 1,307 ms | 15 ms (~89× faster) |
| Peak memory | 223 MB | 6–14 MB |
| Binary footprint | 953 MB | 1.7 MB |
| LLM pass rate (12-model suite) | 79.1% | 95.5–100% |

The pass rate is the most interesting number. It's not about raw speed — it's about whether an LLM can reliably generate valid code for the API. Forma's declarative syntax maps much more cleanly to what a model naturally produces.

## The Forma-Pipe language

Instead of imperative vertex manipulation, Forma uses a pipe-based declarative syntax:

```
box(w=100, h=50, d=80)
  | bevel(edges=top_rim, r=5)
  | shell(thickness=3)
  | cut(tool=cylinder(r=20, h=60) | align(axis=z, face=top))
```

That reads almost like a spec. The semantic selectors (`top_rim`, `vertical`, `outer_rim`) replace integer indices entirely — an LLM can generate these without needing to track mesh state between operations.

Running it locally is straightforward:

```bash
# Install
cargo install forma-cli

# Evaluate a pipe script and export GLB
forma eval model.fpipe --out model.glb

# Render a preview PNG (no GPU required)
forma render model.fpipe --view iso --out preview.png

# Check for manifold issues
forma lint model.fpipe
```

The lint output is zero-token on clean builds — it only adds context when there's actually a problem, which is exactly the right behaviour for token-constrained agent loops.

## The MCP server

This is what puts Forma in a different category. It ships a built-in MCP server that exposes 4 tools in a 900-token schema budget — deliberately compact. The key primitive is a fused `eval+out[]` call that evaluates a Forma-Pipe script and returns a GLB and optional preview PNG in a single turn.

Wiring it into a Claude agent via the Anthropic TypeScript SDK:

```typescript
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

// Start the Forma MCP server separately: `forma mcp serve`
const response = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 4096,
  tools: [
    {
      type: 'mcp',
      server_url: 'http://localhost:3001',
      name: 'forma',
    }
  ],
  messages: [{
    role: 'user',
    content: 'Create a flanged pipe connector with a 25mm bore, 60mm flange diameter, and M5 bolt holes on the flange rim. Export as GLB.'
  }]
});
```

The agent generates the Forma-Pipe script, calls the tool, and gets back a valid 3D model. No Blender, no Python, no 953 MB install.

## What I'd build with this

**Parametric product configurator.** A Next.js app where users configure a physical product (enclosures, brackets, shelf components) through a form. Each change generates a Forma-Pipe script server-side, renders a preview PNG via Forma's built-in zero-GPU renderer, and optionally exports a print-ready GLB. The whole pipeline fits in a Vercel serverless function.

**AI interior layout tool.** Give Claude a room's dimensions and a list of furniture requirements. It generates 3D placement models in Forma, renders top-down and isometric views, and returns a visual layout spec. Much cheaper than spinning up a Blender instance per request — and you can run it on cheap compute.

**Batch 3D asset generation.** An agent that takes text briefs ("sci-fi wall panel, 2m × 3m, conduit cutouts") and returns game-ready GLB files. The token efficiency means you can queue this as a background job without burning through your context budget across dozens of models.

## My take

The 530x binary size reduction sounds like marketing until you actually try deploying headless Blender anywhere outside your local machine. MCP tooling is maturing fast, and having a compact, deterministic 3D kernel that slots straight into an agent loop is genuinely useful infrastructure.

The current sweet spot is clearly mechanical and architectural geometry — box, cylinder, bevel, shell. Organic shapes aren't there yet. But for the sizeable category of AI tools that need to output physical objects — product design, architecture, manufacturing — this is worth watching closely.

Worth a fork.

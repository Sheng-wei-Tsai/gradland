---
title: "Bob: What a Tool Designed for AI Agents Actually Looks Like"
date: "2026-12-22"
excerpt: "Bob is a 3D modelling engine that exploded on GitHub this week. What makes it interesting isn't the speed — it's that everything about it is designed for an LLM to use, not a human."
tags: ["AI", "Tools", "MCP", "TypeScript"]
coverEmoji: "📦"
auto_generated: true
source_url: "https://github.com/Bndrwe/bob"
---

A repo called [Bob](https://github.com/Bndrwe/bob) picked up nearly 3,000 stars in a week. The pitch: a 3D modelling, lighting and rendering engine for AI agents. One 1.11 MB binary, no dependencies, 194x faster than Blender on average.

The speed benchmark gets the clicks. But the more interesting thing is how the tool is designed. Bob doesn't just happen to work with AI — every decision in it was made with the assumption that the user is an LLM.

## The Core Insight: Agents Can't See, But They Can Read

When a human models something in Blender, they fix problems visually. They rotate the camera, notice the handle isn't quite touching the mug, and drag a vertex. An LLM can't do that.

Bob's answer: every build emits a compact, structured report the agent can parse without rendering anything.

```
warning: parts "mug" and "handle" almost touch (gap 0.0055); join them with add() or move one
- mug:    V=128 F=98  WT=ok NM=0 B=0 g=0 vol=0.167 bbox=[-0.40,-0.40,0.00]..[0.40,0.40,1.00]
- handle: V=300 F=290 WT=ok NM=0 B=0 g=0 vol=0.005 bbox=[ 0.41,-0.05,0.20]..[0.64,0.05,0.80]
```

`WT=ok` means watertight (closed solid — printable). `g=0` means no holes. `NM=0` means no non-manifold edges. The agent reads that, fixes the gap, runs again:

```
- mug: V=422 F=400 WT=ok NM=0 B=0 g=1 vol=0.172 bbox=[-0.40,-0.40,0.00]..[0.62,0.40,1.00]
```

One part, one hole through it (`g=1`, the handle loop). Done.

This is the loop: write script → build → read report → fix → repeat. The agent never needs to open a viewport.

## The Language Is Sized for a Context Window

The Bob scripting language fits on one screen. The full spec is about 1,000 tokens. That's deliberate — an agent needs to hold the whole language in context to write correct scripts, and Bob's designer kept the surface area small enough that it can.

Compare that to Blender's Python API, which is vast and poorly documented for machine consumption. An LLM writing Blender scripts is constantly hallucinating method signatures.

You describe geometry with simple operations:

```
box(2, 1, 0.5)                   -- 2×1×0.5 unit box
sphere(r=0.4) move(0, 0, 0.5)   -- sphere on top
add()                             -- boolean union
save("result.glb")
```

Errors give the line, column and suggested fix. `--preview` checks geometry without a full render. Batch runs build multiple variants in one call.

## MCP Makes It a First-Class Tool for Claude

Bob ships with an MCP server. Getting it into Claude Desktop or Claude Code is a one-liner from the installer — it prints the JSON block to add to your config.

This means you can wire it directly into an AI-powered Next.js app via the Anthropic SDK:

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const response = await client.messages.create({
  model: "claude-sonnet-5-6",
  max_tokens: 4096,
  tools: [
    // Bob's MCP tools: build_scene, preview, render, etc.
    // loaded from the MCP server config
  ],
  messages: [
    {
      role: "user",
      content:
        "Create a wall bracket for a 25mm pipe with two M4 screw holes. I need an STL for 3D printing.",
    },
  ],
});
```

Claude writes the Bob script, calls `build_scene`, reads the validation report, fixes issues, then calls `render`. Your app gets back a GLB or STL file. The whole agentic loop runs server-side — your users never touch Bob directly.

## What I'd Build With This

**AI product visualiser for e-commerce.** Customer describes a custom product (engraved jewellery, bespoke furniture, branded merch) in plain text. An agent generates the 3D model, renders it at multiple angles, and drops the images straight into the product page. The validation loop means you're not serving broken geometry.

**3D print file generator.** A simple form where someone describes a bracket, mount, or replacement part they need printed. The agent produces the STL, the user downloads it and sends it to their local printer or a service like Shapeways. The watertightness checks (`WT=ok`) mean the file actually prints.

**Architecture visualiser for property listings.** Agent takes a floor plan description or measurements, builds a simple 3D model of the space, renders it from several angles. Useful for new builds, renos, or staging — anything where you want a quick 3D impression without hiring a 3D artist.

## My Take

The interesting thing about Bob isn't the benchmarks. It's the philosophy: build the tool around how the agent actually works, not how a human would use the same tool.

The tiny binary and no-dependency design means it runs anywhere agents run — cloud functions, CI, Docker containers. The structured error output means the agent gets a feedback signal it can act on, not a wall of text. The compact spec means it can hold the full language in context.

We're going to see a lot more of this. As agents start using tools seriously, the tools that win won't be the ones ported from human UX — they'll be the ones designed from scratch for machine consumption.

Bob is a good early example of what that looks like in practice.

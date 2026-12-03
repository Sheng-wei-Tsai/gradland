---
title: "Introducing mid-conversation instructions in the Gemini API"
date: "2026-12-03"
company: "google"
source_url: "https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-mid-conversation-updates/"
excerpt: "Update system instructions and tools mid-conversation while preserving your prompt cache."
tags: ["Google AI","AI News"]
coverEmoji: "⚡"
auto_generated: true
ai_enriched: true
---

*Source: [Google AI](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-mid-conversation-updates/)*

## What was announced

Google added mid-conversation instruction updates to the Gemini API: developers can now modify system instructions or swap tools during an active conversation while the prompt cache remains intact. Previously, updating instructions would forfeit caching benefits. This operates within Gemini's existing prompt caching layer, letting you change behavior without recomputing cached context.

## Why it matters

Cache preservation on instruction updates removes the performance cliff for dynamic agent behavior. Previously, switching system instructions mid-stream meant losing sub-100ms cached lookups—now you keep them. For multi-turn applications (agents switching personas, constraint updates, tool changes), this eliminates the tradeoff between flexibility and latency. Developers building agent frameworks or role-adaptive systems should adopt this immediately to avoid unnecessary compute waste.

## Key takeaways

- Update system instructions or tools mid-conversation and cache persists—no restart penalty
- Removes the latency/cost tradeoff for dynamic behavior (agents, persona switching, constraint adjustments)
- Practical action: if your Gemini agent code rebuilds conversations to change instructions, refactor to use mid-conversation updates instead

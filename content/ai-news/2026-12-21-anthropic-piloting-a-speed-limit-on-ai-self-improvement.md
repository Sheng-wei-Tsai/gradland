---
title: "Piloting a speed limit on AI self-improvement"
date: "2026-12-21"
company: "anthropic"
source_url: "https://www.anthropic.com/news/piloting-a-speed-limit"
excerpt: "On November 30, we announced a small step toward a “speed limit” on using AI to build more advanced AI. As a pilot, we would adopt a 14-day waiting period, duri"
tags: ["Anthropic","AI News"]
coverEmoji: "⏱️"
auto_generated: true
ai_enriched: true
---

*Source: [Anthropic](https://www.anthropic.com/news/piloting-a-speed-limit)*

## What was announced

Anthropic completed a pilot implementing a 14-day waiting period for new frontier models: once a model is ready, it can be used for safety research immediately, but capabilities research is blocked for 14 days. This prevents recursive self-improvement (RSI)—where AI builds increasingly capable models faster than humans can verify safety. Anthropic is sharing lessons from this first completed cycle.

## Why it matters

For developers: model release timelines now include an explicit governance delay, so plan for slower cadence of frontier models reaching the API. This is Anthropic's differentiator vs. competitors (OpenAI, Google omit this governance layer)—it trades speed for verified safety at each generation. Concrete action: if you're locked to `claude-latest`, expect 14-day gaps between capability releases; if you need predictable models, switch to named versions like `claude-opus-5.6` and check release notes for safety completion dates.

## Key takeaways

- 14-day waiting period is now policy—frontier models don't reach capabilities research until safety verification completes; affects API model availability cadence
- Safety work and capabilities research overlap significantly (same teams, similar tasks), so the boundary is enforced by policy, not technical separation
- This is Anthropic choosing to slow its own competitive iteration to keep humans in the loop as RSI accelerates—a governance bet that safety beats speed

---
title: "Animating worlds"
date: "2026-12-23"
company: "openai"
source_url: "https://openai.com/index/animating-worlds"
excerpt: "A deeper preview of how artists can use AI to create and refine fully editable animations."
tags: ["OpenAI","AI News"]
coverEmoji: "🎬"
auto_generated: true
ai_enriched: true
---

*Source: [OpenAI](https://openai.com/index/animating-worlds)*

## What was announced

OpenAI is previewing GPT-Ada, a model that writes code to build and animate 3D worlds using professional tools, available to select organizations through the OpenAI Voyager program. Artists get independent control over characters, environments, lighting, and camera movements—each element is editable and revisable throughout production. The model reasons about physics (object motion, light interaction, scene dependencies) and generates both code and animations that artists can iterate on without regenerating everything from scratch.

## Why it matters

This demonstrates a shift toward AI as a creative *tool* (not a black-box generator): developers building content creation software can now integrate models that emit editable, composable outputs (code + scene graphs) instead of final pixels. It raises the bar for competitors—editable-by-default beats 'regenerate until satisfied.' For now it's gated to select orgs, but watch Voyager for general availability timelines; developers in 3D, VFX, and game tooling should start thinking about how to wire this into their APIs (versioning components, tracking provenance, linking edits back to prompts).

## Key takeaways

- GPT-Ada + Voyager (early access): model-as-service for 3D code generation, not a consumer app—expect API-first rollout
- Composable outputs matter: artists edit lighting *without* re-running character animation; this is architecture, not just UX—your tools need to track edit history
- Tool use at scale: the model uses professional 3D software (likely via API or CLI); shows Claude/GPT can do complex multi-step workflows in domain-specific tools

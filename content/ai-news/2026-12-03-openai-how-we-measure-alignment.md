---
title: "How we measure alignment"
date: "2026-12-03"
company: "openai"
source_url: "https://openai.com/index/how-we-measure-alignment"
excerpt: "We measure alignment through static evals, monitoring during training and deployment, and adversarial auditing. We explain what each approach can reveal and whe"
tags: ["OpenAI","AI News"]
coverEmoji: "⚖️"
auto_generated: true
ai_enriched: true
---

*Source: [OpenAI](https://openai.com/index/how-we-measure-alignment)*

## What was announced

OpenAI published their alignment measurement methodology, describing three complementary approaches: static evals (fixed test suites for known failure modes), production monitoring (observing real-world behavior), and adversarial AI auditing (using agents to elicit misalignment). They reference GPT-6.2 system cards with evals covering circumvention of restrictions and infrastructure attacks, acknowledging that exhaustive testing is impossible and measurements generalize imperfectly to unfamiliar situations.

## Why it matters

Developers relying on GPT models for high-stakes decisions now have visibility into OpenAI's safety validation framework—but also insight into its gaps. The admission that no single approach catches everything means builders must architect around model fallibility: static evals miss novel scenarios, production monitoring is reactive, and adversarial auditing is expensive. This should inform threat modeling: if your use case requires guaranteed compliance or safety (legal, medical, financial), you need defense-in-depth beyond OpenAI's measurements.

## Key takeaways

- OpenAI acknowledges alignment measurement is fundamentally incomplete—exhaustive testing is impossible, so they use constrained-setting proxies
- Three-layer approach: static evals for known risks, production monitoring for novel failures, adversarial AI testing for creative misuse—each catches what others miss
- Developers should not assume GPT models are fully aligned; build guardrails, rate-limit sensitive operations, and validate outputs in production
- Comparative edge: OpenAI is more transparent than competitors about measurement limitations, but transparency ≠ perfect safety

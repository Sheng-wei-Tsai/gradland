---
title: "Joint statement from OpenAI and Anthropic on recent advances in cryptography"
date: "2026-12-05"
company: "openai"
source_url: "https://openai.com/index/joint-statement-recent-advances-cryptography"
excerpt: "OpenAI and Anthropic report weaknesses in some cryptography used online and support faster adoption of NIST’s post-quantum standards, which are unaffected."
tags: ["OpenAI","AI News"]
coverEmoji: "🔐"
auto_generated: true
ai_enriched: true
---

*Source: [OpenAI](https://openai.com/index/joint-statement-recent-advances-cryptography)*

## What was announced

OpenAI and Anthropic disclosed that their researchers independently discovered weaknesses in cryptography mathematics underlying current internet security. The vulnerabilities aren't immediate threats and don't affect NIST's post-quantum standards. Both companies announced accelerated migration timelines: moving critical systems from "several years out" to completion by H1 2027, with some systems finishing earlier.

## Why it matters

Developers building on these platforms should expect infrastructure changes in early 2027 as both companies migrate backend systems. While the weaknesses aren't exploitable today, this signals serious commitment to post-quantum cryptography—meaning any app handling long-term sensitive data should audit whether crypto dependencies can survive a decade. Watch for API guidance from both companies on certificate/key rotation as migration happens.

## Key takeaways

- Post-quantum crypto migration timelines compressed from multi-year horizon to H1 2027; critical systems earlier
- Coordinate with OpenAI/Anthropic security advisories in Q1 2027—may require cert/token regeneration on their infrastructure
- If your app stores data with >10-year sensitivity windows, audit your cryptographic dependencies now—post-quantum standards already exist (NIST standardized them)

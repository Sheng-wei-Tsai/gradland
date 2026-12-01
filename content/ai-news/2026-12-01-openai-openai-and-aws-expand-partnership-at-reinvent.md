---
title: "OpenAI and AWS expand partnership at re:Invent"
date: "2026-12-01"
company: "openai"
source_url: "https://openai.com/index/openai-aws-reinvent-2026"
excerpt: "OpenAI and AWS are expanding their partnership to help enterprises strengthen cyber defenses and bring AI into production."
tags: ["OpenAI","AI News"]
coverEmoji: "🔐"
auto_generated: true
ai_enriched: true
---

*Source: [OpenAI](https://openai.com/index/openai-aws-reinvent-2026)*

## What was announced

OpenAI and AWS expanded their partnership to bring specialized security models to Amazon Bedrock. GPT-6 Cyber models are now available through Daybreak Red (testing) and Daybreak Blue (threat modeling), with GPT-6.2 Cyber coming soon offering better performance on security tasks and improved token efficiency. AWS is offering up to $25 million in OpenAI-funded credits ($50K per eligible customer, expiring March 31, 2027) for security work. New integration connects AWS Continuum (vulnerability context engine) with Codex to auto-generate fixes that developers can validate and test.

## Why it matters

Security teams get specialized AI models that understand their actual AWS infrastructure—Continuum feeds real network topology and IAM policies to validate which vulnerabilities are genuinely exploitable, eliminating noise. This compresses the cycle from "found a flaw" → "prioritized" → "fixed" → "tested" into one workflow instead of tool-jumping. The $50K credit per customer is aggressive subsidy for penetration testing and red teaming, making this accessible to teams that couldn't budget for it. For developers, this matters because fixes arrive with context—the model understands why a patch matters and tests show whether it works without breaking existing behavior.

## Key takeaways

- GPT-6 Cyber on Bedrock now; GPT-6.2 arriving with stronger security performance and better token efficiency
- $25M in credits ($50K per eligible customer, expires March 31, 2027) makes red teaming and penetration testing subsidized for AWS shops
- AWS Continuum integration validates exploitability using real network paths and permissions—cuts false positives and prioritizes actual risk
- Codex integration auto-proposes fixes with evidence; developers test before merging, seeing both why the fix matters and what tests confirm

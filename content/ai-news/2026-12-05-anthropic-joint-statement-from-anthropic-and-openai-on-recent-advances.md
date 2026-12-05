---
title: "Joint statement from Anthropic and OpenAI on recent advances in cryptography"
date: "2026-12-05"
company: "anthropic"
source_url: "https://www.anthropic.com/news/joint-statement-cryptography"
excerpt: "In recent months, while testing unreleased models, researchers at Anthropic and OpenAI separately found weaknesses in some of the cryptography that protects the"
tags: ["Anthropic","AI News"]
coverEmoji: "🔐"
auto_generated: true
ai_enriched: true
---

*Source: [Anthropic](https://www.anthropic.com/news/joint-statement-cryptography)*

## What was announced

Anthropic and OpenAI jointly disclosed that their researchers independently discovered weaknesses in cryptographic algorithms protecting internet infrastructure. These weaknesses exist in the underlying mathematics and have always been present—not new vulnerabilities. Neither finding affects NIST's post-quantum standards or poses immediate public risk. Both companies have reported findings to the US government and are accelerating migration of their systems from a previously planned multi-year timeline to completion in H1 2027, with critical systems finishing earlier.

## Why it matters

This accelerates post-quantum cryptography migration across the industry. Developers maintaining encrypted systems should expect pressure to migrate sooner than planned—if Anthropic and OpenAI are moving to H1 2027, cloud providers, enterprises, and infrastructure vendors will follow. You need to audit which systems use RSA or elliptic-curve cryptography and start testing NIST-approved post-quantum replacements (Kyber for key encapsulation, Dilithium for signatures) in staging environments now. Responsible disclosure also shows how major AI labs coordinate security findings: coordinating with government before public announcement.

## Key takeaways

- Post-quantum crypto migration deadline compressed from "several years" to H1 2027 for critical systems—substantially sooner than industry expected
- These are pre-existing mathematical weaknesses, not newly introduced exploits or immediate threats to deployed systems
- Action: audit your cryptographic libraries for RSA and ECC usage; begin NIST post-quantum algorithm testing in non-production now

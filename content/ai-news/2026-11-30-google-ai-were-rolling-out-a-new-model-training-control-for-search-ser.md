---
title: "We're rolling out a new model training control for Search Services History."
date: "2026-11-30"
company: "google"
source_url: "https://blog.google/products-and-platforms/products/search/search-services-history-controls/"
excerpt: "Manage your Google data with a new setting that lets you opt out of AI training while keeping your Search, Maps, and Shopping history. Update yours."
tags: ["Google AI","AI News"]
coverEmoji: "🔒"
auto_generated: true
ai_enriched: true
---

*Source: [Google AI](https://blog.google/products-and-platforms/products/search/search-services-history-controls/)*

## What was announced

Google added a new privacy control in Search Services History settings that allows users to disable AI training on their search data while retaining their search, Maps, and Shopping history. This is a granular opt-out specifically for generative AI model training, separate from general history retention.

## Why it matters

This is primarily a user privacy announcement, not a developer feature—but it signals an industry shift toward explicit AI training consent that will shape compliance expectations. For developers: (1) Expect similar controls to become table-stakes in products that process user data, especially internationally; (2) This likely affects the composition of training data Google's public APIs use going forward; (3) If you're building on Google's AI APIs or processing user data, audit your own consent/opt-out flows against this model.

## Key takeaways

- This is user-facing privacy control, not a new model or API—limited direct developer impact
- Signals Google responding to growing user demand for AI training opt-outs; expect regulatory pressure to follow
- Developers: implement similar granular consent controls in products handling user data for model training

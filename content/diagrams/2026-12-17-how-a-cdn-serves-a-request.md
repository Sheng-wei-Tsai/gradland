---
title: "How a CDN Serves a Request"
date: "2026-12-17"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      A["User requests<br/>asset"] --> B["CDN Edge<br/>location"]
      B --> C{"Cached<br/>locally?"}
      C -->|Yes| D["Return from<br/>edge cache"]
      C -->|No| E["Fetch from<br/>origin server"]
      E --> F["Store in<br/>cache"]
      F --> D
      D --> G["Delivered to<br/>user"]
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN (Content Delivery Network) intercepts user requests and serves cached copies of your content from servers geographically close to them, instead of routing every request back to your origin server. This reduces latency and bandwidth costs while enabling your origin to handle more users, since most requests never reach it.

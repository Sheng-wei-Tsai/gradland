---
title: "How a CDN Serves a Request"
date: "2026-12-22"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["User<br/>Request"] --> B["CDN<br/>Edge"]
      B --> C{In<br/>Cache?}
      C -->|Yes| D["Serve<br/>from Edge"]
      C -->|No| E["Origin<br/>Server"]
      E --> B
      B --> F["Return<br/>Asset"]
      
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN (Content Delivery Network) is a distributed network of servers positioned geographically around the world that cache and serve your content from locations closest to each user's request. This reduces latency dramatically, decreases load on your origin servers, and improves user experience globally while lowering infrastructure costs.

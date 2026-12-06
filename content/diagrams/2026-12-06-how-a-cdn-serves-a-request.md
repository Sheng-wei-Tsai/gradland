---
title: "How a CDN Serves a Request"
date: "2026-12-06"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      A["Client<br/>Request"] --> B["Edge<br/>Cache"]
      B --> C{"Cached?"}
      C -->|Yes| D["Serve<br/>Cached"]
      C -->|No| E["Fetch<br/>Origin"]
      E --> F["Store &<br/>Serve"]
      D --> F
      
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN caches content on geographically distributed edge servers and routes user requests to the nearest server for quick delivery. This reduces latency and bandwidth costs by avoiding constant round trips to your origin server, improving user experience and your bottom line.

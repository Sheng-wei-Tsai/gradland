---
title: "How a CDN Serves a Request"
date: "2026-11-29"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["User requests<br/>asset"] --> B["CDN Edge<br/>Server"]
      B --> C{"Cache<br/>hit?"}
      C -->|Yes| D["Serve from<br/>edge cache"]
      C -->|No| E["Fetch from<br/>origin server"]
      E --> F["Store cache<br/>& serve"]
      D --> G["Asset<br/>delivered"]
      F --> G
      
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN (Content Delivery Network) stores copies of your content on geographically distributed servers and routes user requests to the nearest server, reducing latency and bandwidth costs. This matters because it dramatically improves page load times globally, reduces your origin server load, and enhances user experience—especially for international visitors and slow connections.

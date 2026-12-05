---
title: "How a CDN Serves a Request"
date: "2026-12-05"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      A["User Request"] --> B["Edge Cache"]
      B -->|Hit| C["Serve from Edge"]
      B -->|Miss| D["Fetch Origin"]
      D --> E["Cache & Serve"]
      C --> F["Response"]
      E --> F
      
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN (Content Delivery Network) stores copies of your content on geographically distributed servers, then serves each user's request from the server closest to them. This dramatically reduces latency and bandwidth costs, ensuring fast delivery regardless of the user's location.

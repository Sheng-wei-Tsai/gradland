---
title: "How a CDN Serves a Request"
date: "2026-12-14"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      A[User Request] --> B[Edge Cache]
      B -->|Hit| C[Serve<br/>~10ms]
      B -->|Miss| D[Fetch Origin]
      D --> E[Cache & Serve]
      C --> F[User Gets Asset]
      E --> F
      
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN stores copies of your content on servers distributed globally, then routes user requests to the geographically closest server to minimize latency. This reduces load on your origin server and dramatically speeds up content delivery for users worldwide, improving user experience and reliability.

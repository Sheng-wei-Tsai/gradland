---
title: "How a CDN Serves a Request"
date: "2026-12-04"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["👤 Client"]
      B["🌍 Edge<br/>Cache"]
      C{"Has<br/>Asset?"}
      D["Return<br/>⚡ Instant"]
      E["Fetch from<br/>Origin"]
      F["Cache +<br/>Deliver"]
      G["Asset<br/>Received"]
      
      A -->|Request| B
      B --> C
      C -->|Yes| D
      C -->|No| E
      E --> F
      D --> G
      F --> G
      
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN stores copies of your content on servers worldwide and serves each user from the geographically closest server, eliminating the round-trip delay to your origin. This reduces latency, improves page load times, cuts bandwidth costs, and prevents your origin from being overwhelmed by requests.

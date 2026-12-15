---
title: "How a CDN Serves a Request"
date: "2026-12-15"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["Client requests"] --> B["CDN Edge Cache"]
      B --> C{Asset cached?}
      C -->|Yes| D["Serve from cache"]
      C -->|No| E["Fetch from origin"]
      D --> F["Asset delivered"]
      E --> F
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN stores copies of your content on servers distributed globally, then serves requests from the geographically closest server to the user instead of the origin. This reduces latency dramatically, cuts bandwidth costs at the origin, and improves reliability by spreading load—especially critical for static assets and global audiences.

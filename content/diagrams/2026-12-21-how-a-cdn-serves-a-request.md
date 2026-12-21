---
title: "How a CDN Serves a Request"
date: "2026-12-21"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["User requests<br/>asset"]
      B["CDN edge<br/>checks cache"]
      C["Serve from<br/>cache"]
      D["Fetch from<br/>origin"]
      E["User receives<br/>response"]
      
      A --> B
      B -->|Cache hit| C
      B -->|Cache miss| D
      C --> E
      D --> E
      
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN is a network of distributed servers that cache and serve content from locations geographically closer to users, routing requests to the nearest edge server instead of the origin. This reduces latency and bandwidth costs while improving reliability, since traffic bypasses the origin server and customers get faster load times regardless of geographic location.

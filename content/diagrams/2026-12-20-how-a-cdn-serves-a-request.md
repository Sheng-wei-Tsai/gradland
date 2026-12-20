---
title: "How a CDN Serves a Request"
date: "2026-12-20"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      User["User"]
      Edge["Edge Cache"]
      Check{Cached?}
      Origin["Origin"]
      
      User -->|Request| Edge
      Edge --> Check
      Check -->|Yes| User
      Check -->|No| Origin
      Origin -->|Fetch| Edge
      Edge -->|Return| User
      
      style Edge fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN distributes your content across geographically dispersed servers, routing user requests to the nearest edge server instead of your origin server. This dramatically reduces latency and bandwidth costs while improving reliability, since traffic no longer bottlenecks at a single location.

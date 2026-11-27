---
title: "How a CDN Serves a Request"
date: "2026-11-27"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      A["User Request"] --> B["Edge Cache"]
      B --> C{Hit?}
      C -->|Yes| D["Serve from Cache"]
      C -->|No| E["Origin Server"]
      E --> F["Return Asset"]
      D --> G["User Receives"]
      F --> G
      
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN (Content Delivery Network) stores copies of your content on geographically distributed servers, then routes user requests to the nearest server instead of your origin, reducing latency. This matters because faster content delivery improves user experience, reduces bandwidth costs, and enables global scalability without overwhelming your single origin server.

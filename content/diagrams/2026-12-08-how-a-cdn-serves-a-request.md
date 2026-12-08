---
title: "How a CDN Serves a Request"
date: "2026-12-08"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      User["User"]
      Edge["Edge<br/>Cache"]
      Hit{"Hit?"}
      Origin["Origin"]
      Done["Serve"]
      
      User --> Edge
      Edge --> Hit
      Hit -->|Yes| Done
      Hit -->|No| Origin
      Origin --> Done
      style Edge fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN stores copies of your content on servers distributed globally and routes user requests to the nearest server, reducing latency by serving data locally instead of from your origin. This dramatically improves page load times and user experience across geographies while cutting bandwidth costs and origin server load.

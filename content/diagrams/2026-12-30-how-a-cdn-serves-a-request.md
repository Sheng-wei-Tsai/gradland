---
title: "How a CDN Serves a Request"
date: "2026-12-30"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      A["User requests<br/>asset"]
      B["Reaches edge<br/>server"]
      C{Cached?}
      D["Serve from<br/>edge cache"]
      E["Fetch from<br/>origin"]
      F["Cache result"]
      G["Return to user"]
      
      A --> B
      B --> C
      C -->|Yes| D
      C -->|No| E
      E --> F
      F --> G
      D --> G
      
      style D fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN (Content Delivery Network) serves requests by routing users to geographically distributed edge servers that cache your content, so they retrieve it from a nearby location rather than your origin server. This matters because it dramatically reduces latency, improves user experience, and decreases load on your origin infrastructure.

---
title: "How a CDN Serves a Request"
date: "2026-12-07"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["Request asset"] --> B["Edge cache<br/>check"]
      B --> C{Cached?}
      C -->|Yes| D["Serve from edge"]
      style D fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
      C -->|No| E["Fetch from origin<br/>then cache"]
      D --> F["Asset served"]
      E --> F
---

A CDN (Content Delivery Network) serves requests by routing users to geographically close edge servers that cache copies of your content, returning data from whichever server has the fastest path to the user. This matters because it drastically reduces latency and bandwidth costs compared to serving everything from a single origin server, improving user experience globally.

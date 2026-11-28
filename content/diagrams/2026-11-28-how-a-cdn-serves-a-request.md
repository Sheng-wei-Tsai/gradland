---
title: "How a CDN Serves a Request"
date: "2026-11-28"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["User Request"]
      B["CDN Edge<br/>(Nearest Location)"]
      C{"Asset in<br/>Cache?"}
      D["Serve from Cache<br/>(~milliseconds)"]
      E["Fetch from<br/>Origin Server"]
      F["Cache Asset<br/>at Edge"]
      G["Response to User"]
      
      A --> B
      B --> C
      C -->|Yes| D
      C -->|No| E
      D --> G
      E --> F
      F --> G
      
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN stores cached copies of your content on geographically distributed servers, then serves requests from the edge server closest to the user instead of your origin server. This reduces latency, bandwidth costs, and origin server load while improving availability and user experience globally.

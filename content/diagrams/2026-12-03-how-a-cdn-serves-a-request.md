---
title: "How a CDN Serves a Request"
date: "2026-12-03"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["Client Request<br/>Asset"] --> B["Edge Cache<br/>Node"]
      B --> C{Asset in<br/>Cache?}
      C -->|Cache Hit| D["Return from<br/>Edge"]
      C -->|Cache Miss| E["Fetch from<br/>Origin"]
      E --> F["Cache Asset<br/>Return"]
      D --> G["Client Receives"]
      F --> G
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN stores copies of your content on servers distributed globally, then serves each user from the location nearest to them instead of always hitting your origin server. This reduces latency dramatically, cuts bandwidth costs, and spreads traffic load, making your app faster for users worldwide while protecting your infrastructure from traffic spikes.

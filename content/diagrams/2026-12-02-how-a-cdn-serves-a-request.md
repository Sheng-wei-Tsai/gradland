---
title: "How a CDN Serves a Request"
date: "2026-12-02"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      A["Client Request"] --> B["CDN Edge<br/>Location"]
      B --> C{Asset in<br/>Cache?}
      C -->|Yes| D["Serve from<br/>Edge Cache"]
      C -->|No| E["Fetch from<br/>Origin"]
      E --> F["Store in Cache"]
      F --> D
      D --> G["Response<br/>to Client"]
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN stores copies of your content on servers around the world, then routes each user's request to the geographically nearest server instead of your origin. This reduces latency and bandwidth costs while improving reliability, since users get content faster and your origin server handles fewer requests.

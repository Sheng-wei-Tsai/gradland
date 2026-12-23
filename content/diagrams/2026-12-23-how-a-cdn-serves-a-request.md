---
title: "How a CDN Serves a Request"
date: "2026-12-23"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      User["👤 User Request<br/>for Static Asset"]
      Edge["🌍 CDN Edge<br/>Cache"]
      Hit{Cache Hit?}
      Serve["✓ Serve from Edge<br/>~1-10ms"]
      Origin["🏠 Origin Server"]
      Fetch["📡 Fetch Asset"]
      Cache["💾 Cache Asset<br/>at Edge"]
      Return["📦 Return to User"]
      
      User -->|nearest<br/>location| Edge
      Edge --> Hit
      Hit -->|yes| Serve
      Hit -->|no| Origin
      Origin --> Fetch
      Fetch --> Cache
      Cache --> Return
      Serve --> Return
      
      style Edge fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

When a user requests content, the CDN directs them to the nearest edge server, which serves cached content or fetches it from origin if needed. This reduces latency and bandwidth costs by distributing content geographically, dramatically improving performance and reliability for global users.

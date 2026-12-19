---
title: "How a CDN Serves a Request"
date: "2026-12-18"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart LR
      User["User Request<br/>Static Asset"]
      Edge["CDN Edge"]
      Cache{In Cache?}
      Origin["Origin Server"]
      Send["Send Response"]
      
      User -->|1. Request| Edge
      Edge --> Cache
      Cache -->|2a. Yes| Send
      Cache -->|2b. No| Origin
      Origin -->|3. Fetch| Send
      Send -->|4. Response| User
      
      style Edge fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

A CDN stores content copies on geographically distributed servers, routing user requests to the nearest location instead of your origin server. This reduces latency and costs while improving availability, since users download from nearby servers instead of traveling across the globe.

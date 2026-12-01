---
title: "How a CDN Serves a Request"
date: "2026-12-01"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  flowchart TD
      User["User requests<br/>static asset"]
      Edge["CDN edge<br/>cache"]
      Check{"Cache<br/>hit?"}
      Hit["Serve from<br/>cache"]
      Miss["Fetch from<br/>origin"]
      Store["Store in<br/>edge cache"]
      Return["Return to<br/>user"]
      
      User --> Edge
      Edge --> Check
      Check -->|Yes| Hit
      Check -->|No| Miss
      Miss --> Store
      Store --> Return
      Hit --> Return
      
      style Edge fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

A CDN is a distributed network of servers that caches and delivers content from locations geographically close to users, reducing the distance data travels. This matters because it cuts latency, decreases bandwidth costs, protects your origin server from overload, and ensures consistent performance for users worldwide.

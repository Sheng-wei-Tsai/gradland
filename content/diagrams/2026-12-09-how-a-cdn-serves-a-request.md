---
title: "How a CDN Serves a Request"
date: "2026-12-09"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  sequenceDiagram
      actor User
      participant Edge as CDN Edge<br/>(Nearby)
      participant Origin as Origin Server
      
      User->>Edge: Request asset
      alt Cache Hit
          Edge->>User: Asset ⚡<br/>(milliseconds)
      else Cache Miss
          Edge->>Origin: Fetch asset
          Origin->>Edge: Asset
          Edge->>User: Asset<br/>(+ cache)
      end
---

A CDN (Content Delivery Network) stores copies of your content on geographically distributed servers; when a user requests a file, the CDN routes them to the nearest server instead of your origin. This reduces latency, cuts origin load, and improves reliability by serving content from locations close to users, which is critical for performance and cost at scale.

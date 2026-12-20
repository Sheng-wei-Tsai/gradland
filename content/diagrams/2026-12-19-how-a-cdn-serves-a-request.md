---
title: "How a CDN Serves a Request"
date: "2026-12-19"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  sequenceDiagram
      participant Client
      participant Edge as Edge Cache
      participant Origin
      
      Client->>Edge: Request asset
      alt Cache Hit
          Edge-->>Client: Serve from cache
      else Cache Miss
          Edge->>Origin: Fetch asset
          Origin-->>Edge: Return asset
          Edge-->>Client: Serve & cache
      end
---

A CDN is a network of geographically distributed servers that cache and deliver your content from locations closest to the user's browser. This reduces latency and load on your origin server, dramatically improving page load speed and user experience while also protecting against traffic spikes.

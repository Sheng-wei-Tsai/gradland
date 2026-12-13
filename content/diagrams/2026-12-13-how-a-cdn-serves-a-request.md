---
title: "How a CDN Serves a Request"
date: "2026-12-13"
topic: "Networking"
difficulty: "beginner"
mermaid: |
  sequenceDiagram
      participant User
      participant Edge as Edge Cache
      participant Origin
      
      User->>Edge: Request asset
      alt Cache Hit
          Edge->>User: Serve cached
      else Cache Miss
          Edge->>Origin: Fetch asset
          Origin->>Edge: Send asset
          Note over Edge: Store cache
          Edge->>User: Serve asset
      end
---

A CDN distributes your content across geographically dispersed servers, routing user requests to the nearest edge location instead of your origin server. This reduces latency, decreases origin server load, and improves availability by serving users faster content from servers physically closer to them.

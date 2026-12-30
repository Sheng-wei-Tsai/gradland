---
title: "CAP Theorem"
date: "2026-12-21"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["Pick 2 of 3"]
      
      CAP --> CA["CA<br/>Single system"]
      CAP --> CP["CP<br/>Eventual<br/>consistency"]
      CAP --> AP["AP<br/>High<br/>availability"]
      
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency (all nodes see the same data), Availability (always responsive), or Partition tolerance (surviving network failures). This matters because it forces you to choose which tradeoff fits your application's needs.

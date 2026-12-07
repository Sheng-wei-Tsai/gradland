---
title: "CAP Theorem"
date: "2026-12-07"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["Pick 2 of 3"]
      
      C["Consistency"]
      A["Availability"]
      P["Partition<br/>Tolerance"]
      
      CA["CA: No splits"]
      CP["CP: Consistency"]
      AP["AP: Availability"]
      
      CAP --> C
      CAP --> A
      CAP --> P
      
      C --- CA
      A --- CA
      
      C --- CP
      P --- CP
      
      A --- AP
      P --- AP
      
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: consistency (all nodes have the same data), availability (staying responsive), or partition tolerance (surviving network failures). It matters because it forces you to choose which property to sacrifice, making deliberate tradeoffs based on your application's needs.

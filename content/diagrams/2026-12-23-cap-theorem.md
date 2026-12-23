---
title: "CAP Theorem"
date: "2026-12-23"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP Theorem<br/>Pick Any 2"]
      
      C["Consistency"]
      A["Availability"]
      P["Partition<br/>Tolerance"]
      
      CA["CA<br/>Atomic"]
      AP["AP<br/>Eventually"]
      CP["CP<br/>Consensus"]
      
      CAP --> C
      CAP --> A
      CAP --> P
      
      C --> CA
      A --> CA
      
      A --> AP
      P --> AP
      
      C --> CP
      P --> CP
      
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency (all nodes see the same data), Availability (always up), or Partition tolerance (survives network splits). It matters because you must consciously choose your trade-offs rather than hoping for all three, shaping your architecture decisions.

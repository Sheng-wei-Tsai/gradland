---
title: "CAP Theorem"
date: "2026-12-03"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP Theorem"]
      C["Consistency"]
      A["Availability"]
      P["Partition Tolerance"]
      CA["CA: Monolithic"]
      CP["CP: PostgreSQL"]
      AP["AP: Cassandra"]
      
      CAP --> C
      CAP --> A
      CAP --> P
      C --> CA
      A --> CA
      C --> CP
      P --> CP
      A --> AP
      P --> AP
      
      style CAP fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

The CAP Theorem states that any distributed system can guarantee only two of three properties: Consistency (all copies of data match), Availability (the system stays responsive), or Partition tolerance (it survives network splits). It matters because you must intentionally choose which property to sacrifice rather than pretending you can have all three.

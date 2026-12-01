---
title: "CAP Theorem"
date: "2026-12-01"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      THEOREM["CAP Theorem<br/>Pick 2 of 3"]
      
      C["Consistency"]
      A["Availability"]
      P["Partition<br/>Tolerance"]
      
      CA["CA:<br/>SQL DBs"]
      CP["CP:<br/>Redis"]
      AP["AP:<br/>Cassandra"]
      
      THEOREM --> C
      THEOREM --> A
      THEOREM --> P
      
      C --> CA
      C --> CP
      A --> CA
      A --> AP
      P --> CP
      P --> AP
      
      style THEOREM fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

The CAP Theorem says a distributed system can only guarantee two of three properties simultaneously: Consistency (all data identical across nodes), Availability (system always responds), or Partition Tolerance (survives network splits). Understanding this matters because it forces you to consciously choose what to sacrifice—no system can perfectly deliver all three.

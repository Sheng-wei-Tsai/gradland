---
title: "CAP Theorem"
date: "2026-11-28"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      THEOREM["CAP Theorem<br/>Pick Two"]
      
      C["Consistency"]
      A["Availability"]  
      P["Partition<br/>Tolerance"]
      
      CP["CP: PostgreSQL"]
      AP["AP: DynamoDB"]
      CA["CA: MongoDB"]
      
      THEOREM --> C
      THEOREM --> A
      THEOREM --> P
      
      C --> CP
      P --> CP
      
      A --> AP
      P --> AP
      
      C --> CA
      A --> CA
      
      style THEOREM fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: Consistency (all nodes see the same data), Availability (the system is always up), and Partition tolerance (it works when networks fail). Understanding CAP helps you make informed tradeoffs when designing a system—you must choose which guarantee to sacrifice based on your application's needs.

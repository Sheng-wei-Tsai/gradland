---
title: "CAP Theorem"
date: "2026-12-02"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      TITLE["CAP Theorem<br/>Pick 2 of 3"]
      
      C["Consistency"]
      A["Availability"]
      P["Partition Tolerance"]
      
      CA["CA: PostgreSQL"]
      CP["CP: MongoDB"]
      AP["AP: Cassandra"]
      
      TITLE --> C
      TITLE --> A
      TITLE --> P
      
      C & A --> CA
      C & P --> CP
      A & P --> AP
      
      style TITLE fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

The CAP Theorem states that a distributed system can guarantee at most two of three properties: Consistency (all nodes see the same data), Availability (stays operational), and Partition Tolerance (handles network failures). Understanding this tradeoff matters because every distributed system design—database choice, replication strategy, failover behavior—ultimately comes down to which two properties you prioritize.

---
title: "CAP Theorem"
date: "2026-12-05"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["<b>CAP Theorem</b><br/>Pick 2 of 3"]
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
      
      C["Consistency"]
      A["Availability"] 
      P["Partition Tolerance"]
      
      CP["<b>CP</b><br/>MongoDB, HBase<br/>Sacrifice Availability"]
      AP["<b>AP</b><br/>Cassandra, DynamoDB<br/>Sacrifice Consistency"]
      CA["<b>CA</b><br/>Traditional SQL<br/>Sacrifice Partition"]
      
      CAP --> C
      CAP --> A
      CAP --> P
      
      C --> CP
      P --> CP
      A --> AP
      P --> AP
      C --> CA
      A --> CA
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: Consistency (all nodes see the same data), Availability (system responds to requests), or Partition tolerance (system survives network splits). Understanding this tradeoff matters because it helps you choose the right database and architecture for your application's requirements.

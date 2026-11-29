---
title: "CAP Theorem"
date: "2026-11-29"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["<b>CAP Theorem</b><br/>Pick 2 of 3"]
      
      C["<b>Consistency</b><br/>All nodes see<br/>same data"]
      A["<b>Availability</b><br/>System always<br/>responds"]
      P["<b>Partition<br/>Tolerance</b><br/>Survives network<br/>splits"]
      
      CP["<b>CP</b><br/>Consistent + Partition<br/>Sacrifice Availability<br/><br/>HBase, MongoDB,<br/>Redis"]
      AP["<b>AP</b><br/>Available + Partition<br/>Sacrifice Consistency<br/><br/>Cassandra, DynamoDB,<br/>Riak"]
      CA["<b>CA</b><br/>Consistent + Available<br/>Sacrifice Partition Tol.<br/><br/>Traditional SQL<br/>rare in practice"]
      
      CAP --> C
      CAP --> A
      CAP --> P
      
      C --> CP
      P --> CP
      
      A --> AP
      P --> AP
      
      C --> CA
      A --> CA
      
      style CAP fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
      style CP fill:#1e7a52,color:#fff,stroke:#140a05,stroke-width:1px
      style AP fill:#1e7a52,color:#fff,stroke:#140a05,stroke-width:1px
      style CA fill:#c88a14,color:#fff,stroke:#140a05,stroke-width:1px
---

The CAP Theorem states that a distributed system can guarantee at most two of three properties: consistency (all nodes see the same data), availability (the system stays operational), and partition tolerance (survives network failures). This matters because it forces you to intentionally trade off one property when designing systems, ensuring you understand the tradeoffs of your architecture choices.

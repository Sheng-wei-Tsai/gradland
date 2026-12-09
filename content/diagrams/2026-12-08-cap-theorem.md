---
title: "CAP Theorem"
date: "2026-12-08"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      P["Partition Tolerance<br/>Inevitable"]
      
      P --> TRADE["Trade-off:<br/>C or A?"]
      
      TRADE -->|Pick C| CP["CP Systems<br/>HBase, Redis"]
      TRADE -->|Pick A| AP["AP Systems<br/>DynamoDB,<br/>Cassandra"]
      
      CA["CA Systems<br/>Theory only"]
      
      style TRADE fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency (all nodes see identical data), Availability (always responsive), or Partition tolerance (survives network splits). You need to understand it because every distributed system must sacrifice one property during failures, and knowing this shapes critical architectural decisions.

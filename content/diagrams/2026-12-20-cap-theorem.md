---
title: "CAP Theorem"
date: "2026-12-20"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Root["CAP Theorem:<br/>Pick 2 of 3"]
      
      Root -->|C + P| CP["Consistency +<br/>Partition Tolerance<br/>HBase, BigTable"]
      Root -->|A + P| AP["Availability +<br/>Partition Tolerance<br/>Cassandra, DynamoDB"]  
      Root -->|C + A| CA["Consistency +<br/>Availability<br/>Impractical"]
      
      style AP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: Consistency (all nodes see the same data), Availability (the system is always responsive), and Partition tolerance (the system survives network failures). Understanding this tradeoff is crucial because every architectural decision in a distributed system implicitly chooses which property to sacrifice when failures occur.

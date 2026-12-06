---
title: "CAP Theorem"
date: "2026-12-06"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Part["Network<br/>Partition"]
      
      Fork{"Must Choose"}
      
      CP["Consistency +<br/>Partition Tolerance<br/>PostgreSQL"]
      AP["Availability +<br/>Partition Tolerance<br/>DynamoDB"]
      
      Part --> Fork
      Fork -->|Pick Consistency| CP
      Fork -->|Pick Availability| AP
      
      style Part fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that a distributed system can guarantee only two of three properties: consistency (all nodes see the same data), availability (stays responsive), and partition tolerance (handles network failures). This matters because you must choose which two to prioritize—understanding these trade-offs guides your architecture decisions based on what your system needs most.

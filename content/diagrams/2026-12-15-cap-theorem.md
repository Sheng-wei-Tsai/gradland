---
title: "CAP Theorem"
date: "2026-12-15"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP Theorem<br/>Pick 2 of 3"]
      
      CP["Consistency<br/>+ Partition<br/>Example: MongoDB"]
      CA["Consistency<br/>+ Availability<br/>Example: MySQL"]
      AP["Availability<br/>+ Partition<br/>Example: Cassandra"]
      
      CAP --> CP
      CAP --> CA
      CAP --> AP
      
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency, Availability, and Partition tolerance. It matters because you must consciously choose which two tradeoffs suit your application—no system can have all three.

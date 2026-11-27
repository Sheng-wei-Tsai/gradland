---
title: "CAP Theorem"
date: "2026-11-27"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP Theorem<br/>Pick 2 of 3"]
      
      CP["CP: Consistency<br/>+ Partition Tolerance<br/><br/>Examples:<br/>HBase, Redis"]
      
      AP["AP: Availability<br/>+ Partition Tolerance<br/><br/>Examples:<br/>DynamoDB, Cassandra"]
      
      CA["CA: Consistency<br/>+ Availability<br/><br/>Examples:<br/>MySQL"]
      
      CAP --> CP
      CAP --> AP
      CAP --> CA
      
      style CAP fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency (all nodes see the same data), Availability (the system is always responsive), or Partition tolerance (the system survives network failures). Understanding CAP helps you make architectural trade-offs when building distributed systems, since you must choose which property to sacrifice when network partitions occur.

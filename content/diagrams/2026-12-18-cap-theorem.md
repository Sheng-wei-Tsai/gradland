---
title: "CAP Theorem"
date: "2026-12-18"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      real["Network Partitions<br/>Happen in Practice"]
      
      choice["Pick One:"]
      
      CP["Consistency<br/>sacrifices Availability"]
      AP["Availability<br/>sacrifices Consistency"]
      
      real --> choice
      choice --> CP
      choice --> AP
      
      CP --> CP_ex["HBase, MongoDB"]
      AP --> AP_ex["Cassandra, DynamoDB"]
      
      style choice fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency, Availability, and Partition tolerance. This matters because every distributed system must sacrifice one property, so understanding which tradeoff fits your use case is essential for sound architecture.

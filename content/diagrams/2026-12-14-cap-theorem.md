---
title: "CAP Theorem"
date: "2026-12-14"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      C["Consistency"]
      A["Availability"]
      P["Partition<br/>Tolerance"]
      
      C --> CA["CA:<br/>PostgreSQL"]
      A --> CA
      
      C --> CP["CP:<br/>Redis"]
      P --> CP
      
      A --> AP["AP:<br/>DynamoDB"]
      P --> AP
      
      style P fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency (all nodes see the same data), Availability (the system is always responsive), and Partition tolerance (the system survives network failures). Understanding this helps you make deliberate trade-off decisions when designing databases and services, knowing that no system can achieve all three simultaneously.

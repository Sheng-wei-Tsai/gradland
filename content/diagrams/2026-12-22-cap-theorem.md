---
title: "CAP Theorem"
date: "2026-12-22"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Choice["Pick 2 of 3"]
      
      Choice --> C["Consistency"]
      Choice --> A["Availability"]
      Choice --> P["Partition<br/>Tolerance"]
      
      C --> CP["CP<br/>MongoDB"]
      P --> CP
      
      A --> AP["AP<br/>DynamoDB"]
      P --> AP
      
      style Choice fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee at most two of three properties: Consistency (all nodes see the same data), Availability (always responsive), and Partition tolerance (continuing despite network splits). This matters because it helps you make informed tradeoffs—choosing whether to prioritize data correctness or availability when network failures inevitably occur.

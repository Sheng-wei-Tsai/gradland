---
title: "CAP Theorem"
date: "2026-12-13"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP Theorem<br/>Pick 2 of 3"]
      CP["CP: MongoDB<br/>Sacrifices: Availability"]
      AP["AP: DynamoDB<br/>Sacrifices: Consistency"]
      CA["CA: PostgreSQL<br/>Sacrifices: Partition T."]
      
      CAP --> CP
      CAP --> AP
      CAP --> CA
      
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:2px
---

The CAP Theorem states that distributed systems can only guarantee two of three properties: consistency (all nodes see the same data), availability (the system stays operational), and partition tolerance (the system survives network splits). This matters because it forces you to make explicit tradeoffs when designing distributed systems rather than hoping for all three.

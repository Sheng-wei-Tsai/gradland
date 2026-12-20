---
title: "CAP Theorem"
date: "2026-12-19"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Main["Choose 2 of 3"]
      
      Main --> CA["CA:<br/>Consistency +<br/>Availability"]
      Main --> CP["CP:<br/>Consistency +<br/>Partition"]
      Main --> AP["AP:<br/>Availability +<br/>Partition"]
      
      CA --> Loss1["Lose:<br/>Tolerance"]
      CP --> Loss2["Lose:<br/>Availability"]
      AP --> Loss3["Lose:<br/>Consistency"]
      
      style Main fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: Consistency (all nodes see the same data), Availability (the system is always responsive), and Partition tolerance (the system survives network failures). Understanding CAP helps you design systems by clarifying which trade-off to accept for your specific use case.

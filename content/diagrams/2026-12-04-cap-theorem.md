---
title: "CAP Theorem"
date: "2026-12-04"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP Theorem<br/>Pick 2 of 3"]
      P["Partition Tolerance<br/>is Required"]
      C["Choose<br/>Consistency?"]
      CP["CP<br/>Consistent<br/>but Unavailable"]
      AP["AP<br/>Available<br/>Eventually Consistent"]
      
      CAP --> P
      P --> C
      C -->|Yes| CP
      C -->|No| AP
      
      style CAP fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: Consistency (all nodes see the same data), Availability (the system is always responsive), and Partition tolerance (the system survives network failures). It matters because it forces you to choose which trade-off to accept when designing distributed systems, as you cannot have all three simultaneously.

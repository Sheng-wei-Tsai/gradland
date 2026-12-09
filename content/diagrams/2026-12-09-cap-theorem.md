---
title: "CAP Theorem"
date: "2026-12-09"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      CAP["CAP: Pick 2 of 3"]
      
      CAP --> C["Consistency<br/>All synced"]
      CAP --> A["Availability<br/>Always respond"]
      CAP --> P["Partition<br/>Tolerance<br/>Split-safe"]
      
      C -->|+ P| CP["CP<br/>MongoDB"]
      A -->|+ P| AP["AP<br/>Cassandra"]
      
      style CAP fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that a distributed system can guarantee at most two of three properties: Consistency (all nodes see identical data), Availability (system stays operational), and Partition tolerance (system survives network splits). It matters because every architecture forces you to trade off one property—there's no perfect solution, only deliberate choices aligned with your application's requirements.

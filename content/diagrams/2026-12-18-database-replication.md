---
title: "Database Replication"
date: "2026-12-18"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Client"]
      Primary["Primary DB"]
      Replica1["Replica 1"]
      Replica2["Replica 2"]
      
      Client -->|Write| Primary
      Primary -->|Async replicate| Replica1
      Primary -->|Async replicate| Replica2
      Client -->|Read| Replica1
      Client -->|Read| Replica2
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from a primary database to one or more secondary databases in real-time or near real-time. It matters because it enables high availability, fault tolerance, load distribution, and faster read performance across geographically distributed systems.

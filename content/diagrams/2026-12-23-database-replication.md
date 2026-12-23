---
title: "Database Replication"
date: "2026-12-23"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      A["Client"]
      B["Primary DB"]
      C["Replica 1"]
      D["Replica 2"]
      
      A -->|Write| B
      B -->|Async replicate| C
      B -->|Async replicate| D
      A -->|Read| C
      A -->|Read| D
      
      style B fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database server to one or more other servers in real-time or near-real-time. It enables high availability and fault tolerance by ensuring data persists across multiple locations, allowing your system to survive server failures and distribute read traffic.

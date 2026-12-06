---
title: "Database Replication"
date: "2026-12-06"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Clients"]
      Primary["Primary DB"]
      Replicas["Read Replicas"]
      
      Client -->|Write| Primary
      Primary -->|Async replicate| Replicas
      Client -->|Read| Replicas
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is copying data from one database to another (or multiple others) in real-time or near-real-time, keeping them synchronized. It enables high availability through automatic failover, improves read performance by distributing queries across replicas, and provides disaster recovery when the primary fails.

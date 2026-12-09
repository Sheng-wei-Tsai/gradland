---
title: "Database Replication"
date: "2026-12-09"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Client[Client]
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

Database replication copies data across multiple database instances, synchronizing changes in real-time or near-real-time. This enables high availability by providing failover redundancy, improves read performance by distributing queries across replicas, and protects against data loss.

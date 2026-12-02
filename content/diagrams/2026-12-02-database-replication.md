---
title: "Database Replication"
date: "2026-12-02"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      A["Client / App"]
      B["Primary DB"]
      C["Replica 1"]
      D["Replica 2"]
      A -->|Write| B
      B -->|Async Replicate| C
      B -->|Async Replicate| D
      A -->|Read| C
      A -->|Read| D
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication is the process of copying data from one database to one or more other databases, keeping them synchronized in real-time or near-real-time. It matters because it enables high availability by providing failover redundancy, improves read scalability by distributing queries across replicas, and protects against data loss through geographic distribution.

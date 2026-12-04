---
title: "Database Replication"
date: "2026-12-04"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Client"]
      Primary["Primary<br/>Database"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      Client -->|Write| Primary
      Primary -->|Async Replicate| R1
      Primary -->|Async Replicate| R2
      Client -->|Read| R1
      Client -->|Read| R2
      
      style Primary fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication is the process of copying data from a primary database to one or more secondary databases in real time or near real-time, keeping them synchronized. It matters because it enables high availability by providing failover redundancy, improves read performance by distributing queries across replicas, and helps with disaster recovery if the primary fails.

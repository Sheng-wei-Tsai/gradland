---
title: "Database Replication"
date: "2026-11-27"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      WC["Write Clients"]
      PDB["Primary DB"]
      ASYNC["Async Replication<br/>Queue"]
      R1["Replica 1"]
      R2["Replica 2"]
      RC["Read Clients"]
      
      WC -->|INSERT/UPDATE| PDB
      PDB -->|Copy logs| ASYNC
      ASYNC -->|Apply changes| R1
      ASYNC -->|Apply changes| R2
      R1 --> RC
      R2 --> RC
      
      style PDB fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication copies and synchronizes data from a primary database to replicas in real-time or near-real-time. It matters because replication enables high availability, read scaling, and failover protection—if the primary fails, a replica can take over and distribute reads.

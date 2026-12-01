---
title: "Database Replication"
date: "2026-12-01"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      WC["Write Client"]
      P["Primary DB"]
      R1["Replica 1"]
      R2["Replica 2"]
      RC["Read Clients"]
      
      WC -->|Write| P
      P -->|Async| R1
      P -->|Async| R2
      R1 -->|Read| RC
      R2 -->|Read| RC
      
      style P fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication is the process of copying data from one database instance to one or more other instances, keeping them synchronized in real-time or near-real-time. It matters because it increases availability and fault tolerance—if one database fails, others take over—and it allows reads to be distributed across replicas, improving performance.

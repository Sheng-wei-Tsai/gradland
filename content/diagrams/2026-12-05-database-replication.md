---
title: "Database Replication"
date: "2026-12-05"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      App["App/Clients"]
      Primary["Primary DB"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      App -->|Write| Primary
      Primary -->|Async Replicate| R1
      Primary -->|Async Replicate| R2
      App -->|Read| R1
      App -->|Read| R2
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database to others in real-time or near real-time to keep them synchronized. It matters because it enables high availability by providing failover capabilities, improves read performance through load distribution, and protects against data loss through redundancy.

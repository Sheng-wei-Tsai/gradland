---
title: "Database Replication"
date: "2026-12-15"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Client"]
      Primary["Primary"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      Client -->|sync| Primary
      Primary -->|async| R1
      Primary -->|async| R2
      R1 -->|read| Client
      R2 -->|read| Client
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database to one or more replica databases, keeping them synchronized. It matters because replicas enable high availability through failover, improved read performance through load distribution, and disaster recovery by maintaining backups across geographic locations.

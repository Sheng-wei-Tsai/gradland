---
title: "Database Replication"
date: "2026-12-30"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      App["Application"]
      Primary["Primary DB"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      App -->|Write| Primary
      Primary -->|Async| R1
      Primary -->|Async| R2
      R1 -->|Read| App
      R2 -->|Read| App
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database to one or more other databases, keeping them synchronized. It matters because it enables high availability by providing failover redundancy, improves read performance through load distribution, and reduces latency for geographically distributed users.

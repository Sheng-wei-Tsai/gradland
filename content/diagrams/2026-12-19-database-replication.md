---
title: "Database Replication"
date: "2026-12-19"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Client"]
      Primary["Primary DB"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      Client -->|Write| Primary
      Primary -->|Async replicate| R1
      Primary -->|Async replicate| R2
      Client -->|Read| R1
      Client -->|Read| R2
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication copies data across multiple database instances in real-time, ensuring multiple systems have synchronized copies of the same information. It matters because it enables high availability by protecting against single points of failure, improves read performance through distributed queries, and provides disaster recovery through geographically distributed backups.

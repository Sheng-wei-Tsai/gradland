---
title: "Database Replication"
date: "2026-12-14"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Client["Client"]
      Primary["Primary"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      Client -->|Write| Primary
      Primary -->|Async Replicate| R1
      Primary -->|Async Replicate| R2
      R1 -->|Read| Client
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database to one or more other databases in real-time or near-real-time, keeping them synchronized. It matters because it provides redundancy for high availability, enables load distribution across read replicas for better performance, and ensures data persistence even if one database fails.

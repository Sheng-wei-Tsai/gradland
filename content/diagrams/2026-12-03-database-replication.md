---
title: "Database Replication"
date: "2026-12-03"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Client["Client"]
      Primary["Primary DB<br/>Writes"]
      R1["Replica 1<br/>Read-Only"]
      R2["Replica 2<br/>Read-Only"]
      
      Client -->|Write| Primary
      Client -->|Read| R1
      Client -->|Read| R2
      
      Primary -->|Async<br/>Replication| R1
      Primary -->|Async<br/>Replication| R2
      
      style Primary fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication is the process of copying and maintaining copies of a database across multiple servers or locations simultaneously. It matters because it enables high availability, fault tolerance, and geographic redundancy so that if one database fails, others can take over and serve requests without data loss.

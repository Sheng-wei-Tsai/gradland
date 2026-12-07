---
title: "Database Replication"
date: "2026-12-07"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Clients["Clients"]
      Primary["Primary Database"]
      R1["Replica 1"]
      R2["Replica 2"]
      R3["Replica 3"]
      
      Clients -->|Write| Primary
      Primary -->|Async| R1
      Primary -->|Async| R2
      Primary -->|Async| R3
      R1 -->|Read| Clients
      R2 -->|Read| Clients
      R3 -->|Read| Clients
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database to one or more other databases in real time, keeping them synchronized. It matters because it enables high availability, fault tolerance, load balancing, and data durability—if one database fails, others can take over without losing data.

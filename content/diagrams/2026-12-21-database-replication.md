---
title: "Database Replication"
date: "2026-12-21"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Client"]
      Primary["Primary"]
      Replica1["Replica 1"]
      Replica2["Replica 2"]
      
      Client -->|Write| Primary
      Primary -->|Async<br/>Replicate| Replica1
      Primary -->|Async<br/>Replicate| Replica2
      Client -->|Read| Replica1
      Client -->|Read| Replica2
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is copying data from one database instance to others, keeping them synchronized. This matters because it enables high availability, fault tolerance, and read scaling—if one database fails, others take over, and read traffic can be distributed without overloading a single server.

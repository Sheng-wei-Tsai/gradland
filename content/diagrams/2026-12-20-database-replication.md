---
title: "Database Replication"
date: "2026-12-20"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      Client["Clients"]
      Primary["Primary DB"]
      Replicas["Replicas"]
  
      Client -->|writes| Primary
      Primary -->|async| Replicas
      Client -->|reads| Replicas
  
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from a primary database to one or more replica databases, typically in real-time or near-real-time. It matters because it enables high availability, fault tolerance, and read scaling—if the primary fails, replicas can take over, and reads can be distributed across them.

---
title: "Database Replication"
date: "2026-12-13"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Client["Clients"]
      Primary["Primary DB"]
      Replicas["Replica DBs"]
      
      Client -->|Write| Primary
      Primary -->|Async replicate| Replicas
      Client -->|Read| Replicas
      
      style Primary fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from a primary database to one or more secondary databases in real-time or near-real-time. It matters because it increases availability and fault tolerance—if the primary fails you can failover to a replica, and it enables read scaling by distributing queries across multiple nodes.

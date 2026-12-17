---
title: "Database Replication"
date: "2026-12-17"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      C["Clients"]
      P["Primary"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      C -->|Write| P
      P -->|Async| R1
      P -->|Async| R2
      R1 -->|Read| C
      R2 -->|Read| C
      
      style P fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from a primary database to one or more replica databases, keeping them synchronized in real time or near-real time. It matters because replication provides fault tolerance by ensuring data survives primary failures, enables read scaling by distributing queries across replicas, and reduces latency by placing data closer to users.

---
title: "Database Replication"
date: "2026-12-22"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      C["Client"]
      P["Primary"]
      R1["Replica 1"]
      R2["Replica 2"]
      
      C -->|Write| P
      P -->|Async replicate| R1
      P -->|Async replicate| R2
      C -->|Read| R1
      C -->|Read| R2
      
      style P fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

Database replication is the process of copying data from one database server to one or more other servers in real time, keeping multiple copies synchronized. This matters because it provides high availability, fault tolerance, and read scalability—if one database fails, another can take over, and read-heavy workloads can be distributed across replicas.

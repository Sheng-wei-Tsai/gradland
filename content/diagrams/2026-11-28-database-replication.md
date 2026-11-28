---
title: "Database Replication"
date: "2026-11-28"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      W["Write<br/>Requests"] --> P["Primary DB"]
      P -->|Async| R1["Replica 1"]
      P -->|Async| R2["Replica 2"]
      P -->|Async| R3["Replica N"]
      R["Read<br/>Requests"] --> R1
      R --> R2
      R --> R3
      style P fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication is the process of copying data from one database (primary) to one or more other databases (replicas) in real-time or near-real-time to keep them synchronized. It matters because replicas enable read scaling, high availability through failover, and geographic distribution of data to reduce latency for users worldwide.

---
title: "Database Replication"
date: "2026-11-29"
topic: "Databases"
difficulty: "intermediate"
mermaid: |
  flowchart LR
      A["👤 Writes"] -->|sync| B["Primary<br/>Read/Write"]
      B -->|async| C["Replication<br/>Stream"]
      C --> D["Replica 1"]
      C --> E["Replica 2"]
      F["👤 Reads"] -->|from| D
      F -->|from| E
      
      style B fill:#c0281c,color:#fff,stroke:#140a05,stroke-width:2px
---

Database replication is the process of copying data from a primary database to one or more replica databases, keeping them synchronized in real time or near real time. It matters because replicas enable read scaling, provide failover redundancy so your service stays online if the primary fails, and reduce latency by serving reads from geographically closer copies.

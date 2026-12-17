---
title: "CAP Theorem"
date: "2026-12-17"
topic: "Distributed Systems"
difficulty: "intermediate"
mermaid: |
  flowchart TD
      Start["Network Partition"]
      Start --> Q["Choose 2 of 3"]
      Q --> CA["Consistency<br/>Availability"]
      Q --> CP["Consistency<br/>Partition Tolerance"]
      Q --> AP["Availability<br/>Partition Tolerance"]
      CA --> CA2["Breaks when<br/>partitioned"]
      CP --> CP2["PostgreSQL<br/>MongoDB"]
      AP --> AP2["Cassandra<br/>DynamoDB"]
      
      style Q fill:#0f766e,color:#fff,stroke:#0d5c56,stroke-width:1px
---

The CAP Theorem states that distributed systems can guarantee only two of three properties: consistency (all nodes see the same data), availability (the system stays operational), and partition tolerance (the system survives network splits). Understanding which two to prioritize helps you design databases and services that match your application's actual needs rather than chasing an impossible ideal.

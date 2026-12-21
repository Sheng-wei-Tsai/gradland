---
title: "How OAuth 2.0 Works"
date: "2026-12-21"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant App as Client App
      participant Auth as Auth Server
      participant API as Resource Server
      
      User->>App: Login request
      App->>Auth: Redirect to auth
      Auth->>User: Authenticate
      User->>Auth: Grant access
      Auth->>App: Return code
      App->>Auth: Exchange code
      Auth->>App: Send token
      App->>API: Get resource
      API->>App: Send resource
      App->>User: Logged in
---

OAuth 2.0 is an authorization protocol that lets users grant third-party apps access to their resources on other services without sharing passwords. It matters because it enables secure delegation of access, powers seamless login experiences across platforms, and reduces the attack surface by keeping credentials centralized.

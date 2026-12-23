---
title: "How OAuth 2.0 Works"
date: "2026-12-23"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant User
      participant Client as Client App
      participant Auth as Auth Server
      participant Resource as Resource Server
      
      User->>Client: Click Login
      Client->>Auth: Redirect + client_id
      Auth->>User: Show login/consent
      User->>Auth: Grant permission
      Auth->>Client: Redirect + code
      Client->>Auth: code + client_secret
      Auth->>Client: access_token
      Client->>Resource: GET + token
      Resource->>Client: Protected resource
      Client->>User: Logged in ✓
---

OAuth 2.0 is a protocol that lets users grant applications access to their resources on another service without sharing their password, using delegated tokens instead. It matters because it enables secure third-party integrations, reduces password exposure across services, and is now the industry standard for authentication and authorization in distributed systems.

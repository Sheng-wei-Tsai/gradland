---
title: "How OAuth 2.0 Works"
date: "2026-12-22"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant App as Client
      participant Auth as Auth Server
      participant API as Resource
  
      User->>App: 1. Login click
      App->>Auth: 2. Redirect
      Auth->>User: Login form
      User->>Auth: Authenticate & consent
      Auth->>App: 3. Authorization code
      App->>Auth: 4. Exchange code
      Auth->>App: Access token
      App->>API: 5. Use token
      API->>App: User data
      App->>User: 6. Logged in
---

OAuth 2.0 is an authorization protocol that lets users grant third-party applications access to their resources on another service, like logging in with Google, without sharing their password. It matters because it enables secure delegated access, reduces password reuse risks, and is now the industry standard for authentication flows across web and mobile platforms.

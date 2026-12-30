---
title: "How OAuth 2.0 Works"
date: "2026-12-30"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant App as Client App
      participant Auth as Auth Server
      participant API as Resource API
      
      User->>App: 1. Login
      App->>Auth: 2. Redirect
      Auth->>User: 3. Consent Screen
      User->>Auth: 4. Grant Access
      Auth->>App: 5. Auth Code
      App->>Auth: 6. Exchange Code
      Auth->>App: 7. Access Token
      App->>API: 8. Get Resource
      API->>App: 9. User Data
      App->>User: Done
---

OAuth 2.0 is an authorization protocol that lets users grant third-party apps access to their resources without sharing passwords, using tokens that can be scoped and revoked. It matters because it enables secure delegation of access across services at scale, preventing credential theft and letting users control what data each app can access.

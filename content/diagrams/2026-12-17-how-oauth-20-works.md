---
title: "How OAuth 2.0 Works"
date: "2026-12-17"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client
      participant Auth as Authorization<br/>Server
      participant Resource
  
      User->>Client: Login request
      Client->>Auth: Redirect + app ID
      Auth->>User: Show consent
      User->>Auth: Grant consent
      Auth->>Client: Authorization code
      Client->>Auth: Code + secret
      Auth->>Client: Access token
      Client->>Resource: Fetch resource
      Resource->>Client: Protected data
---

OAuth 2.0 is a delegation protocol that lets users grant third-party apps access without sharing passwords—instead, they authenticate with the resource owner, which issues the app a token. This matters because it enables secure access control, reduces phishing risk, and powers integrations like "Sign in with Google."

---
title: "How OAuth 2.0 Works"
date: "2026-12-07"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client as Client App
      participant Auth as Auth Server
      participant Resource as Resource Server
  
      User->>Client: 1. Click Login
      Client->>Auth: 2. Redirect to authorize
      Auth->>User: 3. Login & Consent
      Auth->>Client: 4. Redirect with code
      Client->>Auth: 5. Exchange code for token
      Auth->>Client: 6. Access token
      Client->>Resource: 7. Request with token
      Resource->>Client: 8. Protected resource
      Client->>User: 9. User logged in
---

OAuth 2.0 is an authorization protocol that lets users grant third-party applications access to their resources without sharing passwords directly. It matters because it enables secure delegation of access, powers seamless "login with" integrations, and prevents apps from storing sensitive credentials while reducing breach surface area.

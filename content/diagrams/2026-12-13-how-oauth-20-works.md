---
title: "How OAuth 2.0 Works"
date: "2026-12-13"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant U as User
      participant C as Client
      participant A as Auth Server
      participant R as Resource Server
      
      U->>C: 1. Login
      C->>A: 2. Redirect with client_id
      A->>U: 3. Login & consent screen
      U->>A: 4. Grant permission
      A->>C: 5. Authorization code
      C->>A: 6. Code + client_secret
      A->>C: 7. Access token
      C->>R: 8. Use token
      R->>C: 9. User data
---

OAuth 2.0 is an authorization protocol that lets users grant third-party applications access to their resources without sharing their passwords directly. It matters because it enables secure delegation of access, reduces credential exposure, and is the industry standard for securing APIs and enabling single sign-on across web services.

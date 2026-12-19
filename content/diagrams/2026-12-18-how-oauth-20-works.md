---
title: "How OAuth 2.0 Works"
date: "2026-12-18"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client as Client App
      participant Auth as Auth Server
      participant Resource as Resource Server
      
      User->>Client: 1. Click "Login"
      Client->>Auth: 2. Redirect with client_id
      Auth->>User: 3. Show consent screen
      User->>Auth: 4. Grant permission
      Auth->>Client: 5. Redirect + auth code
      Client->>Auth: 6. Exchange code for token
      Auth->>Client: 7. Return access token
      Client->>Resource: 8. Request resource
      Resource->>Client: 9. Return protected data
      Client->>User: 10. User logged in
---

OAuth 2.0 is an authorization framework that enables users to grant third-party applications access to their resources on a resource server (like Google or GitHub) without sharing their passwords directly. It matters because it's the industry standard for secure, delegated access across web and mobile apps, reducing password exposure and enabling fine-grained permission scoping.

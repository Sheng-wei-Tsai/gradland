---
title: "How OAuth 2.0 Works"
date: "2026-12-01"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client App
      participant Auth Server
      participant Resource Server
  
      User->>Client App: Clicks Login
      Client App->>Auth Server: Redirects (client_id, redirect_uri)
      Auth Server->>User: Show login & consent
      User->>Auth Server: Grants permission
      Auth Server->>Client App: Redirects with auth code
      Client App->>Auth Server: Exchanges code + secret
      Auth Server->>Client App: Returns access token
      Client App->>Resource Server: Requests data (access token)
      Resource Server->>Client App: Returns protected resource
      Client App->>User: User logged in
---

OAuth 2.0 is a delegation protocol that lets users authorize apps to access their resources without sharing passwords—the authorization server issues tokens for access. It matters because it enables secure single sign-on, reduces credential exposure, and lets users revoke access independently.

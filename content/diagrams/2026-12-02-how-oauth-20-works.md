---
title: "How OAuth 2.0 Works"
date: "2026-12-02"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client App
      participant Auth Server
      participant Resource Server
      
      User->>Client App: 1. Click Login
      Client App->>Auth Server: 2. Redirect to login
      Auth Server->>User: 3. Show login form
      User->>Auth Server: 4. Authenticate & grant
      Auth Server->>Client App: 5. Redirect + auth code
      Client App->>Auth Server: 6. Exchange code + secret
      Auth Server->>Client App: 7. Return access token
      Client App->>Resource Server: 8. Request data + token
      Resource Server->>Client App: 9. Return protected data
      Client App->>User: 10. User logged in
---

OAuth 2.0 is a delegation protocol that lets a user grant an application permission to access their resources on another service without sharing their password. It matters because it's the industry standard for secure third-party integrations, reducing security risks and enabling seamless user experiences across interconnected platforms.

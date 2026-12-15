---
title: "How OAuth 2.0 Works"
date: "2026-12-15"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client App
      participant Auth Server
      participant Resource Server
      
      User->>Client App: 1. Click "Login"
      Client App->>Auth Server: 2. Redirect to login
      Auth Server->>User: 3. Show login form
      User->>Auth Server: 4. Enter credentials
      Auth Server->>User: 5. Grant permission?
      User->>Auth Server: 6. Approve
      Auth Server->>Client App: 7. Redirect with code
      Client App->>Auth Server: 8. Exchange code for token
      Auth Server->>Client App: 9. Return access token
      Client App->>Resource Server: 10. Request data + token
      Resource Server->>Client App: 11. Return protected data
      Client App->>User: 12. User logged in ✓
---

OAuth 2.0 is a protocol that lets users grant third-party applications permission to access their resources without sharing passwords directly. It matters because it enables secure delegated access across services, reduces password exposure risk, and gives developers a standard authentication approach.

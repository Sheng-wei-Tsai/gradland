---
title: "How OAuth 2.0 Works"
date: "2026-12-19"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client App
      participant Auth Server
      participant Resource Server
  
      User->>Client App: Click "Sign in"
      Client App->>Auth Server: Redirect to login
      Auth Server->>User: Show login & consent
      User->>Auth Server: Authenticate & approve
      Auth Server->>Client App: Redirect + auth code
      Client App->>Auth Server: Exchange code for token
      Auth Server->>Client App: Return access token
      Client App->>Resource Server: Request data + token
      Resource Server->>Client App: Return protected resource
      Client App->>User: User logged in ✓
---

OAuth 2.0 is an open authorization standard that lets users delegate access to their resources on one application to another application without sharing passwords. It matters because it enables secure third-party integrations, reduces password exposure risks, and is the industry-standard protocol powering login-with-Google/GitHub workflows.

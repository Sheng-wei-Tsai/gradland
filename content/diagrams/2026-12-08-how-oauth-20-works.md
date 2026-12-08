---
title: "How OAuth 2.0 Works"
date: "2026-12-08"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant User
      participant ClientApp as Client App
      participant AuthServer as Auth Server
      participant ResourceServer as Resource Server
  
      User->>ClientApp: 1. Click "Login"
      ClientApp->>AuthServer: 2. Redirect to login
      User->>AuthServer: 3. Authenticate & consent
      AuthServer->>ClientApp: 4. Return auth code
      ClientApp->>AuthServer: 5. Exchange code for token
      AuthServer->>ClientApp: 6. Return access token
      ClientApp->>ResourceServer: 7. Request resource
      ResourceServer->>ClientApp: 8. Return protected resource
      ClientApp->>User: 9. User logged in
---

OAuth 2.0 is an open standard that lets users grant third-party applications access to their resources without sharing passwords directly with those applications. It matters because it enables secure delegation of access, reduces password exposure, and powers the "Sign in with Google/GitHub" flows that most apps rely on today.

---
title: "How OAuth 2.0 Works"
date: "2026-12-06"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant Client as Client App
      participant AuthSvr as Auth Server
      participant ResSvr as Resource Server
      
      User->>Client: 1. Click "Login"
      Client->>AuthSvr: 2. Redirect w/ client_id
      AuthSvr->>User: 3. Login & consent
      User->>AuthSvr: 4. Approve
      AuthSvr->>Client: 5. Redirect w/ code
      Client->>AuthSvr: 6. POST code + secret
      AuthSvr->>Client: 7. Access token
      Client->>ResSvr: 8. GET w/ token
      ResSvr->>Client: 9. User data
      Client->>User: 10. Logged in ✓
---

OAuth 2.0 is an authorization protocol that lets users grant third-party apps access to their resources on another service without sharing passwords. It matters because it enables secure, delegated access — apps never see your credentials, you can revoke access anytime, and it's the standard behind "Sign in with Google/GitHub" flows.

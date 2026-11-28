---
title: "How OAuth 2.0 Works"
date: "2026-11-28"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant User as User
      participant Client as Client App
      participant AuthSvr as Auth Server
      participant ResSvr as Resource Server
  
      User->>Client: 1. Click "Login"
      Client->>AuthSvr: 2. Redirect to login
      AuthSvr->>User: 3. Show login form
      User->>AuthSvr: 4. Enter credentials
      AuthSvr->>User: 5. Grant permission?
      User->>AuthSvr: 6. Grant access
      AuthSvr->>Client: 7. Redirect + code
      Client->>AuthSvr: 8. Exchange code
      AuthSvr->>Client: 9. Access token
      Client->>ResSvr: 10. Use token
      ResSvr->>Client: 11. Protected data
      Client->>User: 12. Logged in
---

OAuth 2.0 is an authorization framework that lets users grant third-party apps access to their resources on another service, like approving a login app to access your Google account, without sharing passwords directly. It matters because it eliminates the need to store and transmit user credentials across multiple systems, reducing security risks and simplifying authentication architecture across distributed services.

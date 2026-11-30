---
title: "How OAuth 2.0 Works"
date: "2026-11-29"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant User
      participant ClientApp as Client App
      participant AuthServer as Auth Server
      participant ResourceServer as Resource Server
  
      User->>ClientApp: Click login
      ClientApp->>AuthServer: Redirect to auth
      AuthServer->>User: Show consent screen
      User->>AuthServer: Grant permission
      AuthServer->>ClientApp: Return authorization code
      ClientApp->>AuthServer: Exchange code + secret
      AuthServer->>ClientApp: Return access token
      ClientApp->>ResourceServer: Request + access token
      ResourceServer->>ClientApp: Return protected resource
      ClientApp->>User: User logged in
---

OAuth 2.0 is an authorization protocol that lets users grant third-party apps access to their resources without sharing passwords. It matters because it's the foundation of secure delegated access across the internet, used by every major platform and is essential for building trustworthy integrations and SSO systems.

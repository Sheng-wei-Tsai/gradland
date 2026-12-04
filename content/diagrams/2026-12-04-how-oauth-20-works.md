---
title: "How OAuth 2.0 Works"
date: "2026-12-04"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant User
      participant ClientApp as Client App
      participant AuthServer as Auth Server
      participant ResourceServer as Resource Server
      
      User->>ClientApp: Login request
      ClientApp->>AuthServer: Redirect with client ID
      AuthServer->>User: Display login screen
      User->>AuthServer: Authenticate & approve
      AuthServer->>ClientApp: Return auth code
      ClientApp->>AuthServer: Exchange code + secret
      AuthServer->>ClientApp: Return access token
      ClientApp->>ResourceServer: Request protected resource
      ResourceServer->>ClientApp: Return resource
      ClientApp->>User: User logged in
---

OAuth 2.0 is an authorization protocol that lets users grant third-party applications access to their resources without sharing passwords directly. It matters because it's the industry standard for secure API access, reducing credential exposure while enabling seamless integrations across services.

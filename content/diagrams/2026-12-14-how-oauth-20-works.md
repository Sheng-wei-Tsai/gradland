---
title: "How OAuth 2.0 Works"
date: "2026-12-14"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      participant User
      participant Client as Client App
      participant AuthServer as Auth Server
      participant ResourceServer as Resource Server
  
      User->>Client: Click Login
      Client->>AuthServer: Redirect to authorize
      AuthServer->>User: Show consent screen
      User->>AuthServer: Grant permission
      AuthServer->>Client: Redirect with code
      Client->>AuthServer: Exchange code + secret
      AuthServer->>Client: Return access token
      Client->>ResourceServer: Request + token
      ResourceServer->>Client: Return user data
      Client->>User: Login successful
---

OAuth 2.0 is an authorization framework that lets users grant third-party applications access to their resources without sharing passwords by redirecting them to an identity provider that issues tokens. It matters because it's the industry standard for secure delegation, eliminates password sharing risks, reduces breach surface area, and enables seamless integrations across services.

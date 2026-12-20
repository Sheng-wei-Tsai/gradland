---
title: "How OAuth 2.0 Works"
date: "2026-12-20"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      User->>ClientApp: Click login
      ClientApp->>AuthServer: Request auth
      AuthServer->>User: Show login
      User->>AuthServer: Authorize
      AuthServer->>ClientApp: Auth code
      ClientApp->>AuthServer: Exchange code
      AuthServer->>ClientApp: Access token
      ClientApp->>ResourceServer: Access resource
      ResourceServer->>ClientApp: User info
      ClientApp->>User: Session created
---

OAuth 2.0 is a protocol where a user authorizes a third-party application to access their resources on another service using tokens instead of passwords. It matters because it eliminates credential sharing, enables secure delegation, and has become the standard for identity and authorization across distributed systems.

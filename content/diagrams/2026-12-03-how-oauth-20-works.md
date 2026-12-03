---
title: "How OAuth 2.0 Works"
date: "2026-12-03"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant App as Client App
      participant Auth as Auth Server
      participant API as Resource Server
      
      User->>App: 1. Login request
      App->>Auth: 2. Redirect with ID
      Auth->>User: 3. Show login
      User->>Auth: 4. Grant permission
      Auth->>App: 5. Code
      App->>Auth: 6. Code + secret
      Auth->>App: 7. Access token
      App->>API: 8. User data request
      API->>App: 9. User data
      App->>User: 10. Logged in
---

OAuth 2.0 is a standard protocol that lets users authorize third-party applications to access their data on another service without sharing their password directly. It matters because it's the secure foundation for most modern integrations—logging in with Google, apps requesting calendar access—and it prevents services from storing passwords they don't need to manage.

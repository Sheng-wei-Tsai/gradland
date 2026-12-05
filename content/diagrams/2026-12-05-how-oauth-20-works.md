---
title: "How OAuth 2.0 Works"
date: "2026-12-05"
topic: "Security"
difficulty: "intermediate"
mermaid: |
  sequenceDiagram
      actor User
      participant App as Client App
      participant Auth as Auth Server
      participant API as Resource Server
      
      User->>App: Click "Login"
      App->>Auth: Redirect to login
      Auth->>User: Show login page
      User->>Auth: Enter credentials
      Auth->>App: Redirect with code
      App->>Auth: Exchange code
      Auth->>App: Access token
      App->>API: Get resource
      API->>App: Return data
      App->>User: Logged in!
---

OAuth 2.0 is an authorization framework that lets users grant third-party apps access to their resources without sharing their passwords directly. It matters because it enables secure delegation of access across services, reduces password exposure, and powers the "Sign in with Google/GitHub" patterns that most modern apps rely on.

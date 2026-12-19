---
title: "New docs page: Self-hosted Agent Proxy - Claude Code Docs"
date: "2026-12-18"
company: "anthropic"
source: "claude-docs"
source_url: "https://code.claude.com/docs/en/self-hosted-agent-proxy"
excerpt: "Claude Code's Self-hosted Agent Proxy is a network proxy that runs in your organization's infrastructure between Claude sessions and external services. It acts "
tags: ["Claude Code","Docs"]
coverEmoji: "🔐"
auto_generated: true
ai_enriched: true
---

*Source: [Claude Code docs](https://code.claude.com/docs/en/self-hosted-agent-proxy)*

## Summary

Claude Code's Self-hosted Agent Proxy is a network proxy that runs in your organization's infrastructure between Claude sessions and external services. It acts as a credential gatekeeper—checking all requests with Anthropic, injecting organization-managed credentials from Claude Tag bundles, and enforcing access policies without exposing secrets to sessions.

## Why it matters

This unlocks secure Claude Code on-premises deployment for enterprises. Organizations can now run AI agents on their own infrastructure with centralized credential management, compliance enforcement, and request validation, while sessions never directly handle API credentials or secrets.

## Key takeaways

- Bridges self-hosted Claude Code and enterprise infrastructure safely via credential injection and request validation
- Requires separate network machine/pod and Claude Tag setup; incompatible with HIPAA, CMEK, or FERPA compliance modes
- Git SSH, gRPC, and WebSocket requests have limitations or don't work through the proxy
- Anthropic checks every request before forwarding; centralized policy enforcement replaces distributed trust
- Organizations maintain full credential control in a secrets file and cloud identity; sessions never see them

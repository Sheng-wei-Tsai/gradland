---
title: "New docs page: What the self-hosted Agent Proxy sends to Anthropic - Claude Code Docs"
date: "2026-12-18"
company: "anthropic"
source: "claude-docs"
source_url: "https://code.claude.com/docs/en/self-hosted-agent-proxy-data"
excerpt: "Anthropic published documentation clarifying exactly what data the self-hosted Agent Proxy sends back to Anthropic: request checks for security/rate-limits, API"
tags: ["Claude Code","Docs"]
coverEmoji: "🔒"
auto_generated: true
ai_enriched: true
---

*Source: [Claude Code docs](https://code.claude.com/docs/en/self-hosted-agent-proxy-data)*

## Summary

Anthropic published documentation clarifying exactly what data the self-hosted Agent Proxy sends back to Anthropic: request checks for security/rate-limits, API call metadata, and relayed GitHub traffic. The page explains configuration options to minimize or exclude sensitive values from transmission.

## Why it matters

Self-hosted Agent Proxy adoption depends on data residency guarantees. This doc eliminates guesswork for enterprises in regulated industries (finance, healthcare, government) that need assurance about what leaves their network, making private deployments viable where security or compliance would otherwise block it.

## Key takeaways

- Self-hosted Agent Proxy ≠ complete air-gap: some telemetry and GitHub events still route to Anthropic for security checks and relay functionality
- Data transparency is now documented—enterprises can audit and configure what gets sent, critical for regulated deployments
- Addresses a real gap: prior to this, adopters had to guess whether self-hosting was actually private or just appeared that way
- Practical for teams running Claude Code agents in restricted networks—they can now make informed choices about which features to enable

---
title: "New docs page: Credentials for the self-hosted Agent Proxy - Claude Code Docs"
date: "2026-12-18"
company: "anthropic"
source: "claude-docs"
source_url: "https://code.claude.com/docs/en/self-hosted-agent-proxy-credentials"
excerpt: "New Claude Code docs page documents the credential isolation pattern for self-hosted Agent Proxy deployments: keep secrets server-side using secret references a"
tags: ["Claude Code","Docs"]
coverEmoji: "🔐"
auto_generated: true
ai_enriched: true
---

*Source: [Claude Code docs](https://code.claude.com/docs/en/self-hosted-agent-proxy-credentials)*

## Summary

New Claude Code docs page documents the credential isolation pattern for self-hosted Agent Proxy deployments: keep secrets server-side using secret references and assign the proxy its own AWS/GCP cloud identity instead of static credentials.

## Why it matters

Teams self-hosting Claude Code agents now have a documented security model that prevents credential leakage to clients and aligns with infrastructure best practices. This clarifies how to run agents in private deployments without baking secrets into client code.

## Key takeaways

- Secret references on proxy side — client never sees credential values
- Proxy uses managed cloud identities (AWS IAM roles / GCP Workload Identity) instead of static keys
- Separates client authentication from backend service auth — cleaner security boundary
- Pattern enables multi-tenant self-hosted setups with credential isolation per deployment

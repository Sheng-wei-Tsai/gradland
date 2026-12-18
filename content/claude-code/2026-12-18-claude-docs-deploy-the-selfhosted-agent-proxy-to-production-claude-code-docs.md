---
title: "New docs page: Deploy the self-hosted Agent Proxy to production - Claude Code Docs"
date: "2026-12-18"
company: "anthropic"
source: "claude-docs"
source_url: "https://code.claude.com/docs/en/self-hosted-agent-proxy-deploy"
excerpt: "Claude Code's self-hosted Agent Proxy is now production-ready for Kubernetes deployment. Organizations can run the proxy on their own infrastructure to route Cl"
tags: ["Claude Code","Docs"]
coverEmoji: "🚀"
auto_generated: true
ai_enriched: true
---

*Source: [Claude Code docs](https://code.claude.com/docs/en/self-hosted-agent-proxy-deploy)*

## Summary

Claude Code's self-hosted Agent Proxy is now production-ready for Kubernetes deployment. Organizations can run the proxy on their own infrastructure to route Claude Code agent calls through their environment, managing runner registration, GitHub integration limits, and data flow independently of Anthropic's cloud.

## Why it matters

Enterprises can now keep agent execution and data flow within their infrastructure boundary — no agent calls phone home to Anthropic's cloud. This matters for compliance regimes (financial services, healthcare, gov), latency-sensitive workloads, and teams that need deterministic infrastructure. Self-hosted also means you control the GitHub integration points and runner scaling.

## Key takeaways

- Self-hosted proxy is production-grade for Kubernetes; reduces cloud dependency and data egress
- Runner registration model differs from cloud defaults — plan your open paths and understand GitHub rate limits
- Deployment is Kubernetes-native; scales horizontally and integrates with existing DevOps tooling
- Data stays in your infrastructure; agent calls don't transit Anthropic's systems unless you explicitly call Claude APIs

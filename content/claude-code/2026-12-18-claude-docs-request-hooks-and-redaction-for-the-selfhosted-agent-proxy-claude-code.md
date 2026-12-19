---
title: "New docs page: Request hooks and redaction for the self-hosted Agent Proxy - Claude Code Docs"
date: "2026-12-18"
company: "anthropic"
source: "claude-docs"
source_url: "https://code.claude.com/docs/en/self-hosted-agent-proxy-hooks"
excerpt: "Claude Code's self-hosted Agent Proxy now supports request hooks and header redaction, allowing developers to intercept requests, mask sensitive values in logs,"
tags: ["Claude Code","Docs"]
coverEmoji: "🔐"
auto_generated: true
ai_enriched: true
---

*Source: [Claude Code docs](https://code.claude.com/docs/en/self-hosted-agent-proxy-hooks)*

## Summary

Claude Code's self-hosted Agent Proxy now supports request hooks and header redaction, allowing developers to intercept requests, mask sensitive values in logs, and selectively strip headers before Claude receives them.

## Why it matters

Teams running Claude Code agents on-prem can now enforce security boundaries: redact credentials/keys from proxy logs, strip authorization headers the proxy doesn't need to see, and inject custom middleware via hooks. This closes a gap between local dev (no data exposure) and self-hosted production (must control what Claude sees).

## Key takeaways

- Request hooks let you transform/validate requests mid-flight — useful for auth injection, telemetry, or request rewriting
- Redaction masks header/query values in proxy logs without changing what Claude receives — prevents credential leaks in monitoring
- Header stripping lets you block certain headers from reaching Claude — tighten the attack surface when Claude only needs specific headers
- Targeted at teams with strict data governance or compliance needs running their own Claude integration layer

---
title: "New docs page: SSH sessions in Claude Desktop - Claude Code Docs"
date: "2026-12-15"
company: "anthropic"
source: "claude-docs"
source_url: "https://code.claude.com/docs/en/desktop-ssh"
excerpt: "Claude Desktop now supports SSH sessions for running Claude Code on remote machines (dev boxes, cloud VMs) while keeping your computer closed. Tasks can persist"
tags: ["Claude Code","Docs"]
coverEmoji: "🌐"
auto_generated: true
ai_enriched: true
---

*Source: [Claude Code docs](https://code.claude.com/docs/en/desktop-ssh)*

## Summary

Claude Desktop now supports SSH sessions for running Claude Code on remote machines (dev boxes, cloud VMs) while keeping your computer closed. Tasks can persist for up to 30 days with extended sign-in, and all plugins, skills, and MCP servers transfer to the remote machine. Standard SSH config, keys, jump hosts, and Kerberos auth are supported.

## Why it matters

Remote execution flips the constraint: instead of local compute limiting your tasks, you can spin up agents on powerful machines—build systems, cluster nodes, or long-running analyses—while your laptop sleeps. The 30-day sign-in persistence means multi-day jobs don't require keeping Desktop connected, solving the 'leave it running overnight' problem that desktop-only tools can't handle.

## Key takeaways

- Long-running tasks survive laptop closure and network loss—Desktop maintains session state server-side for up to 30 days with extended sign-in
- Full feature parity: plugins, skills, MCP servers, Git credentials, and hooks all work on remote machines (with explicit setup for some)
- Standard SSH infrastructure—uses your ~/.ssh/config, keys, jump hosts, and Kerberos; no new auth layer
- Worktree support—sessions can create isolated checkouts on the remote machine, decoupling from your local project structure
- Security model: only connect to trusted machines; SSH agent forwarding is off by default, and plugin/MCP secrets are copied to remote

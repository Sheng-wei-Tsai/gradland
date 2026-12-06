---
title: "T3 Code: One Control Plane for Every AI Coding Agent"
date: "2026-12-06"
excerpt: "The T3 Stack team just shipped a tool that runs all your coding agents behind one interface — with mobile approvals, multi-agent threading, and built-in git. Here's how it works."
tags: ["AI", "Developer Tools", "Claude Code", "TypeScript"]
coverEmoji: "🤖"
auto_generated: true
source_url: "https://github.com/pingdotgg/t3code"
---

If you're juggling Claude Code in one terminal, Codex in another, and switching manually, t3code is the tool you've been waiting for. It's a lightweight server that sits in front of all your coding agents and gives them a single interface — desktop, web, and phone. No token reselling, no proprietary AI — it drives the agents you're already signed in to.

The repo crossed 87k stars this week. Worth ten minutes to understand why.

## What it is and how to install

T3 Code (from the ping.gg team, yes the T3 Stack folks) is an open-source control plane for coding agents. Install it and run a local server; every client — desktop app, browser, iOS, Android — connects to that server and sees the same threads.

```sh
# Install the t3 CLI
curl -fsSL https://t3.codes/install.sh | sh

# macOS alternative
brew install --cask t3-code

# No install, just try it
npx t3@latest
```

Then authenticate the agents you use:

```sh
claude auth login   # Claude Code
codex login         # Codex CLI
```

Run `t3` and you get a web UI connected to all of them. That's the whole setup.

Supported agents: Claude Code, Codex, OpenCode, Grok Build, Antigravity, Kiro, Pi, Muse Code, fx, and any agent implementing ACP (Agent Client Protocol). If the ecosystem keeps fragmenting — and it will — having a single control plane matters more each month.

## Multi-agent threads

The standout feature is mid-thread agent switching. Start a task with Claude Sonnet, hand it to Codex for the boilerplate, switch back to Sonnet for the tricky bits — without losing conversation context. Each thread can run in its own git worktree so your main branch stays untouched while agents iterate.

The cost angle is real. Sonnet for architecture and reasoning, a faster model for mechanical code generation, then Sonnet again for review. That's roughly the workflow I'd want anyway; t3code just makes it not annoying to do.

When you're done, you review the diff inline and push with one button. No context-switching to a terminal.

## Remote control from anywhere

This is what separates t3code from "just use tmux with a nicer font." The same thread state is available on desktop, web, and native mobile. Start a task at your desk, then step out and approve the next agent action from your phone.

Three ways to connect remotely:

- **Local network** — same wifi, no config needed
- **Tailscale** — secure access without port forwarding, works from anywhere
- **T3 Connect** — their hosted relay if you don't want a VPN

If you're already using Claude Code in a terminal and want to hook it into a t3code environment over MCP:

```sh
claude mcp add --transport http t3
claude mcp login t3
```

That registers your local Claude Code session as an outside agent that can read and write threads in the t3 server. Handy for bringing existing workflows in without rebuilding them.

## What I'd build with this

**Triage-and-delegate pipeline.** Use Claude Sonnet via t3code to triage incoming GitHub issues and write a spec, then hand the actual implementation to a cheaper/faster agent. Keep quality where it matters, reduce cost on the mechanical parts.

**Remote dev box setup.** Run t3code on a Hetzner or EC2 instance, connect from a MacBook or iPad over Tailscale. Builds and tests stay on the beefy remote machine; you get the full agent UI from anywhere with no latency on the client.

**Gate production changes on mobile approval.** For anything touching migrations, Stripe config, or auth — let the agent do the work locally, then require a manual approval of the diff from your phone before it pushes. The mobile approval flow is already there, it just needs a prompt structure that surfaces the right diff at the right moment.

## My take

The T3 team saw the agent proliferation happening and built the missing coordination layer before anyone else shipped something polished. MIT licensed, local-first, and the hosted relay is opt-in — it's structured so you can self-host the whole thing if you don't want anything leaving your machines.

Multi-agent thread switching is the feature I'll actually use daily. The mobile approvals are genuinely useful for anyone running agents on a remote box. I'd try it on a side project first before committing to a workflow change, but given the trajectory, it's worth getting familiar with now rather than later.

---
title: "Chrome DevTools MCP: Give Your Coding Agent Eyes"
date: "2026-11-29"
excerpt: "Chrome DevTools for agents 1.0 is out. Here's what it actually does, how to wire it into Claude Code, and why the auto-connect feature changes how I think about AI-assisted debugging."
tags: ["AI Tooling", "Claude Code", "DevTools", "MCP"]
coverEmoji: "🔍"
auto_generated: true
source_url: "https://developer.chrome.com/blog/devtools-for-agents-v1"
---

There's a fundamental problem with every coding agent: they write code without seeing what it does. You ask Claude to fix a layout bug, it edits the CSS, and then it's guessing from static source whether the fix worked. The agent is flying blind.

Chrome DevTools for agents 1.0 hit stable last week. It's an MCP server that gives your coding agent actual access to a live Chrome session — DOM inspection, console logs, network requests, performance traces, the lot. I've been running the beta for a few months. The 1.0 features are worth writing up.

## What it actually gives the agent

The core capability is a bridge between your MCP client (Claude Code, Gemini CLI, etc.) and Chrome's remote debugging protocol. Your agent gets tools to:

- Navigate pages and simulate user actions (click, fill, submit)
- Inspect network requests — useful for catching CORS failures or seeing what your Supabase queries actually return
- Read console logs and errors without you copy-pasting them
- Inspect live DOM and computed styles
- Run performance traces and get LCP, CLS, TTI numbers back as structured data

That last one matters. Instead of "the page feels slow," your agent can instrument the problem, identify the slow resource, and fix it in one loop.

## Getting it into Claude Code

Two ways to install. If you're on Claude Code:

```bash
/plugin marketplace add ChromeDevTools/chrome-devtools-mcp
/plugin install chrome-devtools-mcp@chrome-devtools-plugins
```

If you want the generic MCP config (works with any MCP client):

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["chrome-devtools-mcp@latest"]
    }
  }
}
```

Then verify it's working: *"Please check the LCP of web.dev."* If you get back a number, you're good.

## The 1.0 features that actually matter

**Auto-connect to your existing session.** This is the one that changes things. Previously, every agent browser session started fresh — no cookies, no auth. Now the agent can connect to the tab you already have open. Your logged-in app, your Supabase dashboard, your staging environment. No re-authentication.

For anyone building multi-tenant Next.js apps with cookie-based auth (which is most of us using Supabase SSR), this is significant. The agent can debug a problem that only manifests when logged in without you having to screenshot everything and paste it back.

**Lighthouse as a quality gate.** The agent can run a full Lighthouse audit — accessibility, SEO, performance, best practices — and block a commit if scores drop below threshold. You can wire this into your pre-push workflow:

```bash
# In your pre-push hook or CI
# Agent prompt: "Run a Lighthouse audit on localhost:3000. 
# Fail if accessibility < 90 or performance < 85."
```

Gradland's check script already runs build validation. Adding an automated accessibility check before every push is something I'm setting up this week.

**Emulation.** Resize the viewport, throttle the network to 3G, simulate a Sydney vs Tokyo geolocation. Agents can now test mobile behaviour without you having to manually toggle DevTools responsive mode and describe what you see.

**Memory analysis.** The agent can take a heap snapshot and identify detached DOM nodes. If you've got a client component that's growing memory over time, you can point the agent at it: *"Take heap snapshots before and after this interaction and tell me what's retained."*

## What I'd build with this

**Automated regression tester for UI changes.** Every time a PR touches a component, trigger an agent that opens the affected pages, takes screenshots, checks console for errors, and runs Lighthouse. Post results as a PR comment. No human clicks required.

**Live debugging assistant.** When I hit a network error I can't reproduce easily, instead of copy-pasting request headers and response bodies, I just describe the symptom: *"The /api/jobs route is returning 403 for some users. Connect to my current session and watch the network tab while I trigger the request."*

**Accessibility audit on deploy.** Run a full a11y check against the production URL after every Vercel deploy. If the score drops, open a GitHub issue automatically. Keeps accessibility from being a "we'll fix it later" problem.

## My take

The auto-connect feature is what makes this genuinely useful versus a novelty. Connecting to a fresh headless browser is fine for public pages. Connecting to your actual logged-in session — the one with real data, real auth state, real edge cases — is where the agent loop becomes fast enough to actually trust.

The token cost is real. Running a Lighthouse audit through an MCP tool uses more context than reading a file. Use it surgically: performance debugging, accessibility checks, confirming a visual fix landed correctly. Don't pipe every page load through it.

The 56K stars on the repo aren't surprising. This fills a gap that's been blocking practical agent-assisted UI development for a while.

Sources:
- [Chrome DevTools for agents 1.0](https://developer.chrome.com/blog/devtools-for-agents-v1)
- [Chrome DevTools MCP for your AI agent](https://developer.chrome.com/blog/chrome-devtools-mcp)

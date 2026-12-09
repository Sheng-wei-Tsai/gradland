---
title: "MCP Design Lessons from zword: Building Agent-Native Tools"
date: "2026-12-09"
excerpt: "A new reverse-engineering MCP server just hit 1.5k GitHub stars. Its design shows exactly how to build tools that AI agents actually enjoy using — not just wrappers slapped onto a REST API."
tags: ["MCP", "AI Agents", "TypeScript", "Developer Tools"]
coverEmoji: "🔧"
auto_generated: true
source_url: "https://github.com/sai2fast/zword"
---

A new tool called [zword](https://github.com/sai2fast/zword) dropped this week and hit 1.5k stars. The pitch: point it at a binary and your AI agent can decompile the whole thing — 12,000 functions in under 7 seconds, every answer backed by the original bytes.

That capability is impressive. What actually caught my attention was the README line: *"MCP is native here, not bolted on."*

That phrase describes almost everything wrong with how most developers — myself included — have approached MCP so far.

## Most MCP servers are just HTTP wrappers

The typical MCP integration I see goes like this: take an existing REST endpoint, wrap it in a `tool()` call, return the full JSON response. Done in an afternoon.

The problem is that REST endpoints were designed for humans. Humans use browsers, pagination is opt-in, and a 50KB JSON payload is fine because it renders in a panel. AI agents have a fixed context window. Every token you spend on a tool response is a token stolen from reasoning.

When I look at MCP servers I've built, they all have the same smell: they dump too much, they don't paginate, and calling one tool often requires three more calls to get the related data you actually need.

## What zword does differently

Three things stand out from zword's design.

**Single-call bundling.** When you ask for a function, you get the pseudocode, its callers, and the evidence (original bytes) in one call. The agent doesn't need to pivot: get function → look up callers → cross-reference. The tool anticipates the agent's next two moves and bundles them.

**Compact by default, paginated by design.** Zword explicitly says answers are "compact and come back in pages, so even huge functions fit a model's context." This isn't a cache optimisation — it's the primary interface contract. The tool isn't trying to be complete, it's trying to be useful without blowing the window.

**Shared server model.** Many agents can connect to one `zword-mcp` server simultaneously, and interrupted sweeps can resume. That's not a web server performance trick — it means you can run a multi-agent pipeline where different agents inspect different parts of a binary without spinning up separate processes.

## Applying this to your own tools

Here's the design shift in TypeScript. The naive version:

```typescript
// Dumps everything — your agent will regret this at 50k tokens
server.tool('get_job_listing', async ({ id }) => {
  const listing = await db.from('listings').select('*').eq('id', id).single()
  const company = await db.from('companies').select('*').eq('id', listing.company_id).single()
  const similar = await db.from('listings').select('*').eq('role', listing.role).limit(20)
  return { listing, company, similar }
})
```

The agent-native version:

```typescript
server.tool(
  'get_job_listing',
  {
    id: z.string(),
    include: z.array(z.enum(['company', 'similar'])).optional().default([]),
    similar_limit: z.number().max(5).optional().default(3),
  },
  async ({ id, include, similar_limit }) => {
    const listing = await db
      .from('listings')
      .select('id, title, role, salary_min, salary_max, visa_sponsorship, location')
      .eq('id', id)
      .single()

    const result: Record<string, unknown> = { listing }

    if (include.includes('company')) {
      result.company = await db
        .from('companies')
        .select('name, size, industry, careers_url')
        .eq('id', listing.company_id)
        .maybeSingle()
    }

    if (include.includes('similar')) {
      result.similar = await db
        .from('listings')
        .select('id, title, salary_min, location')
        .eq('role', listing.role)
        .neq('id', id)
        .limit(similar_limit)
    }

    return result
  }
)
```

Columns are explicit. Related data is opt-in. Limits are capped. The agent gets exactly what it asked for and nothing it didn't.

The same principle applies to any retrieval tool: search results should return summaries with IDs, not full documents. Document tools should return the relevant chunk plus a `has_more: true` flag, not the entire file.

## What I'd build with this

**A Supabase schema explorer MCP.** Not just `list_tables`, but `describe_table` that returns columns, foreign keys, existing RLS policies, and three sample rows in one call. The agent can design a query without four roundtrips to understand the schema.

**A compact git context tool.** Given a file path, return the last five meaningful commits (message + diff summary + author), the current blame for lines 1–50, and any open PRs touching this file. Everything an agent needs to understand history without reading the full log.

**A paginated embeddings search.** A vector search that returns results in batches of five with a cursor, so an agent running a multi-step research task can read more if needed without getting 50 results it doesn't use in the first pass.

## The mental shift

Stop designing tools for the developer reading JSON in a browser and start designing them for a model reading tokens in a context window. The question isn't "is this response complete?" — it's "does this response give the agent what it needs to take its next step without waste?"

Zword got this right because they built for agents from scratch rather than adapting something human-first. Worth stealing the mindset, even if you're not decompiling binaries.

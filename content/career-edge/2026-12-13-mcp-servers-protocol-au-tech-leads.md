---
title: "MCP Servers: The Protocol AU Tech Leads Are Suddenly Asking About"
date: "2026-12-13"
excerpt: "MCP crossed 21,000 public servers in 2026 and landed in Claude, ChatGPT, Cursor, and VS Code. Here's what it is, what AU employers actually test, and how to build one this weekend."
tags: ["Career Edge", "Tools Deep-Dive", "AI Engineering", "485 Visa"]
coverEmoji: "🔌"
pillar: "tools-deep-dive"
cross_link: "/learn"
visa_pathway: "485"
auto_generated: true
---

The question started appearing in AU tech screens about six months ago: "Have you built an MCP server?" At first it was niche — a few consultancies, some startup scouts. By mid-2026, MCP had crossed 21,000 public servers, and 72% of developers in a Zuplo survey of roughly 100 technical leaders expected to use it more over the next twelve months ([nordicapis.com/10-interesting-mcp-statistics](https://nordicapis.com/10-interesting-mcp-statistics/)). If you're on a 485 and interviewing for backend or AI engineering roles in Sydney or Melbourne right now, the question is coming.

Anthropic open-sourced the Model Context Protocol in November 2024. Claude, ChatGPT, VS Code, and Cursor all support it now ([modelcontextprotocol.io/introduction](https://modelcontextprotocol.io/introduction)). That broad adoption is what matters — build one MCP server and your tool works with every major AI client, not just one.

The timing hits 485 holders awkwardly. You've probably spent the last year learning RAG, LangChain, vector databases — the things the interview bar asked for twelve months ago. MCP sits on top of all of that, and it's now appearing in AU job descriptions before most tutorials have caught up. It is not a replacement for those skills; it is a standard layer for exposing them to AI agents.

## The problem in concrete terms

Practiv — a data consultancy with offices in Melbourne, Sydney, Auckland, and Wellington — posted an AI Engineering Consultant role in early 2026 that explicitly requires "experience with configuring and using MCP servers" alongside RAG, API auth, and cloud deployment ([apply.workable.com/practiv/jobs/view/7B9320E6A6.md](https://apply.workable.com/practiv/jobs/view/7B9320E6A6.md)). The 485 difficulty here is specific: MCP is recent enough that most graduate curricula haven't included it, but AU employers are treating it as expected knowledge for anyone calling themselves an AI engineer in 2026.

The standard interview scenario: they describe a system where an AI agent needs to query a PostgreSQL database, fetch documents from an internal drive, and call a REST API. Then they ask how you'd expose those to an LLM. If you can't describe an MCP server architecture — hosts, servers, transports, the difference between tools and resources — you're stuck reaching for custom function-calling implementations that look naive next to candidates who have actually built this.

## What MCP actually does

The official docs call it a USB-C port for AI: a standardised way for AI applications to connect to external systems ([modelcontextprotocol.io/introduction](https://modelcontextprotocol.io/introduction)). One server, any MCP-compatible client. That's the pitch.

An MCP server exposes three types of things:

- **Tools** — functions the LLM can call. A database query, a web scrape, a file write. The model decides when to invoke them.
- **Resources** — data the LLM can read on request. Files, database rows, API responses.
- **Prompts** — reusable templates the client exposes to users, stored server-side.

There are two transport types. `stdio` is for local servers — Claude Desktop and Claude Code both use it. Streamable HTTP is for remote servers, and it's the standard for anything production: 93% of public MCP servers use it ([nordicapis.com/10-interesting-mcp-statistics](https://nordicapis.com/10-interesting-mcp-statistics/)). Start with `stdio` for a portfolio project. Switch to HTTP when you're deploying to a cloud host that multiple clients connect to.

## Building a minimal server this weekend

Both the Python and TypeScript SDKs are production-grade. Here's the minimal Python pattern using FastMCP:

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("job-search")

@mcp.tool()
def search_roles(query: str, city: str = "Sydney") -> list[dict]:
    """Search AU tech job listings by keyword and city."""
    # your implementation — Seek API, scraper, or mock data
    return results

if __name__ == "__main__":
    mcp.run()
```

The `@mcp.tool()` decorator generates the JSON schema the LLM uses to understand what the function expects and handles serialisation. Connect it to Claude Desktop by adding a `claude_desktop_config.json` entry pointing to the script, then restart.

Three things that separate a production-quality tool from a toy:

1. **Write descriptions for tool selection, not documentation.** "Search AU tech job listings by keyword and city" beats "calls the job search function." The model reads this description to decide which tool to call in a multi-tool setup.
2. **Constrain arguments with enums where it makes sense.** If `city` should be a known metro, constrain it. It cuts down invalid calls and tightens the tool surface.
3. **Return actionable errors.** If the query returns nothing, return `{"error": "No results for 'golang' in Darwin — try Melbourne or Sydney"}` not a bare empty list. The model needs context to decide whether to retry with a different input.

The official build guide at [modelcontextprotocol.io](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server.md) covers both Python and TypeScript with more depth.

## What AU employers actually test

Based on the Practiv listing and the pattern emerging in AU AI engineering screens, the bar breaks into three areas.

**Protocol fluency.** Can you explain the difference between a tool and a resource? Can you describe when you'd use `stdio` vs HTTP transport? Do you know the host's role in the MCP architecture (the AI client that manages server connections)? These are fast filter questions. Get them wrong and the technical portion doesn't start.

**Auth and security — the differentiator.** This is where most candidates fall short, and it's the specific thing AU consultancies care about because they're building for enterprise clients with compliance requirements. Bloomberry analysed 1,400 live MCP servers and found 38.7% have no authentication at all. Equixly found 43% have command injection flaws in their tool implementations ([nordicapis.com/10-interesting-mcp-statistics](https://nordicapis.com/10-interesting-mcp-statistics/)).

When an interviewer asks how you'd secure an MCP server that queries an internal database, they want to hear: OAuth 2.1 for the client connection, least-privilege database credentials, input validation at the tool boundary before the query runs, and audit logging of which tools were called with what arguments. Saying "I'd add auth" is not an answer — describing the specific attack surface is.

**Tool design judgment.** Show the progression from a naive tool (dumps a full database row with no field filtering) to a refined one (allowlisted fields, a row limit, structured error output). Being able to articulate the production trade-offs — cost from oversized context windows, security from unfiltered data, reliability from missing error handling — signals you understand the full picture.

## What this unlocks for the visa pathway

AI Engineering sits on the Core Skills Occupation List under ANZSCO 261313 (Software Engineer), which is the standard basis for 485 to 186 direct entry and state-nominated 190 applications. The salary range matters here: Hays' April 2026 Tech Talent Explorer data puts AU AI Engineer permanent roles at AUD $145,000–$200,000+, with contractor day rates at AUD $900–$1,200 ([hays.com.au/press-release/content/ai-elevates-human-expertise](https://www.hays.com.au/press-release/content/ai-elevates-human-expertise)). The Information Age, citing the same Hays data, reports the AU average for the role at $164,000 — against $132,000 in the UK and $238,000 in the US ([ia.acs.org.au/article/2026/how-australia-s-tech-salaries-compare-to-the-world.html](https://ia.acs.org.au/article/2026/how-australia-s-tech-salaries-compare-to-the-world.html)).

That average salary clears the Temporary Skilled Migration Income Threshold (TSMIT) comfortably, which is the floor you need to clear for a 186 employer-nomination application to proceed. MCP skills are part of what puts you into the $145k+ band rather than the lower end of generic software engineering.

One specific note for 485 holders watching the ACS assessment path: the technical competency component looks at portfolio evidence. A public GitHub project demonstrating MCP server design — with auth, schema versioning, and a documented security consideration — is exactly the kind of concrete technical artefact that scores well. It's more credible than a university assignment because it's deployed, versioned, and shows real design decisions.

For 190 state nomination, Victoria and NSW both have active rounds for software engineering roles. Check [/visa-news](/visa-news) for current nomination thresholds — they update quarterly and the bar shifts.

## What to do this week

- **Build a minimal MCP server today.** Pick a problem you care about — a Seek job scraper, a query layer over your notes, a tool that wraps an AU government API. Keep it to two or three tools. Push it to a public GitHub repo with a README that explains your design decisions.
- **Read the official security guide** at [modelcontextprotocol.io](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices.md). The command injection patterns are specific and you will recognise them in codebases you review.
- **Connect it to Claude Desktop** and actually use it. Running your server with real prompts surfaces bad tool descriptions and unhelpful error messages faster than code review does.
- **Prep two interview answers**: (1) explain the difference between a tool and a resource in under 60 seconds; (2) describe how you'd secure an MCP server that queries an internal PostgreSQL database. Practice until both are fluent.
- **Head to [/learn](/learn)** for the AI engineering study path — MCP server design is now part of the agentic AI module with exercises that map directly to the ACS technical competency framework.

The window to look like an early adopter on this is closing. 21,000 public servers means the pattern is established. But most candidates still can't answer the interview question. That gap won't last.

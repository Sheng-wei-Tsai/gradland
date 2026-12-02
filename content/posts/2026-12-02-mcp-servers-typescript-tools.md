---
title: "Build an MCP Server in TypeScript and Give Your AI Real Tools"
date: "2026-12-02"
excerpt: "Captae just shipped an MCP server so Claude can download and transcribe videos on your machine. The pattern behind it is simple — here's how to build one yourself."
tags: ["TypeScript", "MCP", "Claude", "AI Tools"]
coverEmoji: "🔧"
auto_generated: true
source_url: "https://github.com/sol1560/Captae"
---

Captae — a local media downloader — just hit 1,700 GitHub stars this week, partly because it ships an MCP server. Claude Desktop and Cursor can use it to download videos, search your media library, and trigger transcription, all without leaving the conversation. No API calls, no cloud round-trips — just your AI assistant talking to a local process you control.

That's the detail that caught my attention. Not the downloader itself, but the architecture: a small MCP server sitting between your AI tooling and local capabilities. I've been meaning to write this up. Here's the pattern, and how to build one in TypeScript.

## What MCP Actually Does

The Model Context Protocol is just JSON-RPC over stdio (or HTTP with SSE). Your server declares a list of tools with names and JSON Schema parameter definitions. The host (Claude Desktop, Cursor, etc.) reads that list at startup, then calls the right tool when the model decides it needs one.

That's it. No magic. The interesting part is that one server works with any MCP-compatible host — write it once, use it everywhere.

The official SDK (`@modelcontextprotocol/sdk`) handles the protocol boilerplate. You register handlers; it deals with the wire format.

## A Minimal MCP Server

Install the SDK:

```bash
npm install @modelcontextprotocol/sdk
```

Here's a bare-bones server that exposes a single `query_supabase` tool. This is the kind of thing I actually want when I'm debugging a production issue in Cursor.

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const server = new Server(
  { name: "supabase-tools", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "query_supabase",
      description: "Run a SELECT query against a Supabase table",
      inputSchema: {
        type: "object",
        properties: {
          table: { type: "string" },
          filter: { type: "string", description: "PostgREST filter, e.g. 'status=eq.active'" },
          limit: { type: "number", default: 20 },
        },
        required: ["table"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== "query_supabase") {
    throw new Error("Unknown tool");
  }

  const { table, filter, limit = 20 } = request.params.arguments as {
    table: string;
    filter?: string;
    limit?: number;
  };

  let query = supabase.from(table).select("*").limit(limit);
  // A real version would parse `filter` safely; skipping that for brevity.

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
```

Compile it, then point Claude Desktop at the binary in `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "supabase-tools": {
      "command": "node",
      "args": ["/absolute/path/to/dist/index.js"],
      "env": {
        "SUPABASE_URL": "https://your-project.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "your-service-role-key"
      }
    }
  }
}
```

Restart Claude Desktop. Next time you ask "how many users signed up yesterday?", it can call `query_supabase` and answer directly.

## Transport Options

Stdio is the simplest. The process starts on demand and communicates over stdin/stdout. Good for local tools.

If you want a server multiple clients can share, or you want it running remotely, there's also an HTTP+SSE transport. Run your server as an Express app, wire up the two endpoints (`/sse` for the event stream, `/message` for client requests), and connect with `SSEClientTransport` on the host side. The SDK has examples — the shape is the same either way.

For a team tool (say, a shared Vercel deploy inspector), the HTTP transport makes sense. For personal local utilities, stick with stdio.

## What I'd Build With This

**A Vercel deploy inspector.** Ask "did my last deploy succeed?" without leaving the editor. The MCP server wraps the Vercel API, exposes tools like `list_deployments` and `get_deploy_logs`. Cursor calls it; you get the answer inline.

**A content search tool for this blog.** My `content/posts/` directory has two years of markdown. An MCP server that does full-text search and returns relevant excerpts would let me ask "did I already write about Supabase RLS?" without opening a browser.

**A database schema explorer.** Expose Supabase's `information_schema` through a tool so Claude can answer questions about table structure during code generation without me having to paste schemas manually.

---

The Captae project uses MCP to solve a real problem — giving AI assistants access to local media without cloud uploads. The underlying pattern transfers to anything you'd normally copy-paste into a chat window. If you catch yourself pasting the same context repeatedly (database rows, API responses, file contents), that's a candidate for an MCP tool.

The protocol is small enough to understand in an afternoon. Worth doing.

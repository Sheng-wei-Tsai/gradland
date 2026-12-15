---
title: "Agent Memory That Actually Learns: Hindsight in a Next.js App"
date: "2026-12-15"
excerpt: "Most AI apps reset every session. Hindsight is an open-source memory layer where agents accumulate beliefs over time — here's how to wire it into a Next.js API route."
tags: ["AI Agents", "TypeScript", "Next.js", "Developer Tools"]
coverEmoji: "🧠"
auto_generated: true
source_url: "https://github.com/hindsightai/hindsight"
---

[Hindsight](https://github.com/hindsightai/hindsight) hit 73k stars and I finally sat with it properly this week. The pitch — "agents that learn, not just remember" — sounds like marketing. It isn't.

Most "agent memory" is a RAG pipeline with extra steps: embed the conversation, store it in a vector DB, retrieve the top-k chunks next session. The problem is that this scales poorly in a subtle way. After a few hundred interactions, you end up fetching contradictory evidence. The user corrected their job title three months ago, but the old embedding is still in the index. Every answer is a weighted average of stale and fresh information with no mechanism to reconcile them.

Hindsight's model is different. When you store something, an LLM extracts facts, entities, and relationships. When new evidence arrives that contradicts an existing belief, the system *refines* the belief rather than appending another chunk. It calls these *observations* — consolidated claims backed by evidence traces. There are also *mental models*: standing answers to recurring questions, cached so they don't cost a retrieval or LLM call each time.

The result is a memory layer that behaves more like how a human assistant builds context over months — not a append-only log.

## Running it locally

The quickest path is Docker:

```bash
docker run -p 8888:8888 -p 9999:9999 hindsightai/hindsight:latest
```

Port 8888 is the REST/MCP API. Port 9999 is the admin UI where you can inspect memory banks, run recall queries, and watch observations form.

Then install the Node client:

```bash
npm install hindsight-client
```

## Wiring it into a Next.js route

Here's a minimal API route that persists memory across chat sessions. The pattern I use: one memory bank per authenticated user, keyed by their Supabase user ID.

```typescript
// app/api/chat/route.ts
import Anthropic from "@anthropic-ai/sdk";
import { Hindsight } from "hindsight-client";
import { createSupabaseServer } from "@/lib/supabase-server";
import { requireSubscription, checkEndpointRateLimit } from "@/lib/subscription";

const hindsight = new Hindsight({ baseUrl: process.env.HINDSIGHT_URL! });
const anthropic = new Anthropic();

export async function POST(req: Request) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  await requireSubscription(user.id);
  await checkEndpointRateLimit(user.id, "chat");

  const { message } = await req.json();
  const bankId = `user-${user.id}`;

  // Pull relevant context before sending to Claude
  const memories = await hindsight.recall({
    bankId,
    query: message,
    limit: 6,
  });

  const memoryContext = memories.results
    .map((m) => m.content)
    .join("\n");

  const response = await anthropic.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1024,
    system: `You are a career coach for Australian tech workers.
${memoryContext ? `\nWhat you know about this user:\n${memoryContext}` : ""}`,
    messages: [{ role: "user", content: message }],
  });

  const assistantText =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Store the exchange so the agent can learn from it
  await hindsight.retain({
    bankId,
    content: `User said: ${message}\nAssistant replied: ${assistantText}`,
  });

  return Response.json({ message: assistantText });
}
```

The key detail: `retain` happens after the response, not before. You want the full exchange — question and answer — stored together so the system can extract relational facts (the user asked about 482 visas, the assistant recommended X, the user later confirmed it worked).

## Observations and mental models in practice

After a few sessions, the admin UI shows observations like `"User is on a 485 Graduate visa, applied in March 2026"` or `"User prefers Python over JavaScript for scripting tasks."` These aren't raw chunks — they're synthesised beliefs the system built by reconciling multiple exchanges.

Mental models are more powerful. You can ask Hindsight to maintain a standing answer to something like `"What is this user's current job search status?"`. That answer updates in the background as new evidence comes in, and your app can read it without paying for a retrieval call each time:

```typescript
const model = await hindsight.getModel({
  bankId,
  question: "What is this user's current job search status?",
});
// model.answer is a cached, up-to-date synthesis
```

This is genuinely useful for dashboard summaries where you want to show personalised context at page load without hammering the LLM.

## What I'd build with this

**A job search coach that remembers.** Most AI job search tools give the same generic advice on every visit. With per-user memory banks, the assistant knows you already applied to Atlassian in October, that you got a first-round rejection, and that you've since upskilled on Kubernetes. The advice can be specific.

**A visa tracker with accumulated context.** The Gradland visa tools ask users to re-enter their situation every time. A memory layer that retains `"User submitted 189 EOI on 2026-09-04, points score 85"` and recalls it on every interaction is a step change in product quality.

**An interview prep tool with failure analysis.** Each mock interview gets retained. The system observes patterns — `"User consistently struggles with system design scope questions"` — and surfaces them without the user having to self-diagnose.

## My take

The part I find most credible is what Hindsight explicitly does not do: it doesn't pretend RAG is memory. Retrieving similar text is useful; building a coherent, updateable world model from accumulated evidence is different. I've hit the limits of the former often enough to care about the latter.

The Node.js client is thin and the Docker setup takes about two minutes. Worth running locally against your next AI feature before you default to `messages` history as a substitute for actual memory.

The managed cloud tier exists if you don't want to run Postgres yourself, but the self-hosted path is straightforward for anyone already running Supabase.

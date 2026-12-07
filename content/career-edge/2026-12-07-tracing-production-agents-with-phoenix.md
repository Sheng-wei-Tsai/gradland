---
title: "Tracing Production Agents with Phoenix: The Open-Source Side-Project Move"
date: "2026-12-07"
excerpt: "Most 485 candidates can ship an AI agent. Almost none can show what happens inside it at runtime. Phoenix is the open-source tool that changes that — and it only takes a weekend."
tags: ["Career Edge", "Eval-Driven Projects", "AI Engineering", "485 Visa"]
coverEmoji: "🔭"
pillar: "eval-driven-projects"
cross_link: "/learn"
visa_pathway: "485"
auto_generated: true
---

Arize Phoenix hit 12,600 GitHub stars with 1,400 forks as of this week ([github.com/Arize-ai/phoenix](https://github.com/Arize-ai/phoenix)). That's not a vanity stat — it's a signal that observability for AI agents is a solved problem now, and the AU market hasn't caught up to that yet.

If you're on a 485 and your GitHub has an agent project, you're in the same position as every other applicant who learned LangChain from a tutorial in 2024. The question AU tech leads now ask in technical screens isn't "can you build an agent?" — it's "how do you know what it's doing?" Tracing with Phoenix is the answer, and setting it up takes about 90 minutes.

This isn't a framework deep-dive. It's a concrete move: add observable traces to a side project, push it, and walk into a technical screen able to answer the production-readiness questions that filter out 70% of agent candidates.

## Why observability is the new agent differentiator

An agent without tracing is a black box. You run it, something happens, you get output. If the output is wrong, you read logs. If the logs are sparse, you add print statements and re-run. That's fine for a tutorial — it's not fine for a production discussion with a team that's been burned by an agent going off-rails in production.

Phoenix instruments your agents using OpenTelemetry-based traces ([github.com/Arize-ai/openinference](https://github.com/Arize-ai/openinference)). Every LLM call, tool invocation, retrieval step, and reasoning chain gets recorded as a span. Those spans compose into a trace — a complete timeline of one agent run, with inputs, outputs, latency, and token counts at every step.

The OpenInference project (Phoenix's instrumentation layer) ships about 48 packages across Python, TypeScript, Java, and Go ([github.com/Arize-ai/openinference](https://github.com/Arize-ai/openinference)). It supports Anthropic, OpenAI, LangChain, LlamaIndex, LangGraph, CrewAI, the Claude Agent SDK, Vercel AI SDK, and around 30 other frameworks and providers. If your agent uses one of those, adding traces is a one-line configuration change.

## Get Phoenix running locally (5 minutes)

You have two options. If you have `uv` installed (which you should):

```bash
uvx arize-phoenix serve
```

That starts Phoenix at `http://localhost:6006`. Or with Docker if you prefer a clean environment:

```bash
docker run -p 6006:6006 -p 4317:4317 -i -t arizephoenix/phoenix:latest
```

Port 6006 is the UI and the OTLP HTTP collector. Port 4317 is the OTLP gRPC collector ([arize.com/docs/phoenix/deployment/docker](https://arize.com/docs/phoenix/deployment/docker)). You'll point your app at one of those.

Open `http://localhost:6006`. You'll see an empty projects view. Leave it running in a terminal.

## Instrument your agent (Python)

For a Python agent calling OpenAI or Anthropic, install the OTEL layer and the relevant instrumentation:

```bash
pip install -U arize-phoenix-otel openinference-instrumentation-openai
# Or for Anthropic:
# pip install -U arize-phoenix-otel openinference-instrumentation-anthropic
```

Then add this to the top of your agent's entry point, before any LLM calls:

```python
from phoenix.otel import register

register(
    project_name="my-agent",
    protocol="http/protobuf",
    auto_instrument=True,
)
```

That's the entire configuration. `auto_instrument=True` tells Phoenix to scan your installed packages and instrument anything it recognises — OpenAI SDK, Anthropic SDK, LangChain, LlamaIndex, and so on. You don't wire up each one manually ([arize.com/docs/phoenix/quickstart](https://arize.com/docs/phoenix/quickstart)).

For LangChain or LangGraph, install the LangChain instrumentation instead:

```bash
pip install -U arize-phoenix-otel openinference-instrumentation-langchain
```

Same `register()` call. The auto-instrumentation detects LangChain and sets up spans for chains, tools, retrievers, and LLM calls automatically.

For TypeScript with the Vercel AI SDK or Anthropic SDK, the setup uses `@arizeai/phoenix-otel` and `@arizeai/openinference-instrumentation-openai` (or the Anthropic equivalent). The pattern mirrors the Python setup — register the OTEL provider before your first LLM call ([arize.com/docs/phoenix](https://arize.com/docs/phoenix)).

## What you see in the UI

Run your agent once after instrumenting it. Go to `http://localhost:6006`, click your project name, and open the Traces tab. You'll see one entry per agent run.

Click a trace. The waterfall view shows every span in the run as a horizontal bar. For a simple RAG agent that retrieves context then generates a response, you'll see something like:

```
chain: run_agent          [800ms total]
  ├── retriever: search   [120ms]
  │     input: "query text"
  │     output: 3 chunks
  ├── llm: Anthropic       [680ms]
  │     input: prompt + 3 chunks
  │     output: response text
  │     tokens: 847 prompt, 213 completion
  └── tool: format_output  [1ms]
```

Each span has the full input and output text, latency, token count, and any attributes you've tagged. The UI also shows evaluations when you add them — LLM-as-judge scores, hallucination checks, relevance scores — but that's optional. The traces alone are the portfolio move.

You can also tag spans with session IDs and user IDs, which matters for a multi-turn agent:

```python
from phoenix.otel import using_attributes

with using_attributes(
    session_id="session-abc123",
    user_id="user-456",
    metadata={"run_type": "evaluation"},
):
    result = run_agent(query)
```

Spans created inside that context block get those attributes in Phoenix, so you can filter traces by user or session in the UI ([arize.com/docs/phoenix](https://arize.com/docs/phoenix)).

## Turn your traces into a portfolio artifact

Here's the specific thing to do: take screenshots of three things in the Phoenix UI and put them in your project's README.

1. A full trace waterfall for a successful agent run — with latency at each step visible
2. A trace where the agent hit an error or a tool returned an unexpected result
3. The token count breakdown across a few runs (varies with query complexity)

A README that shows "here's what a successful run looks like internally, here's what a failure looks like, here's the latency profile" is not what any other candidate's AI project README looks like. It demonstrates that you understand production concerns, not just tutorial concerns.

The second portfolio move: deploy Phoenix on Railway or Render using the one-click options in the Phoenix docs, point your deployed agent at the hosted Phoenix instance, and add the Phoenix dashboard URL to your project README. You now have a live observable agent, not just code.

Phoenix also exposes a Remote MCP server at the `/mcp` endpoint ([github.com/Arize-ai/phoenix](https://github.com/Arize-ai/phoenix)). That lets Claude Code and Cursor query your traces directly — worth mentioning in a technical discussion if the interviewer uses either tool, because it signals you've thought about the developer experience around your project, not just the agent.

## What this means for the 485 pathway

The skills that show up in AU AI engineer job descriptions in late 2026 have shifted from "can build RAG" to "can operate AI systems in production." Observability is explicitly part of that — LangSmith is on AU job listings as a requirement, not a nice-to-have. Phoenix does the same thing as LangSmith (and more), is free, and runs anywhere.

For the ACS skills assessment, every project you submit is assessed on evidence of professional-level engineering work. A project with instrumented tracing, documented run behaviour, and a performance profile is fundamentally different from a project with a demo video and a "getting started" README. The assessors aren't AI experts — but they can read a README that includes latency graphs and a trace UI screenshot and see that the engineer thought about reliability.

For 186 nomination specifically: employers sponsoring 186 Direct Entry stream need to demonstrate to the Department of Home Affairs that the role requires genuine specialist skills that weren't available locally. If your role involves maintaining or operating production AI systems — not just building them — having demonstrable observability skills strengthens that specialist case. Nomination processing times and threshold changes affect this; keep across updates at [/visa-news](/visa-news).

The 485 to 186 path works best when you can show you're doing work that maps to a genuine skills shortage. "AI Engineering with production observability experience" is a more defensible specialist case than "built LLM apps."

## What to do this week

- **Clone or pick an existing agent project** — it doesn't need to be new. Add Phoenix instrumentation to it. `uvx arize-phoenix serve` and `register(auto_instrument=True)` is a 10-minute setup ([arize.com/docs/phoenix/quickstart](https://arize.com/docs/phoenix/quickstart)).
- **Run 5-10 test queries** and capture traces for each. Look at what actually varies — latency, token count, retrieval quality. If you see something unexpected, that's the most interesting thing to document.
- **Screenshot three traces** and add them to your project README with a one-paragraph explanation of what the trace shows. This is the differentiator.
- **Check the OpenInference package list** for your agent's framework at [github.com/Arize-ai/openinference](https://github.com/Arize-ai/openinference) — if it's on the list (and it almost certainly is), instrumentation is automatic.
- **If you're between projects**, start a new one with Phoenix wired up from day one. A well-traced small project beats an untraced complex one for portfolio purposes.

If you want to plan which skills to build in what order for the 485-to-186 path, [the Gradland learning tracker](/learn) can help you map this against AU roles you're targeting.

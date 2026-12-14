---
title: "Context Engineering: What the Interview Question Actually Tests"
date: "2026-12-14"
excerpt: "The term Karpathy coined in June 2025 is now a first-round filter in AU AI engineering screens. Here's the precise definition, the seven components, and how to structure a confident answer."
tags: ["Career Edge", "Fluency Without Debt", "AI Engineering", "485 Visa"]
coverEmoji: "🧩"
pillar: "fluency-without-debt"
cross_link: "/learn"
visa_pathway: "485"
auto_generated: true
---

The question shows up in different forms. Sometimes it's direct: "What does context engineering mean to you?" Sometimes it's embedded: "Walk me through how you'd design the context for a customer support agent." Either way, if you've been training on "prompt engineering" as a chatbot skill — tweaking phrasing until the output looks right — the question will catch you sideways.

Context engineering went from a niche phrase to a standard interview term in mid-2025. In June 2025, Andrej Karpathy wrote that in production LLM applications, the real discipline is "filling the context window with just the right information for the next step" — calling it both a science and an art ([simonwillison.net/2025/Jun/27/context-engineering](https://simonwillison.net/2025/Jun/27/context-engineering/)). Shopify CEO Tobi Lutke defined it as "the art of providing all the context for the task to be plausibly solvable by the LLM" ([simonwillison.net/2025/Jun/27/context-engineering](https://simonwillison.net/2025/Jun/27/context-engineering/)). Those two definitions circulated in every senior engineering Slack for months afterwards.

The timing hits 485 holders awkwardly. AU employers have rapidly expanded AI engineering roles, but the skills gap is real: Hays reports 60% of AU employees use AI regularly at work, while only 22% have had formal training in it ([hays.com.au/salary-guide](https://www.hays.com.au/salary-guide)). Candidates can describe "prompting," but not the architecture decisions behind what goes into a context window and why. The ones who can are getting filtered up.

## The problem in concrete terms

Here's the distinction that trips people up. Prompt engineering — in the way most people understand it — is about crafting the input text for a single call. Context engineering is about deciding everything that goes into the full context window: the system prompt, the history, the retrieved documents, the tool results, the intermediate reasoning, and the instructions about format. For a simple chatbot, the distinction barely matters. For a production agent running 50+ steps across a codebase or a customer support queue, it's the difference between a system that holds coherence and one that hallucinates at step 30.

Simon Willison, writing about the term's emergence ([simonwillison.net/2025/Jun/27/context-engineering](https://simonwillison.net/2025/Jun/27/context-engineering/)), made the point that "prompt engineering" had been misunderstood to mean typing into a chatbot. "Context engineering" is likely to carry its intended meaning — the full architecture of what an LLM receives — because the word "context" is specific in a way that "prompt" isn't.

The question appears most often in AU AI engineering screens when the role involves agents, RAG pipelines, or any multi-step LLM workflow. The interviewer isn't testing whether you know the word. They're testing whether you understand that context is a constrained resource you have to manage deliberately.

## The seven components Karpathy identified

Karpathy described context as built from seven distinct inputs ([simonwillison.net/2025/Jun/27/context-engineering](https://simonwillison.net/2025/Jun/27/context-engineering/)). Being able to name and explain each of these is what separates candidates who have read about context engineering from candidates who have shipped it.

1. **Task descriptions and explanations** — the system prompt. What the model is, what it's trying to do, what constraints apply. Keep these precise. Vague system prompts waste tokens and produce inconsistent behaviour.
2. **Few-shot examples** — input/output pairs that demonstrate the expected format and behaviour. Anthropic's prompting guide recommends 3–5 examples and suggests wrapping them in `<example>` tags to separate them from instructions ([platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)). The examples don't need to match the exact task — they need to demonstrate the expected output pattern.
3. **RAG (retrieval-augmented generation)** — documents retrieved based on the query and injected into context. The design questions: what retrieval algorithm, how many chunks, in what order, and how do you handle retrieval failures?
4. **Related data** — user profile, metadata, multimodal inputs. What you include shapes what the model can reason over. What you exclude shapes what it can't fabricate.
5. **Tools** — function schemas exposed to the model. The tool description is itself context; a poor description costs you correct tool selection in a multi-tool setup.
6. **State and history** — the conversation or agent history. For long-running agents, you can't fit the full history in a window. You have to decide what to keep, summarise, or discard.
7. **Compacting** — summarising older context to free up window space for new information. Lilian Weng's LLM agent overview calls this "condensing memories": turning many observations into higher-level summaries that guide future behaviour ([lilianweng.github.io/posts/2023-06-23-agent](https://lilianweng.github.io/posts/2023-06-23-agent/)).

If an interviewer asks you to "design the context for an agent," they want to hear you reason through which of these components apply, what the tradeoffs are (window cost vs completeness), and where the failure modes are.

## The named patterns behind the question

The interview question isn't a knowledge quiz — it's a system design question wearing context engineering's clothing. Anthropic's building-effective-agents guide describes several named patterns that map directly to context engineering decisions ([anthropic.com/research/building-effective-agents](https://www.anthropic.com/research/building-effective-agents)):

**Prompt chaining** means splitting a task into sequential calls where each call receives the previous output as context. The design decision: what to pass forward — the full output, a summary, or a specific field — and where to add programmatic gate checks between steps.

**Orchestrator-workers** means a central LLM delegates to specialist workers. The context decision: what does the orchestrator need to maintain between worker calls? What do the workers need to do their job without the full conversation history?

**Evaluator-optimizer** means one LLM generates and another critiques in a loop. Each has a distinct context — the generator has the task and prior attempts; the evaluator has the generation and the success criteria. These don't need to be the same.

The pattern that separates intermediate from senior candidates: explicitly discussing the **token budget**. Every component has a cost. Oversized RAG chunks slow the model and cost money. A system prompt that's 4,000 tokens for a task that needs 400 is technical debt. When you discuss context engineering in an interview, show that you think about what to include and what to leave out, not just what to add.

## A concrete answer structure for the interview

If the question is "walk me through how you'd design the context for a customer support agent," here's a structure that demonstrates production experience:

1. **Establish the system prompt first.** Define the agent's role, the brand tone, what it can and can't do. Keep it under 500 tokens unless there's a specific reason to go longer. Explain the trade-off aloud — a longer system prompt repeats on every call.
2. **Decide the retrieval strategy.** For support: embed the product knowledge base, retrieve the top 3–5 chunks most similar to the user's query, inject them before the user message. State why 3–5: enough for coverage, not so many that irrelevant chunks dilute the answer.
3. **Define history management.** Keep the last N turns in full; summarise anything older into a "case summary" if the conversation runs long. Decide N based on typical support conversation length, not an arbitrary default.
4. **Specify tool schemas precisely.** If the agent can query order status, the tool description should say "retrieves the current status and estimated delivery date for a given order ID" — not "gets order info." The description is context the model uses to decide when to call the tool.
5. **Plan for failure.** If retrieval returns nothing relevant, the context should tell the model what to do — escalate to a human, ask a clarifying question — not leave it to invent an answer.

That five-step structure shows you've built this in production, not just read about it. Each step names a real decision with a real tradeoff. That's what a senior engineer sounds like on this question.

## What this unlocks for the visa pathway

Context engineering fluency puts you into the AI engineering salary band rather than the general software engineering band for visa sponsorship purposes. ANZSCO 261313 (Software Engineer) with AI specialisation is the standard basis for 485 to 186 direct entry. The salary difference is material: Hays' Tech Talent Explorer data, as reported by Information Age in May 2026, puts the average AU AI Engineer at AUD $164,000, against $135,000 for a software developer — and $132,000 for an AI engineer in the UK ([ia.acs.org.au/article/2026/how-australia-s-tech-salaries-compare-to-the-world.html](https://ia.acs.org.au/article/2026/how-australia-s-tech-salaries-compare-to-the-world.html)).

That $164k average clears the Temporary Skilled Migration Income Threshold comfortably, which is the floor you need for a 186 employer-nomination application to proceed. It also means the roles that ask this question are typically the ones that sponsor.

For 190 state nomination, the differentiation matters at the ACS assessment stage. The technical competency component looks for evidence of production system design. A portfolio project demonstrating deliberate context engineering decisions — documented in a README, with explanations of what you included, excluded, and why — is a stronger evidence artefact than a generic RAG demo. It shows architectural judgment, not just implementation.

The 485 gives you two years of AU work experience to build that evidence. Each production system you ship where context engineering was a real design decision is a potential ACS competency example. Start documenting now.

Check [/visa-news](/visa-news) for current 190 state nomination rounds — technology role thresholds update quarterly.

## What to do this week

- **Learn the seven components by name.** Karpathy's list at [simonwillison.net/2025/Jun/27/context-engineering](https://simonwillison.net/2025/Jun/27/context-engineering/) is the reference. You should be able to name and explain each in under 30 seconds without looking.
- **Practice the customer support answer.** Set a 5-minute timer and talk through the five-step structure above without reading it. Do this until it's fluent. The pattern transfers to any domain — swap "support" for "code review agent" or "research assistant" and the structure still holds.
- **Audit an existing project.** Look at a system you've already built and examine every element in your system prompt. Ask: does this need to be here? What would break if it wasn't? This builds the judgment interviewers test.
- **Read Anthropic's building-effective-agents guide** at [anthropic.com/research/building-effective-agents](https://www.anthropic.com/research/building-effective-agents). The named patterns — prompt chaining, orchestrator-workers, evaluator-optimizer — are the vocabulary an interview uses once it moves past the definition question.
- **Head to [/learn](/learn)** for the AI engineering study path, which now includes a context engineering module with exercises that map to the ACS technical competency framework.

The question is in AU AI engineering first rounds regularly now. The candidates who answer it well aren't necessarily the most experienced — they're the ones who learned the vocabulary precisely, applied it to something they'd built, and can explain both the what and the why.

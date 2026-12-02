---
title: "LLM-as-judge: when it works, when it lies"
date: "2026-12-02"
excerpt: "GPT-4 agrees with human judges 85% of the time — but that number hides position bias, verbosity tricks, and catastrophic failures on maths questions. Know the failure modes before wiring one into production."
tags: ["Career Edge", "AI Evaluation", "485 Visa"]
coverEmoji: "⚖️"
pillar: "eval-driven-projects"
cross_link: "/learn"
visa_pathway: "485"
auto_generated: true
---

Round five of an AI engineer interview at a Sydney fintech. The tech lead leans forward: "Walk me through how you evaluated your LLM outputs." You say: "I used an LLM-as-judge — GPT-4 agreed with my manual labels about 85% of the time."

Good start. Then: "What would make that number misleading?"

If you can't answer that, you've lost the round. The 85% figure comes from a 2023 NeurIPS paper by Zheng et al. — the same paper that also contains three experiments showing exactly how a judge can give you false confidence. (https://arxiv.org/abs/2306.05685)

For 485 holders building AI portfolio projects to convert to a 186 or 190, an uncalibrated eval pipeline is worse than no eval: it looks rigorous from the outside while letting real failures through. Here's the full picture.

---

## The gap between "85% agreement" and trustworthy evals

The Zheng et al. paper introduced LLM-as-judge as a credible scalable alternative to human evaluation, running GPT-4 as a judge over MT-Bench — 80 multi-turn questions across writing, coding, reasoning, and maths. The headline finding: GPT-4 agreed with human preferences ~85% of the time, roughly matching human-to-human agreement of ~81–82%. (Source: https://arxiv.org/abs/2306.05685)

What most tutorials cite stops there. What they skip: the same paper ran controlled experiments on position bias, verbosity bias, and self-enhancement — and the numbers are stark enough to change how you structure any eval pipeline.

The LangChain team gave a concrete example of what goes wrong in production: a support agent told a customer they could return an item without mentioning the "unused items only" condition. The LLM judge marked the reply helpful. No one caught it until a reviewer spotted it in a spot-check. (Source: https://www.langchain.com/articles/llm-as-a-judge)

---

## The three failure modes, with numbers

**Position bias**

The Zheng paper tested this directly: given two near-identical answers, they swapped the order and re-ran the judge. Claude-v1 was only 23.8% consistent — meaning 75% of the time it changed its decision purely because the answer appeared in a different slot. GPT-3.5 was 50% biased toward the first response. Even GPT-4, the best judge in the study, was only 65% consistent when order was swapped. (Source: https://arxiv.org/abs/2306.05685, Table 2)

The fix is mechanical: evaluate each pair in both orders and only trust verdicts that hold both ways. If you're doing single-answer scoring rather than pairwise comparison, the bias is less acute, but the underlying prompt sensitivity remains.

**Verbosity bias**

The same paper ran a "repetitive list attack": they padded a mediocre answer with repetitive bullet points to make it look thorough. Claude-v1 and GPT-3.5 both failed this test 91.3% of the time — they preferred the padded answer over the better concise one. GPT-4 failed it 8.7% of the time. (Source: https://arxiv.org/abs/2306.05685, Table 3)

The practical consequence: if you don't explicitly penalise padding in your judge rubric, the model will learn to pad. Your judge will reward that behaviour. Braintrust's docs put it plainly: "length should never be rewarded unless it is explicitly tied to quality criteria." (Source: https://www.braintrust.dev/articles/what-is-llm-as-a-judge)

**Self-enhancement bias**

Judges tend to prefer outputs from their own model family. The Zheng paper found GPT-4's self-preference win rate was approximately 10% higher than humans'; Claude-v1's was approximately 25% higher. The authors note the effect wasn't conclusive given the data, but the signal is consistent enough to act on. (Source: https://arxiv.org/abs/2306.05685) The practical rule: don't use the same model that generated your outputs as the model that evaluates them.

---

## Where LLM-as-judge genuinely earns its place

None of the above means you shouldn't use LLM judges. It means you should use them where they're strong.

**Subjective criteria** — tone, clarity, helpfulness — are exactly what rule-based metrics miss. BLEU and ROUGE tell you if words match; they can't tell you if an answer sounds condescending or omits something important. An LLM judge can flag both.

**RAG evaluation** is the most widespread production use. The RAG Triad — context relevance, groundedness, answer relevance — maps cleanly onto LLM-judge prompts. A faithfulness judge breaks an answer into individual statements and checks each one against the retrieved context. If you haven't built this yet, the [earlier Career Edge piece on building a RAG eval suite in four hours](/career-edge/2026-07-07-public-rag-eval-suite-4-hours) has a working Python pipeline you can clone tonight.

**Regression gating** — running a judge over a fixed eval set before merging a prompt change — is worth knowing for interviews as much as for production. Braintrust's docs give a concrete example: a team sets a factuality threshold of 85%; a prompt change that drops the score to 78% blocks the merge. (Source: https://www.braintrust.dev/articles/what-is-llm-as-a-judge) That's LLM-as-judge behaving like a CI test — fast, cheap, and directly tied to quality.

---

## Where it lies to you

**Maths and exact computation.** The Zheng paper ran math grading experiments using a default judge prompt: 70% failure rate across 20 test comparisons. Using reference-guided prompting — providing the correct answer alongside the question — dropped the failure rate to 15%. (Source: https://arxiv.org/abs/2306.05685, Table 4) For any task where there is a provably correct answer, write a deterministic checker and use the judge only for the parts it can actually evaluate, like whether the explanation was clear.

**Factuality without reference context.** If you ask a judge "is this answer factually correct?" without providing the source documents, you're asking it to reason from internal knowledge — which it may not have for recent events, company-specific data, or anything niche. Braintrust's guidance is unambiguous: "providing source documents or expected answers as part of the judge prompt eliminates unreliable scoring." Without them, fluent hallucinations often score well. (Source: https://www.braintrust.dev/articles/what-is-llm-as-a-judge)

**Specialised domains** — medicine, law, finance — are where judges fail silently. A response that looks polished and confident can be materially wrong in a way a generalist judge can't detect. Reserve human review for any domain where stakes are high.

---

## Setting up a calibrated judge

Both LangSmith (`docs.langchain.com/langsmith/llm-as-judge`) and Braintrust (`braintrust.dev/docs/evaluate/llm-as-a-judge`) have LLM-as-judge evaluators. The platform matters less than the prompt structure. Here's a pattern that avoids the common traps:

```python
JUDGE_PROMPT = """
You are evaluating a customer support response.

[Criteria]
1. The answer must be factually grounded in the provided policy context.
2. The answer must NOT omit key conditions or exceptions from the policy.
3. Length is irrelevant — a one-sentence correct answer beats a paragraph with an omission.

[Policy context]
{context}

[Customer question]
{question}

[Agent response]
{answer}

Explain your reasoning in one sentence. Then score: 1 (passes both criteria) or 0 (fails either).
Reasoning:
Score:
"""
```

Three things make this better than "rate this answer 1–10":

1. **Explicit rubric** — "must NOT omit key conditions" is testable; "is helpful" is not.
2. **Reference provided** — the judge reasons against the actual policy, not its training data.
3. **Reasoning before score** — asking for a rationale first reduces the judge giving arbitrary scores that reverse under a re-run.

Before you trust any judge, calibrate it. Collect 30–50 human-labelled examples. Run the judge. Measure agreement. The LangChain team's guidance: track false passes and false failures separately — a false pass lets a bad answer reach a user; a false failure blocks a good one. Those two error modes have different costs depending on the product. (Source: https://www.langchain.com/articles/llm-as-a-judge)

The W&B guide recommends running at temperature 0 for consistency. For decisions near a threshold, run multiple times and average rather than trusting a single score. (Source: https://wandb.ai/site/articles/exploring-llm-as-a-judge/)

One more data point worth knowing: when GPT-4 disagreed with a human judge, the humans changed their own vote in 34% of cases after reading GPT-4's reasoning. (Source: https://arxiv.org/abs/2306.05685) The judge is often right when it looks wrong. When it flags something unexpected, read the rationale before dismissing it.

---

## What this unlocks for the visa pathway

LLM evaluation is now a named competency in AU AI engineering roles. Postings in Sydney and Melbourne explicitly list LLM-as-judge, eval datasets, and scoring against thresholds as requirements. The skill sits at the intersection of software engineering rigour — you're writing tests — and ML awareness — you understand what the metrics mean. That dual competency is exactly what the ACS assesses for ANZSCO pathways into AI and software engineering roles.

For 485 to 186 conversion, the lever is demonstrability. An employer needs to build a case that you fill a skills gap. A candidate who can walk through a live eval dashboard — here's my baseline, here's what changed when I swapped models, here's why the judge flagged those false passes — is easier to sponsor than a candidate who describes the experience verbally.

If your route is state nomination via 190, the ACS assessment for ICT specialist roles expects documented technical work. Public GitHub repos with eval pipelines count toward that evidence base. The [ACS assessment deep-dive](/career-edge/2026-07-09-acs-skills-assessment-what-assessors-check) has the specific evidence checklist if you're in that process.

---

## This week

- **Run the bias check:** Take a judge prompt you're already using. Evaluate the same answer pair in both orders. If the verdict changes, you have position bias — fix it before trusting any results from that eval.
- **Add a reference answer:** For every factuality check in your pipeline, add the source document or expected answer to the prompt. Remove any factuality judge that runs without it.
- **Pick a platform:** Create a free account on LangSmith or Braintrust and wire in one judge for a project you've already built. One working eval run is the goal, not a perfect setup.
- **Collect 30 human labels:** For the judge you're using most, label 30–50 examples yourself. Run the judge on them. If agreement is below 70%, the rubric needs work.
- **Document it:** Add an `evals/` directory to your portfolio repo with a one-paragraph README explaining what your judge measures and what its known blind spots are. That paragraph is what separates you in a technical code review.

---

[Gradland's learning paths →](/learn) organise AI engineering skills — evaluation, tracing, and production monitoring — in the order AU employers are asking about them in interviews and job descriptions.

For context on how eval skills feed into the ACS skills assessment for 485 → 190 state nomination, the [ACS assessment piece](/career-edge/2026-07-09-acs-skills-assessment-what-assessors-check) covers what assessors actually check and what evidence to prepare. For the full picture on how the AI engineering occupation sits on the Core Skills Occupation List and how the 485 → 186 path works, the [AI Engineering on the 2026 CSOL](/career-edge/2026-06-21-ai-engineering-csol-2026-485-to-186-path) piece has the detail.

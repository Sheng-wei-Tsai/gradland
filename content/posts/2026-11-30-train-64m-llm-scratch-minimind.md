---
title: "Training a 64M LLM from scratch: what MiniMind actually teaches you"
date: "2026-11-30"
excerpt: "MiniMind trains a modern 64M-parameter language model in about 2 hours on a consumer GPU. Here's why running it is worth your weekend."
tags: ["LLM", "Machine Learning", "PyTorch", "AI"]
coverEmoji: "🧠"
auto_generated: true
source_url: "https://github.com/jingyaogong/minimind"
---

If you're shipping AI features, you're calling into a black box. You understand the API surface — tokens in, tokens out — but not what's happening underneath. [MiniMind](https://github.com/jingyaogong/minimind), sitting at 73k stars and trending hard this week, is a good way to fix that. It's a full LLM training pipeline that runs on a 24 GB GPU and finishes in a couple of hours.

This isn't a research paper to admire. It's a codebase you can run today.

## What you're actually building

MiniMind trains a 64M-parameter decoder-only transformer from scratch — the same architectural family as the production models you're calling via API, just much smaller. The config follows the Qwen3 layout, which means it exports cleanly to llama.cpp, Ollama, and vLLM without any custom work.

The architecture uses a few techniques that show up everywhere in modern LLMs, and reading them in a small, clean codebase actually makes them stick:

**Grouped Query Attention (GQA):** 8 query heads share 4 KV heads. At inference time this shrinks the KV cache significantly. When you're debugging why a larger model is blowing through memory on a small VPS, this is usually part of the answer.

**SwiGLU activation:** The feed-forward layer uses a gated activation — SiLU multiplied by a linear branch — rather than plain ReLU. Modern models converge better from less data with this approach. It's why you see it everywhere now.

**RoPE positional encoding:** Position is encoded directly in the attention scores via rotation matrices rather than adding a learned vector. It extrapolates to longer sequences more naturally, which is why these models handle extended contexts better than the original transformer formulation.

There's also an MoE variant with 4 experts and top-1 routing — 198M parameters total, 64M active. If you've seen "sparse MoE" mentioned in model cards and wanted to actually understand the routing, this implementation is clean enough to read in an hour.

## The training pipeline

The full sequence:

```bash
cd trainer

# Step 1: pretrain on raw text — next-token prediction
python train_pretrain.py

# Step 2: supervised fine-tuning on chat + tool-call data
python train_full_sft.py

# Optional: preference alignment, reasoning, agentic RL
python train_dpo.py
```

Pretraining on the mini dataset takes about 1.2 hours on an RTX 3090. SFT is another 1.1 hours. Total cloud GPU cost if you're renting: roughly 3 RMB.

What's worth understanding here isn't the commands — it's what each stage does to the model's behaviour. After pretraining, it completes text. After SFT, it follows instructions. After DPO, it develops preferences. After GRPO, it can reason step-by-step. These are distinct capabilities stacked on top of each other, not one monolithic training run. When you're deciding whether to fine-tune your production model vs write better system prompts, it matters to have an intuition for which stage actually creates the behaviour you want.

The tool-calling implementation is also worth reading closely. It serialises OpenAI-style tool definitions into `<tool_call>` and `<tool_response>` segments in the conversation. The model learns to generate structured JSON inside those tags. When Claude's function calling isn't behaving the way you expect, understanding the training-time representation helps you reason about why.

## What I'd build with this

**A domain-specific visa assistant.** Australian immigration has a narrow vocabulary and repetitive question patterns. A 64M model fine-tuned on DIBP documentation and 482/485 visa forum posts would handle common questions accurately — and it runs locally with no API costs. For a career platform serving international tech graduates, the economics of that are genuinely attractive at scale.

**Codebase-specific code review.** Build a small labelled dataset from your git history: approved PRs as positive examples, reverted commits as negative. Fine-tune for style and correctness patterns specific to your TypeScript conventions. Not a replacement for Claude, but a cheap first-pass filter before the expensive call. At 64M params exported to llama.cpp, this runs on a VPS CPU.

**Edge-deployed content classification.** For spam detection, intent routing, or category labelling, a small model running inference on-device doesn't send user data to any external service and costs nothing per call. The model is poor at open-ended generation but surprisingly capable at constrained classification tasks.

## My take

The benchmarks are bad. MiniMind hallucinates constantly and scores near random on standard evals. That's not the point.

The point is that the pipeline is complete, the code is readable, and you can step through every component in a weekend. After running this, the gap between a 64M model and Claude doesn't feel like magic — it feels like dataset scale, alignment investment, and compute. Understanding that changes how you think about trade-offs in your own product: when to call the big model, when to fine-tune something small, when to run inference locally.

It's also worth knowing that 73,000 people apparently find this worth starring. The interest in understanding LLM internals hasn't peaked. If anything, as these models become load-bearing in more products, the demand for developers who actually understand them is going up.

If you have a spare weekend and a GPU, it's a good use of two hours.

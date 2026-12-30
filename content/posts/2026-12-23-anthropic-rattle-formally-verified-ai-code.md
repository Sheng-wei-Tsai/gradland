---
title: "Anthropic's Rattle: a Language Built for the Age of AI-Written Code"
date: "2026-12-23"
excerpt: "Anthropic just dropped Rattle — a Rust-like, formally-verified language designed from the ground up for a world where LLMs write most of your code. Here's why that matters."
tags: ["AI", "Programming Languages", "Formal Verification", "Anthropic"]
coverEmoji: "🔩"
auto_generated: true
source_url: "https://github.com/anthropics/rattle"
---

Anthropic released [Rattle](https://github.com/anthropics/rattle) this week — a research-preview programming language that picked up 31k stars in days. I've been poking at the README and design docs, and I think this is worth your attention even if you're not planning to write Rattle code anytime soon.

The core premise: as LLMs write more of our code, type-checking and test suites aren't enough. Rattle is built to let models (and humans) *prove* programs correct all the way down to the binary bytes running on the CPU.

## What Rattle actually is

Rattle is a Rust-like, dependently-typed language. "Dependently typed" means the type system can express properties about values — not just "this is a list of integers" but "this is a sorted list of non-negative integers with length ≥ 1." Violations aren't runtime errors; they're compile errors.

The design goals are ambitious:

- **End-to-end correctness** — from business logic down to memory layout and x86 machine code, with a formal model of the processor included in the repo
- **Fast compilation** — targeting 10x faster debug builds than Rust, under 100ms incremental
- **Self-hosting** — the backend is fully verified and competitive with LLVM O3

The repo ships the language compiler, a proof assistant called AnTT (the dependent type theory layer), and a formal x86/Linux model used to verify the generated machine code.

This is fundamentally different from TypeScript's structural types or Rust's borrow checker. Those catch a class of bugs. Rattle lets you *prove* the absence of an entire category of bugs.

## Why now, and why AI is the reason

The README is unusually explicit about the motivation:

> *"Our design of Rattle is intended to scale to large codebases and with increasing model intelligence, where smarter models can assist with mechanizing the proofs for increasingly complex implementations. We believe formal verification of programs is a critical technology for enabling the correct and secure development of software when LLMs write most code."*

That's a significant statement. Anthropic is essentially saying: future AI models will write the implementations, and Rattle lets a model *also write the proofs* that those implementations are correct.

Right now, the typical AI-assisted workflow is:
1. Ask the model to write code
2. Run the tests
3. Hope the tests cover what matters

That works for most web CRUD. It doesn't work for auth logic, payment flows, cryptography, or anything where a subtle off-by-one is a security hole rather than a UI glitch.

Rattle's bet is that dependent types give the model a structured, checkable way to express correctness — not just "here's the code" but "here's the code and here's the proof it does what you asked." The compiler rejects the proof if it's wrong.

## What the type theory looks like in practice

I can't give you real Rattle snippets yet — the research preview is light on worked examples — but the concept is clearest by contrast.

In TypeScript, you might type a JWT decode function as:

```typescript
function decodeJWT(token: string): { userId: string; exp: number } | null
```

That says nothing about *when* null is returned, what happens if `exp` is in the past, or whether `userId` is actually a valid UUID. All of that is implicit contract, enforced (at best) by unit tests.

In a dependently typed language, you'd express something closer to:

```
decode : (token : JWTString) -> Either ParseError (Payload p | p.exp > now)
```

The type itself encodes the postcondition. You can't write code that calls `decode` and forgets to handle the expired-token case — the compiler won't let you, because the type *is* the proof obligation.

That's the idea Rattle scales up to full programs, including their compiled output.

## What I'd build with this

**An AI-verified auth library.** Have Claude generate both the implementation and the Rattle proofs that session tokens can't be forged, tokens expire correctly, and privilege escalation paths don't exist. The proofs ship with the library, not just the tests.

**A Supabase RLS policy verifier.** RLS policies are notoriously tricky to reason about — row-level security bugs usually surface through penetration testing, not unit tests. A tool that formally models your policy DSL and proves that a given role *cannot* read rows they shouldn't would be genuinely useful. Rattle's x86 model approach suggests a path: model Postgres's policy evaluation semantics, then verify against them.

**An AI coding agent that closes the proof loop.** Instead of asking Claude to "write tests," ask it to "write the code and the Rattle proof that this function never reads uninitialised memory." The agent runs the compiler, reads the type errors, and iterates until the proof goes through. No human reviews the logic — the compiler does.

## My take

Rattle is a research preview, explicitly not production-ready and not accepting contributions yet. I'm not suggesting you rewrite your Next.js app in it.

What I am paying attention to: the design philosophy. Anthropic is building towards a world where AI agents don't just generate plausible-looking code — they generate *certified* code. The compiler becomes the trust layer, not human review.

For the AI-powered web apps I'm building now, that matters in the medium term. As the models get better at writing proofs, the gap between "AI wrote this, hopefully it's right" and "AI wrote this, the compiler verified it's right" closes. That changes the calculus on what you can safely delegate to an agent.

Worth watching. The [repo is public](https://github.com/anthropics/rattle) and the design docs in `rattle/README.md` are worth a read even if the syntax is unfamiliar.

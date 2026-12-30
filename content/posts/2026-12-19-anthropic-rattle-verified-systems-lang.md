---
title: "Anthropic Just Released a Formally Verified Systems Language"
date: "2026-12-19"
excerpt: "Rattle is Anthropic's research preview of a Rust-like language with end-to-end formal verification — built on the premise that when LLMs write most code, you need stronger correctness guarantees than tests alone."
tags: ["AI", "Systems Programming", "Formal Verification", "Rust"]
coverEmoji: "🔩"
auto_generated: true
source_url: "https://github.com/anthropics/rattle"
---

Anthropic dropped a research preview this week that's been quietly generating a lot of attention: **Rattle**, a Rust-like language with dependent types and end-to-end formal verification. Nearly 10,000 stars in days. No blog post, no launch announcement — just a GitHub repo with a README that makes a genuinely interesting argument.

The core thesis: *"Formal verification of programs is a critical technology for enabling the correct and secure development of software when LLMs write most code."*

That framing is worth sitting with. Anthropic isn't positioning this as a niche academic tool. They're saying that as AI-generated code becomes the norm, tests and type systems aren't enough. You need machine-checked proofs.

## What Rattle Actually Is

Rattle is a systems language in the Rust tradition — suitable for OS kernels, language runtimes, distributed systems. It compiles to fast x86 binaries through a verified backend that is competitive with LLVM O3.

The three big properties they're shooting for:

- **Correctness**: end-to-end verification, all the way from source to the bytes running on the processor. Memory safety by default, but it scales up to full functional correctness proofs.
- **Fast compilation**: 10x faster debug builds than Rust, with sub-100ms incremental builds.
- **Fast binaries**: as expressive as Rust for systems work.

The verification story is the novel part. Rattle functions take `requires` and `ensures` contracts written in AnTT, their own dependent type theory. Here's the canonical example from their README — a `Vec::at` method with no bounds check at runtime:

```rattle
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

The `unsafe` is there, but it's not scary — the contract forces every caller to *prove* the index is in bounds before the call compiles. The proof obligation is discharged at the call site, not by a runtime check that may or may not get hit in tests.

Their repo includes a formal model of x86 processors and Linux processes (in both Lean and AnTT), so when they say the compiler preserves program semantics all the way down, they mean it formally.

## The LLM Angle

The interesting bit isn't just that Rattle exists — it's why Anthropic built it now.

They're explicit about this: they designed Rattle to scale with model intelligence. As models get better, they can assist with mechanising the proofs for increasingly complex implementations. The contracts become an interface between human intent (what should this function do) and machine-verified correctness (here's proof it does it).

This is a different mental model from "AI writes tests". Tests give you coverage over cases you thought to enumerate. Contracts backed by formal proofs give you guarantees over all possible inputs.

If you're building something with Anthropic's API — say, an agent that takes automated actions on behalf of users — this starts to feel very relevant. An agent that calls a verified function knows exactly what it will and won't do.

## What I'd Build With This

**1. A verified session token library.** JWT signing and verification is security-critical, and the bugs are almost always about edge cases: missing checks for algorithm confusion, timing issues, claim validation order. With Rattle contracts, you could prove once that the verification function rejects all invalid tokens by construction, then call it from Node via FFI without worrying.

**2. Authoritative data transformations for a Supabase pipeline.** If you're ETL-ing data into Postgres, the transformation logic is usually untested at the boundary conditions. A Rattle module with proven-correct transformations, compiled to a shared library, would be a useful layer under a TypeScript orchestrator.

**3. A verified RLS policy evaluator.** Supabase's RLS is expressive but it's easy to write a policy that *looks* correct and isn't. A Rattle implementation of the access control logic, formally proven against a spec of your auth rules, would remove a whole class of security bugs from the picture.

## My Take

Rattle is marked as a research preview — not maintained, not accepting contributions, definitely not prod-ready. The README has a prominent warning that it hasn't been security audited.

But the framing is what matters here. Anthropic has made a bet that the future of software correctness runs through formal methods, not better tests, and they've built a language to explore that bet. If they're right, the tools we use to validate AI-generated code will look a lot more like theorem provers than test runners.

For anyone building AI-powered systems — which at this point is most of us — that's worth paying attention to.

Repo: [github.com/anthropics/rattle](https://github.com/anthropics/rattle)

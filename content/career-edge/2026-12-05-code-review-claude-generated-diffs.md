---
title: "Code Review When Half the Diff Came from Claude"
date: "2026-12-05"
excerpt: "Using Claude Code to accelerate output is fine. Shipping code you can't defend in a review is not. Here's the 15-minute pre-commit ritual that keeps you accountable for every line."
tags: ["Career Edge", "Fluency Without Debt", "Code Review", "485 Visa"]
coverEmoji: "🔍"
pillar: "fluency-without-debt"
cross_link: "/learn"
visa_pathway: "485"
auto_generated: true
---

44.7% of organisations already run AI-generated code in production, according to a Flux/Dimensional Research survey of 309 engineering leaders published in July 2026 ([itbrief.com.au](https://itbrief.com.au/story/ai-generated-code-is-in-production-at-44-7-of-firms)). GitLab's research on Australian DevOps practitioners found AI now generates more than one-third of code at the median team ([itbrief.com.au](https://itbrief.com.au/story/ai-code-is-creating-security-bottlenecks-for-australia-businesses)). That's a lot of code moving fast.

The problem is what's inside it. A CodeRabbit analysis of 470 open-source pull requests found AI-authored PRs averaged 10.83 issues each versus 6.45 for human-authored PRs — roughly 1.7 times more. XSS vulnerabilities appeared at 2.74 times the human rate ([theregister.com](https://www.theregister.com/2025/12/17/ai_code_bugs/)). Veracode's Spring 2026 analysis of more than 150 models across 80 coding tasks found only 55% produced secure code — meaning 45% introduced a known security flaw ([veracode.com](https://veracode.com/blog/spring-2026-genai-code-security)).

None of that is an argument to stop using Claude Code. It's an argument to review differently.

A TestMu AI survey published in November 2026 found that 81% of software teams have merged AI-written code they didn't fully understand, with the developer-specific figure sitting at 93% ([itbrief.com.au](https://itbrief.com.au/story/most-teams-merge-ai-code-they-do-not-fully-understand)). If you're on a 485 trying to build the technical reputation that leads to a 186 nomination, that number is a problem. Tech leads notice when someone doesn't own their own diff.

## The gap between generating and owning

When you submit a PR, every line is yours — to defend in code review, to explain in a system design conversation, to maintain when it breaks at 2am. Using Claude to write it doesn't change that contract.

What changes with AI-assisted development is volume and the nature of the unfamiliarity. The code often looks right: syntactically clean, plausible variable names, happy path working. The errors are subtler. Logic around state transitions, error propagation, and edge cases is exactly where AI-generated code fails more often than human code — CodeRabbit found 1.75 times more logic and correctness errors in AI PRs compared to human ones ([theregister.com](https://www.theregister.com/2025/12/17/ai_code_bugs/)).

The review ritual below closes that gap before you stage anything.

## Read the whole diff cold, before running it

This sounds obvious but most developers skip it. When you generate code with Claude, you've watched it stream. That preview biases you toward assuming it works. The fix: close the chat, open the diff in your editor, and read it like a reviewer who didn't write it.

Specific things to check in this pass:

1. **Every conditional branch.** Ask: what happens if this is `null`, if this list is empty, if this async call rejects? Claude handles the happy path and silently drops the error more often than human code does.
2. **Every new import or dependency.** A generated file might import a module that doesn't exist in your project, pin to a vulnerable version, or pull in a package you've never reviewed. Check `package.json` and run `npm audit --audit-level=moderate` after every generation session.
3. **Every hardcoded string.** Claude frequently hardcodes URLs, API endpoints, credentials-as-placeholders, and config values that belong in environment variables. Search the diff for `http://`, port numbers, and anything that looks like a token or key.
4. **Every place data crosses a trust boundary.** If the code handles user input, database output, or external API responses, it needs validation and sanitisation. AI-generated code is statistically more likely to pass untrusted input directly — XSS at 2.74 times the human rate is a data point, not a fluke ([theregister.com](https://www.theregister.com/2025/12/17/ai_code_bugs/)).

## Run the security checklist before tests

Tests pass and code still ships with security bugs. The CodeRabbit and Veracode data tell a consistent story: AI code looks functional but introduces security flaws at measurably higher rates. Test coverage is not a proxy for security. You need a manual pass.

For a Next.js / TypeScript codebase, here's what I check in order:

**Input validation.** Find every place user-controlled data enters the application. Is it validated against an allowlist or schema (e.g. Zod)? Or does it pass through raw?

**SQL and query injection.** Look at every dynamic value in any query builder or raw SQL. Parameterised queries only. No string concatenation.

**Authentication on new routes.** Claude frequently generates API routes without auth middleware. Check that every new route validates auth (session check, JWT verification, or your auth guard) before doing anything protected.

**Secrets in the diff.** Before staging, run:

```bash
git diff HEAD | grep -i 'key\|secret\|token\|password\|http://'
```

If anything matches, review each hit manually. It takes 30 seconds and has caught real problems.

**OWASP Top 10 as a mental checklist.** You don't need to memorise the list — keep a note with it and skim once per PR. For web applications, the highest-probability hits in AI-generated code are injection, broken auth, security misconfiguration, and XSS.

## Understand the logic before you defend it

This is the step that matters for technical conversations. When a senior engineer asks "what happens if two requests hit this endpoint simultaneously?" or "why does this function return early here?" — you need to be able to answer. Not because you wrote it, but because you reviewed it.

For every non-trivial function in the diff:

1. **Trace the state mutations.** What variables are modified, in what order? Is there a race condition if two calls run concurrently?
2. **Identify the invariants.** What must be true at the start and end of this function for it to be correct? Does the generated code actually maintain them?
3. **Write the commit message before you stage anything.** This is the forcing function. If you can't write a specific, accurate message describing what the code does and why, you don't understand it yet. Go back and read it again.

The commit-message discipline is worth emphasising. Vague messages like `fix: update user handler` are a signal — to a reviewer and to yourself — that you haven't understood the change. A message like `fix: reject empty display names before persisting to users table (previously allowed blank strings through validation)` proves you do. That's the level of ownership that AU tech leads look for when they're deciding whether someone is worth sponsoring.

## Make it a ritual, not a one-off

The Cortex 2026 Benchmark Report, cited by The Register, found that as AI-assisted development expanded, PRs per author rose 20% year-over-year, incidents per PR rose 23.5%, and change failure rates rose by roughly 30% ([theregister.com](https://www.theregister.com/2025/12/17/ai_code_bugs/)). Volume up, quality down. That's the trajectory when teams adopt AI generation without changing how they review.

The antidote is a consistent pre-commit ritual. For a typical feature PR, this takes 15 minutes:

1. `git diff HEAD --stat` — confirm scope matches intent (10 seconds)
2. Read the full diff cold in the editor — 5 minutes
3. Security checklist from the section above — 3 minutes
4. Write the commit message first — 2 minutes
5. `npm test` and `npm run check` — runs async while you do something else

The logic pass scales: simple CRUD functions need 30 seconds, state management or concurrency needs 15 minutes. Build the habit of spending that time proportionally to the risk of the code, not the size of the diff.

## What this means for the 485 to 186 pathway

An ACS skills assessment — the gateway to points-tested visas like the 190 — is submitted with evidence of your contributions: commit history, PRs, and project descriptions. Reviewers look for genuine authorship and technical depth, not just activity. A commit history of large AI-generated blobs with vague messages won't strengthen that application; a history of well-scoped, clearly-described changes will.

For employer-sponsored 186 Direct Entry, the question is whether your employer will make the sponsorship case. That case rests almost entirely on your technical reputation with the engineers who review your code. If a tech lead thinks your diffs are a black box you shipped without understanding, they won't advocate for you. If they've seen you consistently review, defend, and explain your work — they will.

The skills that signal 186-nomination readiness are the same skills that make AI code review non-negotiable: ownership of every line, ability to explain trade-offs, no gaps in accountability.

Keep track of changes to 186 and 482 processing times and nomination conditions at [/visa-news](/visa-news) — the Department of Home Affairs adjusts allocation settings mid-year more often than most people realise, and being caught by a processing backlog when you're close to nomination is an avoidable setback.

If you want to track which AI engineering competencies to build toward a sponsorship-track role in AU, the [Gradland learning tracker](/learn) lets you map skills against specific roles you're targeting.

## What to do this week

- **Before your next commit:** read the full diff cold, write the commit message before staging anything. If you can't write a specific message, you haven't understood the change yet.
- **Add a security grep to your pre-commit habit:** `git diff HEAD | grep -i 'key\|secret\|token\|password\|http://'` before every push. Flag every match for manual review.
- **Run `npm audit --audit-level=moderate`** after any session where Claude generated new imports or dependencies. Fix anything at moderate or above before merging.
- **Check one recent merged PR** where Claude wrote most of the code. Can you explain every non-trivial function? If not, that's the gap to close — go back and re-read it now, while the context is still warm.
- **Raise your commit message bar.** For the next two weeks, write every commit message as if a tech lead who didn't see you write the code will read it tomorrow. That's exactly the situation you'll be in for a 186 nomination reference.

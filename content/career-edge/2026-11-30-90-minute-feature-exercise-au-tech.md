---
title: "The 90-minute feature exercise: what AU tech leads actually grade"
date: "2026-11-30"
excerpt: "AU tech companies have published their grading criteria. Most candidates still fail by optimising for the wrong thing."
tags: ["Career Edge", "Interview Prep", "Technical Interview", "485 Visa"]
coverEmoji: "🏗️"
pillar: "interview-defence"
cross_link: "/learn"
visa_pathway: "485"
auto_generated: true
---

Three signals. That's what Canva's engineering hiring team is scoring when you're in a live feature-build exercise: engineering problem-solving, technical depth and ownership, and AI collaboration effectiveness. Senior engineer Karl Hörnlund [published the rubric in October 2025](https://www.canva.dev/blog/engineering/ai-interview-success/) — not buried in internal recruiter notes, right there on the engineering blog.

Most candidates still fail by optimising for the wrong thing.

The 90-minute feature exercise — where you're handed a brief, a codebase stub, and a countdown — has become a core technical screen at the AU companies worth targeting on a 485. The format varies: sometimes it's a take-home then a live walkthrough; sometimes it's pure live coding with AI tools allowed. The underlying question is the same: *can this person build something real, reason about trade-offs, and own what they've written?*

That's different from "did they finish all the requirements."

---

## What the rubric actually measures

Hörnlund is direct: "We're assessing your engineering capabilities enhanced by AI collaboration, not your AI skills in isolation."

The person watching you build is not scoring a checklist of features shipped. They're watching for three signals:

**Engineering problem-solving.** Do you clarify scope before touching the keyboard? Do you define what's explicitly out of scope? Strong candidates sketch the architecture first — even just a comment block — and name which edge cases they're parking. This signal comes before any code is written.

**Technical depth and ownership.** The specific phrase Hörnlund uses is that code should be "one that could be submitted as a pull request for peer review." Not code that runs. Code that could be reviewed. Clear naming, small functions, nothing that requires the interviewer to decode it.

**Ownership under questioning.** This is the signal that catches people. You can coast through the build phase. The walkthrough is where the gap shows. Can you explain *why* the code is shaped the way it is? Can you describe a trade-off you made and why? Can you say "I'd normally add X here but scoped it out because Y"?

An Atlassian interview guide at [coditioning.com](https://www.coditioning.com/blog/3903/atlassian-swe-coding-interview-code-design-craft) describes the same failure mode independently: "The interviewer needs to understand why you shaped the code this way." Not what it does. Why it's shaped that way.

---

## How to structure your 90 minutes

These aren't a magic formula. They're what a senior engineer does when actually building a feature — which is precisely the point.

**Minutes 1–10: Read the brief, clarify scope**

1. Read the entire brief before touching the keyboard.
2. Write your understanding of the requirements in plain English. In a live session, say them aloud: "So the core requirement is X, and you want me to handle Y but not Z — is that right?"
3. Ask one clarifying question. Even if you think you know the answer. It signals you reason about ambiguity rather than just executing instructions.
4. Name what's out of scope. "I'm going to skip pagination for now and handle the core read path first" is a senior move.

**Minutes 10–20: Plan before you code**

Sketch the data model and API surface as a comment block before writing a single function:

```typescript
// User: { id: string, email: string, role: 'admin' | 'member' }
// Post: { id: string, authorId: string, status: 'draft' | 'published' }
//
// Endpoints:
//   POST /posts          → create draft
//   GET  /posts/:id      → fetch post (auth required for drafts)
//   PATCH /posts/:id/publish → publish (author only)
//
// Out of scope: pagination, comments, file attachments
```

If the codebase already exists, open the existing code and match its conventions before writing anything new. The interviewer notices whether you read the codebase or ignore it.

**Minutes 20–65: Build the core path**

1. Get one complete happy-path case working end to end before adding error handling.
2. One function does one thing. If a function is doing two things, split it before moving on.
3. When you use AI for boilerplate, read every line before accepting it. Say it aloud: "The AI generated this fetch wrapper — let me check whether it handles the 404 case." That narration is a scoring signal in its own right.

**Minutes 65–80: Add error states**

You don't need to handle every edge case. But you need to *name* what you're not handling.

The [coditioning.com guide](https://www.coditioning.com/blog/3903/atlassian-swe-coding-interview-code-design-craft) lists ignoring invalid states as one of the clearest weak signals. The specific examples: permission checks, status transitions, duplicate operations. At minimum, add a comment: `// TODO: concurrent publish guard — optimistic lock in production`.

That comment tells the interviewer more than 20 lines of untested code.

**Minutes 80–90: Explain your decisions**

Walk through what you built in two minutes — not what it does, but why it's shaped this way:

1. Name one trade-off you made and why you made it.
2. Name one thing you'd change with more time.
3. Name one thing you deliberately left out.

This is the section that separates candidates who pass from candidates who get to "strong consider" and then convert an offer.

---

## The three anti-patterns Canva explicitly named

Hörnlund's post names three failure modes by name, which is rare and useful:

**AI Showcase.** Spending time demonstrating AI tool features rather than solving the problem. If you're 20 minutes into a 90-minute exercise and still refining your prompt chain rather than building, you're not showing engineering judgment — you're showing you don't know what matters.

**Feature Marathon.** Trying to implement as many requirements as possible, accepting AI output quickly to maximise apparent progress. Hörnlund is direct: "We'd rather see thoughtful problem-solving and quality code than a rushed feature list." If you submit 12 features with no error handling and no explanation of trade-offs, you're failing the rubric even when it looks like you're winning.

**Hands-Off.** Delegating too much to AI without demonstrating that you can reason through the implementation. If the interviewer asks why something is written a specific way and your answer is "that's what the AI suggested," the round is over.

The mental model Hörnlund uses is worth repeating: you're a senior engineer pair-programming with an AI, not an AI operator. The interviewer is watching the engineer.

---

## AI tools in the exercise

Some AU companies now run AI-assisted live coding as a default. If you're explicitly allowed to use AI during the exercise, the rubric doesn't change — it just surfaces your judgment faster.

Practical rules:

- Use AI for skeleton code and boilerplate, not design decisions. "Generate a TypeScript function that queries posts by user ID with a limit" — fine. "Design my data model" — not fine; that's your job.
- Read every line before accepting it. Spot something wrong? Say so out loud. "The AI is using `findFirst` here, but I want `findUnique` with an explicit `select` to avoid over-fetching — changing that now." That's a scoring moment.
- Never paste AI output you can't explain. If you can't explain a generated function in one sentence, delete it and write a simpler version you can defend.

The Canva post puts it plainly: they're assessing how you use AI, not whether you use it. The question is whether you stay in control.

---

## What this unlocks for the 485 → 186 path

Performing consistently well in feature-build interviews is what creates the sponsorship relationship that matters for PR.

The companies that run well-designed feature exercises — Canva, Atlassian, SEEK, the mid-size product companies in Sydney and Melbourne — tend to have the HR infrastructure to run a 482 and then 186 nomination properly. The companies that screen with a 10-minute HackerRank and a vibes interview often don't. Getting through a rigorous technical screen isn't incidental to your visa pathway; it filters you toward the employers who are actually capable of sponsoring you.

The 485 gives you time to be selective. Use it to target employers whose interview process signals they build real products with real engineers — not just ones that will hire you fastest.

If you're currently tracking applications and interview stages, the [Gradland dashboard](/dashboard) is worth using to map which companies reach the technical assessment and what their format looks like. Pattern recognition across your applications is its own form of interview prep.

For current state nomination thresholds and which roles qualify under 190, the [visa news feed](/visa-news) tracks updates from each state's migration agency as they publish them.

---

## What to do this week

- Read [Canva's engineering blog post](https://www.canva.dev/blog/engineering/ai-interview-success/) once — not to memorise it, but to internalise that the person reviewing your code is specifically watching for the Feature Marathon pattern.
- Run one timed mock exercise. Pick any CRUD feature (task tracker, link shortener, booking form), set a 60-minute timer, and practise the planning and explanation steps as if someone is watching. The narration is a skill you have to practise.
- For every piece of code you write in the exercise, ask: can I explain why it's shaped this way in one sentence? If not, refactor until you can.
- Review the [Atlassian coding interview guide at coditioning.com](https://www.coditioning.com/blog/3903/atlassian-swe-coding-interview-code-design-craft) for the signal list — specifically the failure modes section.
- Use [Gradland's interview prep tool](/interview-prep) to build a question bank for the AU tech stack you're targeting, including the walkthrough questions you'll face after the build.

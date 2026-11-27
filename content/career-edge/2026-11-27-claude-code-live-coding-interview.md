---
title: "Claude Code in a Live Coding Interview — How Not to Look Like a Fraud"
date: "2026-11-27"
excerpt: "A growing number of AU tech companies now expect you to use AI in coding rounds. Here's how to pass those rounds on the rubric they actually use — and how to survive the follow-up questions."
tags: ["Career Edge", "Interview Prep", "AI Tools", "485 Visa", "Fluency Without Debt"]
coverEmoji: "🤖"
pillar: "fluency-without-debt"
cross_link: "/interview-prep"
visa_pathway: "485"
auto_generated: true
---

Canva flipped their engineering hiring process in June 2025. For backend, ML, and frontend roles, the company replaced the traditional CS fundamentals screen with an AI-assisted coding round — and candidates are expected to bring their own tool. GitHub Copilot, Cursor, Claude. Your choice. ([SmartCompany AU](https://www.smartcompany.com.au/artificial-intelligence/canva-wants-ai-artificial-intelligence-interview-expectation/))

Their Head of Platforms, Simon Newton, put it plainly: LeetCode-style tests are "an outdated approach that no longer fits" how Canva's engineers actually work. Almost half of Canva's frontend and backend engineers are daily active users of an AI coding assistant, so testing candidates without one is testing for a skill set that doesn't match the job.

Atlassian runs a similar round — AI-enabled, 60 minutes, with the expectation that you're using the assistant to extend a real codebase.

Here's the uncomfortable flip side: most Australian tech companies still ban AI in interviews. Karat, an interview platform that runs technical screens for large employers, estimated that around 62% of organisations still prohibit AI in their technical interview rounds ([aicodinginterview.com](https://aicodinginterview.com/blog/companies-that-allow-ai-in-coding-interviews/)). The default assumption going into any AU tech interview is still: no AI unless told otherwise.

As a 485 holder, you're navigating both realities at once. You need to know when AI is allowed, how to perform confidently when it is, and what "looking like a fraud" actually means — because it's not about getting caught with an open tab. It's about generating code you can't explain.

## The actual fraud risk

"Looking like a fraud" in an AI-enabled coding round doesn't mean the interviewer catches you using Claude. It means you produce working code, then fall apart the moment they ask you to walk them through it.

The pattern Canva's interviewer guide explicitly warns against is accepting unchecked AI output at speed. Someone who prompts Claude once, pastes the result, and declares it done has shown one skill: they can type a prompt. What they haven't shown is engineering judgment, which is what sponsors need before they'll put their name on a 186 nomination.

Interviewers running AI-permitted rounds are specifically looking for three red flags:
- Code that materialises faster than the candidate can reason about it
- Silence or stumbling when asked "why did you structure it this way?"
- An inability to extend or debug the generated code when requirements shift mid-interview

The goal isn't to hide that you used AI. It's to use it in a way that demonstrates you would have been able to solve it yourself — the AI just got you there faster and with fewer typos.

## Step 1: Find out the round format before the first call

This is where most candidates leave points on the table. After you get a recruiter screen scheduled, reply with one question:

> "Could you let me know whether the technical rounds include any AI-assisted coding sessions? I want to make sure I have my dev environment ready beforehand."

This is a completely normal question in 2026. If the round is AI-enabled, the recruiter will confirm it and often share the company's prep guide. If AI is prohibited, you now know that going in — and you can practice in a no-tool environment for the two weeks before.

What you should not do: assume an unlabelled coding round allows AI, and find out you've been screen-sharing with an AI assistant for 20 minutes while the interviewer's notes read "disqualify."

## Step 2: Set up Claude Code before the interview

If the round is AI-enabled, the setup matters. You want zero friction when the clock starts.

**Local Claude Code config:**

```bash
# Install Claude Code if you haven't
npm install -g @anthropic-ai/claude-code

# Confirm it's running and authenticated before the interview date
claude --version
```

Before the session:
1. Open VS Code or your preferred editor and have the project structure ready to initialise
2. Confirm Claude Code is authenticated (not prompting for a key)
3. Turn off browser notifications, Slack, everything — Claude Code generates output in a terminal and you do not want to alt-tab away while screen-sharing
4. If the company uses a provided environment (HackerRank, CoderPad), check the day before that your preferred tool is accessible or whether you're restricted to their built-in assistant

**A short Claude Code warmup prompt structure for interviews:**

```
I'm working in [language]. The task is: [paste problem statement].

Before writing code, ask me any clarifying questions about edge cases, 
expected inputs, and constraints.
```

Starting this way does two things: it forces you to actually read the problem before generating, and it shows an interviewer watching your screen that you're driving the tool, not being driven by it.

## Step 3: Know exactly what the rubric grades

Canva has published its interview criteria, and it's the clearest signal of what AI-enabled AU tech interviews are actually measuring. The four things interviewers score on ([copilotinterview.com](https://copilotinterview.com/blog/does-canva-allow-ai-in-interviews), citing Canva's interviewer guide):

**1. When and how you use AI**
Not whether you use it — when and how. Using it immediately without thinking is as bad as not using it at all. The expected pattern: sketch an approach verbally, clarify requirements, then delegate specific, well-scoped subtasks to the AI.

**2. Breaking down intentionally ambiguous problems**
Canva's problems are designed to be vague enough that a single prompt to Claude cannot solve them. The candidate who fires a vague prompt and gets vague output has shown nothing. The candidate who asks two targeted questions of the interviewer, narrows scope, then writes a precise spec before prompting — that's the candidate who gets an offer.

**3. Technical soundness of your decisions**
The AI output is a first draft. What do you do with it? Good candidates check: Does this handle the edge cases I identified? Is there an off-by-one error on that loop? Does this approach scale if the data size increases 10x?

**4. Catching and fixing bugs in AI-generated code**
Claude will hallucinate. Claude will produce working code that doesn't meet an unstated requirement. Claude will suggest a library that doesn't exist in the pinned version of the dependency. Finding this in real-time — and fixing it without panicking — is the core of what makes an AI-fluent engineer worth sponsoring.

## Step 4: Handle the follow-up question

The most common follow-up in AI-enabled interviews: "Walk me through the logic of what you've got."

If you can't do this, nothing else matters. You could have passed every other criterion and this question ends it.

A clean approach:
1. **Don't reach for the tool.** Answer from your head. Even if the code is 70% AI-generated, you should have been reading and validating it throughout.
2. **Acknowledge where AI contributed.** "I used Claude to generate the initial structure here, then modified the loop condition because the original didn't handle the empty array case." This is not an admission of weakness — it's exactly the transparency the rubric values.
3. **If you don't know something in the code, say so and reason through it out loud.** "I'd need to check how this library handles unicode, but my expectation is..." is a better answer than silence or a prompt to Claude mid-explanation.

The worst thing you can do is regenerate the code while the interviewer is asking about it. That confirms you don't understand it.

## Step 5: When not to use AI (even when it's allowed)

Three patterns that consistently get marked down in AI-permitted rounds:

**Using AI for clarifying questions.** If the interviewer asks "what edge cases are you thinking about?", that answer should come from you, not from a prompt. Generating a list of edge cases via AI during a conversation looks exactly like what it is.

**Generating boilerplate as your first move.** `claude "write a React component for a login form"` before you've said a word to the interviewer signals you don't have an approach — you have a shortcut. Even in an AI round, articulate your plan first.

**Over-delegating on explanation.** When an interviewer says "can you extend this to handle concurrent requests?", that's a design question. Answer it. Then use the AI to implement what you've already decided. If you prompt first and explain second, the interviewer can't tell whether the design decision was yours.

## What this means for the 485 to 186 pathway

The companies doing 186 Employer Nomination Scheme sponsorship in AU tech — Atlassian, Canva, REA Group, Xero, Seek, the mid-sized product companies — are sponsoring people they expect to retain for at least two years. The sponsorship fee and legal overhead means the hiring manager is making a long bet.

The question they're implicitly answering in the technical interview is: will this person grow into someone we want to keep? A candidate who demonstrates genuine AI fluency — not AI dependency — is showing they can operate at the productivity level AU tech companies now expect from their IC engineers.

A candidate who gets caught on follow-up questions, or who clearly cannot work without the tool, signals something different: that the AI is doing the job, not the person.

The practical implication for your interview prep: practice the follow-up, not just the solve. Run mock sessions where someone asks you to explain generated code, change a requirement mid-solution, or extend a function without reaching for a prompt. That's the skill that converts a 485 to a sponsorship conversation.

---

If you're preparing for AU tech interviews right now, Gradland's [interview prep tool](/interview-prep) includes practice sessions structured around the AI-enabled coding rubric — with follow-up questions built in. Worth running through before your next recruiter screen.

The Australian government's privacy reform, effective December 2026, also adds a disclosure requirement for AI-driven hiring decisions. If you've been screened out without explanation, the APSC's [guidance on candidate use of AI in recruitment](https://www.apsc.gov.au/sites/default/files/2026-04/Principles%20for%20candidate%20use%20of%20AI%20in%20recruitment_accessible.pdf) is worth reading — it covers your rights when automated systems are part of the decision.

If your 485 is running short and you're assessing your sponsorship options, the [/visa-news](/visa-news) section has recent coverage of 482/186 processing times and state nomination updates.

## What to do this week

- **Email your next recruiter call prep note.** Add the AI format question: "Will any technical rounds be AI-assisted? I'd like to have my environment ready." Send it as a reply to the interview confirmation, not on the call.
- **Run one AI-assisted mock.** Take a medium-difficulty LeetCode problem, solve it with Claude Code, and immediately close the tool and explain your solution out loud for five minutes. If you stumble, you've found the gap.
- **Review the Canva rubric.** Even if you're not interviewing at Canva, their published criteria is the clearest public description of what AI-enabled rounds grade on. Read it at [copilotinterview.com/blog/does-canva-allow-ai-in-interviews](https://copilotinterview.com/blog/does-canva-allow-ai-in-interviews).
- **Ask your recruiter explicitly about AI policy.** For every company in your active pipeline, verify before the first technical screen. No assumption, no surprise.
- **Practice explaining generated code on demand.** Ask a friend or use Gradland's [interview prep](/interview-prep) tool to do five minutes of "explain this code" after every AI-assisted solve session. That's the rep most people skip — and the one that matters most.

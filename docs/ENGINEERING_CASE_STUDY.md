# Gradland — Engineering Case Study & Real Challenges Solved

> **Live Production App**: [https://gradland.au](https://gradland.au)  
> **Computer-in-Use Demo Video**: [`docs/demo/gradland-demo.mp4`](./demo/gradland-demo.mp4)  
> **Stack**: Next.js 16 (App Router, Turbopack) · TypeScript (strict) · Supabase PostgreSQL + RLS · Anthropic Claude + OpenAI GPT-4.1 + Gemini 2.5 · Stripe · Sentry · Vitest (**80 suites / 1,059 tests**) · Vercel

---

## 1. What Problem Does Gradland Solve?

International IT graduates entering the Australian tech market (subclass 485, 482 Skills in Demand, and 186/189/190 PR pathways) face a uniquely fragmented job hunt:

1. **Generic US-centric career tools fail in Australia**: US resume checkers penalise Australian spelling, ignore subclass 485/482 work-rights framing, and know nothing about the **Core Skills Income Threshold (CSIT A$76,515 for 2025–26)**.
2. **Scattered job boards & hidden sponsorship signals**: Junior and graduate IT roles are split across SEEK, LinkedIn, Adzuna, Jora, and direct company boards without clear visa-sponsorship or salary-compliance context.
3. **Unreliable AI feedback in production**: Early LLM wrappers suffered from truncated JSON responses, inconsistent grading, and prompt-injection vulnerability when parsing uploaded resumes.

**Gradland's Solution**: A unified Australian IT graduate career platform combining:
- **AI Resume Analyser** (calibrated to AU recruiters + backed by a 12-fixture automated eval suite),
- **Live AU IT Job Search** (aggregating JSearch, Adzuna, scraped AU boards & RSS),
- **485 → 482 Visa Journey & CSIT Salary Compliance Engine** (`lib/visa-rules.ts`),
- **AI Interview Prep, Cover Letter Generator & Australian Tech Market Intelligence** (`/au-insights`), and
- **Automated Daily Content Pipelines** (AI Digest, GitHub Hot, Visa News, Claude Code Skills).

---

## 2. System Architecture & Key Engineering Trade-Offs

```mermaid
flowchart LR
  User[AU IT Graduate Browser] --> Next[Next.js 16 App Router + next-intl]
  Next --> Auth[Supabase SSR Auth + PostgreSQL RLS]
  Next --> Gate[requireSubscription + Per-Endpoint Rate Limiter]
  Gate --> AI[Multi-Model AI Layer: Claude Sonnet 4.6 / GPT-4.1 / Gemini 2.5]
  Next --> Jobs[Live Job Aggregator: JSearch + Adzuna + Daily Scraper]
  Next --> Stripe[Stripe Checkout & Idempotent Webhooks]
  GH[GitHub Actions CI & Daily Crons] --> Evals[12-Fixture Resume Eval Suite + 1,059 Vitest Tests]
```

### Key Trade-Offs
- **Zero-Tailwind Semantic CSS Custom Properties (`app/globals.css`)**: Keeping every surface colour, border, and elevation in semantic CSS variables allowed evolving the entire visual identity from *Eastern Ink × Comic Panel* to *Modern Australian Editorial* (Sunlit Sandstone, Eucalyptus Teal & Outback Ochre) without touching 80+ component tests or introducing framework churn.
- **Multi-Provider AI Routing by Workload**: Claude Sonnet 4.6 handles high-stakes interactive analysis (resume & company briefs), GPT-4.1 / GPT-4.1-mini power streaming cover letters, diagrams, and interview prep, and Claude Haiku 4.5 runs low-cost daily automation pipelines.
- **Explicit Rate-Limiting & RLS Everywhere**: Every AI endpoint enforces `requireSubscription()` + `checkEndpointRateLimit()`, and client code strictly uses the anon key under PostgreSQL Row-Level Security.

---

## 3. Real Engineering Challenges Encountered & How I Solved Them

### Challenge 1: Truncated AI Resume JSON & Prompt-Injection PDFs
- **Symptom**: Uploading long or adversarial resumes occasionally caused truncated JSON output from the LLM or allowed embedded instructions in a PDF to inflate scores.
- **Fix**:
  - Raised `max_tokens` to `4096` and added strict runtime schema validation in `lib/resume-analyser.ts` & `app/api/resume-analyse/route.ts` (rejecting malformed output cleanly instead of persisting broken state or charging usage).
  - Built a **12-fixture automated Resume Analyser Eval Suite** (`evals/resume-analyser/cases.json` + synthetic PDF fixtures including `prompt-injection.pdf`, `keyword-stuffing.pdf`, `us-spelling.pdf`, `hospitality-only.pdf`) gated by GitHub Actions (`.github/workflows/eval-resume-analyser.yml`).
- **Verification**: Verified via `__tests__/lib/resume-analyser-evals.test.ts` and `__tests__/api/resume-analyse.test.ts`.

### Challenge 2: Silent Model Deprecations & Stale Visa Rules After 6 Months
- **Symptom**: Over 6 months, `gemini-1.5-flash` was retired by Google (causing `/api/learn/analyse` to fail in production), OpenAI released `gpt-4.1` / `gpt-4.1-mini` while API routes still called legacy `gpt-4o` / `gpt-4o-mini`, and Australia indexed the skilled visa floor from legacy TSMIT (`$73,150`) to **CSIT (`A$76,515`)** while two UI pages still showed the old 2025 figure.
- **Fix**: Audited all API routes and data files, upgraded `gemini-1.5-flash` → `gemini-2.5-flash`, `gpt-4o` → `gpt-4.1`, `gpt-4o-mini` → `gpt-4.1-mini`, and synchronised all visa UI guides with `lib/visa-rules.ts` (`CSIT_2025 = 76_515`).

### Challenge 3: Node 25/26 WebStorage Global Stub Breaking 1,059 Vitest Tests
- **Symptom**: Running `vitest run` locally on Node 26 failed across all 80 test files with `TypeError: Cannot read properties of undefined (reading 'clear')` in `vitest.setup.ts`.
- **Root Cause**: Node 25+ defines a global `localStorage` stub that throws/returns unusable methods unless `--localstorage-file` is passed, shadowing jsdom's `Storage`.
- **Fix**: Added a standards-compliant in-memory `Storage` shim in `vitest.setup.ts` whenever `typeof globalThis.localStorage?.clear !== 'function'`.
- **Outcome**: All **80 test files (1,059/1,059 tests)** now pass deterministically in **~5.2s** across both Node 20/22 CI and Node 26 macOS.

### Challenge 4: Re-Aligning Brand & UX to Australian Tech Expectations Without Regressions
- **Symptom**: The original "Eastern Ink × Comic Panel" theme (aged rice paper, Chinese night-market red glow, Yin-Yang toggle, 4px hard black comic shadows) felt visually misaligned with an Australian career platform targeting local hiring managers and grads.
- **Fix**: Redesigned the semantic token layer (`app/globals.css`), `ThemeToggle.tsx` (Sunlit AU Day ↔ Southern Cross Night), and `PublicHero.tsx` (Australian tech hubs strip, Southern Cross emblem, crisp 6-tool grid with CSIT/Live-Feed badges) following clean editorial design principles — zero visual noise, WCAG AA contrast, and 0 broken tests.

### Challenge 5: Protecting AI & Stripe Endpoints Against Abuse and Duplicate Webhooks
- **Symptom**: Unbounded AI endpoints create direct API billing risk, and Stripe retries webhook deliveries.
- **Fix**: Enforced `requireSubscription()` + `checkEndpointRateLimit()` on every AI route, verified Stripe webhook signatures, and implemented idempotent event deduplication (`stripe_events` table with graceful degradation verified in `app/api/stripe/webhook/route.test.ts`).

### Challenge 6: Lockfile Drift & Content Pipeline Failures Across Automated Daily Workflows
- **Symptom**: Automated workflows (`daily-posts`, `scrape-jobs`, `deploy`) broke whenever `package.json` drifted from `package-lock.json` or generated markdown had invalid frontmatter.
- **Fix**: Added a 0.6-second lockfile sync gate (`scripts/check-lockfile-sync.sh`), strict frontmatter schema validation (`scripts/validate-content.ts`), and an automated weekly workflow YAML/bash syntax test (`__tests__/scripts/audit-workflow.test.ts`).

---

## 4. Verification & Reproducibility

```bash
# Run all 80 Vitest suites (1,059 automated tests)
npm test

# Validate all markdown content frontmatter across content/
npm run validate:content

# Full pre-push quality gate (lockfile sync + npm audit + content gate + tests + Next.js build)
npm run check
```

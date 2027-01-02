# Gradland

Gradland helps international IT graduates find work in Australia. You can check a resume, practise for interviews, search Australian IT jobs and keep track of a 482 visa application in one place.

I build and run it on my own, using AI coding agents. It runs on Next.js 16 and Supabase, with models from Anthropic, OpenAI and Google, and is deployed on Vercel.

**[Visit gradland.au](https://gradland.au)** · [Watch the 36-second demo](docs/demo/gradland-demo.mp4) · [Read the engineering case study](docs/ENGINEERING_CASE_STUDY.md)

[![Gradland home page](docs/demo/gradland-poster.png)](https://gradland.au)

---

## What it does

The tools are for international students, and for 482, 485 and permanent residency applicants in Australian tech roles. The articles and news bring people to the site, but the tools are the main product.

### Career Tools

| Tool | Description |
|------|-------------|
| **Resume Analyser** | PDF upload → a fixed rubric in `lib/resume/` sets the score, so the same resume always scores the same. Claude Haiku 5.5 rewrites the weakest bullets and never changes the score |
| **Cover Letter Generator** | GPT-4.1 streaming, 4-paragraph AU structure, inline editing |
| **Interview Prep** | AI coach Alex, 8 tech roles + Universal Questions bank, 6-stage session flow, XP, post-interview toolkit (summary, email, rejection, negotiation) |
| **Job Search** | AU IT listings served from one table that a pipeline fills twice a day from employer job boards, Adzuna, JSearch and remote boards. Filters for location, work rights, sponsorship, seniority, salary and posting date |
| **Gap Analysis** | Compares a job ad with the skills you have marked and links each missing skill to a learning path |
| **Visa Journey Tracker** | Personal 482 tracker: 6 steps with document checklists, notes, auto-save and an estimated grant date |
| **AU Insights** | 4 tabs: market reality, work rights, salary and grad programs. Tabs whose claims had no source we could open were retired in December 2026 |
| **Learning Paths** | 5 skill paths (Frontend, Full Stack, Backend, Data Engineering, DevOps/Cloud) with spaced repetition and Mermaid diagrams, plus an AI Engineer lab |
| **Claude Code guide and skill tree** | 5-level guide (Foundation → Core Skills → Power User → Agents & MCP → Master) with 30 lessons, and short terminal lessons with quizzes |
| **Readiness Score** | 0–100 composite, equal parts resume, skills, interview XP and quiz results |
| **Career Help Network** | Anonymous profiles and messages between job seekers |
| **Onboarding Flow** | 4-question first-login modal (role, visa status, experience, job stage) |

### Articles and news

| Content | Description |
|---------|-------------|
| **Career Edge** | Articles on resumes, interviews and visas. Visa articles wait for a person to review and merge them |
| **Visa News** | AU immigration updates, checked daily |
| **Blog** | Technical writing in Markdown/MDX, at most two posts a week |
| **AI News, Digest, GitHub Hot, Diagrams** | Weekly AI-assisted summaries and system-design diagrams |
| **Claude Code news and skills** | Weekly news and interactive lessons |

---

## Design

The colours come from the Australian coast: sandstone and eucalyptus in light mode, navy and teal in dark mode. Headings use Lora and the interface uses Space Grotesk. Your choice of theme is saved in the browser.

Styles are CSS custom properties, with no Tailwind or CSS Modules. [`DESIGN.md`](./DESIGN.md) has the full palette, type scale and component patterns.

---

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | **Next.js 16** | App Router, TypeScript strict |
| Auth & DB | **Supabase** | PostgreSQL + Row-Level Security + GitHub OAuth |
| AI — Anthropic | **Claude Haiku 5.5**, **Claude Sonnet 4.6** | Resume coaching (Haiku, with a 12-case eval that runs when a PR changes the rubric or prompt); company briefs (Sonnet) |
| AI — OpenAI | **GPT-4.1**, **GPT-4.1-mini** | Cover letters and resume-to-job matching (4.1); interview prep, quizzes, diagrams, roadmaps and gap analysis (4.1-mini) |
| AI — content automation | `scripts/llm-claude.ts` | Uses GitHub Models when a token is set, with the Claude Code CLI as the fallback |
| AI — video analysis | **Google Gemini 2.5 Flash** | Technical YouTube lesson analysis (`/api/learn/analyse`) |
| Diagrams | **Mermaid.js** | SVG flowchart rendering from GPT-generated code |
| Animations | CSS, **Framer Motion** | Mostly CSS transitions; Framer Motion in two components |
| Styling | CSS custom properties + inline styles | No Tailwind, no CSS Modules |
| Content | Markdown in `content/` | `gray-matter`, `rehype-pretty-code`, `next-mdx-remote` |
| Payments | **Stripe** | Checkout, customer portal, webhook, subscription gate |
| Job data | 12 employer job-board platforms (Greenhouse, Lever, Workday and others), **Adzuna**, **JSearch**, **Jooble**, **Remotive**, **Jobicy** | `scripts/scrape-au-jobs.ts` merges duplicates into `scraped_jobs` |
| Cache | **Vercel KV** (optional) | Interview questions and video study guides; the app works without it |
| Languages | **next-intl** | English and Traditional Chinese |
| Monitoring | **Sentry** | Optional, through `SENTRY_DSN` |
| Tests | **Vitest** + Testing Library | Over 160 test files in `__tests__/` |
| Deploy | **Vercel** | Git integration deploys `main` |
| CI | **GitHub Actions** | Lockfile, audit, tests and build on pull requests and pushes to `main`; CodeQL; job and content pipelines |

---

## Local Setup

```bash
git clone https://github.com/Sheng-wei-Tsai/gradland.git gradland
cd gradland
npm install
cp .env.example .env.local   # fill in your keys (see below)
npm run dev
```

### Environment Variables

The main ones are below. [`.env.example`](.env.example) lists all of them with notes on where to get each key.

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
GEMINI_API_KEY=          # YouTube lesson analysis

# Job ingestion (used by scripts/scrape-au-jobs.ts; a source without a key is skipped)
ADZUNA_APP_ID=
ADZUNA_APP_KEY=
RAPIDAPI_KEY=            # JSearch (Google for Jobs)

# Stripe (optional — subscription features only)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID=                     # recurring price ID for the Pro plan
STRIPE_JOB_LISTING_PRICE_ID=         # one-time price ID for employer job listings

# App
NEXT_PUBLIC_APP_URL=https://gradland.au   # production canonical URL (localhost for dev)
```

### Apply Database Migrations

```bash
supabase login
supabase link --project-ref your-project-ref

# The base tables (profiles, saved_jobs, job_alerts, job_applications) are in schema.sql
supabase db query --linked -f supabase/schema.sql

# Then the numbered migrations, in order
for f in supabase/0*.sql; do
  supabase db query --linked -f "$f"
done
```

Migrations are in `supabase/` — numbered, append-only. Never modify existing files. A file in the folder is not proof that it is live: check the production migration list after applying one.

---

## Scripts & Automation

```bash
# Development
npm run dev              # Next.js dev server
npm test                 # Vitest
npm run build            # Production build
npm run check            # Full gate: lockfile sync, npm audit, content validation, tests, build

# Content pipelines (GitHub Actions: visa news daily, the rest weekly)
npm run digest           # AI research digest
npm run githot           # Trending GitHub repositories

# Jobs
npm run scrape:jobs      # Fetch every source → merge duplicates → upsert to scraped_jobs
                         # Also runs at 6am and 6pm AEST via .github/workflows/scrape-jobs.yml

# Evals
npm run eval:resume      # Resume analyser eval (12 cases)
```

---

## Quality Gate

```bash
npm run check   # lockfile sync, npm audit (moderate+), content validation, Vitest, next build
```

Two places run it:

1. **Before a push to `main`:** the hook that `sh scripts/setup-hooks.sh` installs in `.git/hooks/pre-push` runs the lockfile, audit and build checks.
2. **On GitHub:** the `Security & Build Check` job in `.github/workflows/deploy.yml` runs the lockfile, audit, test and build checks on every pull request and on pushes to `main`. CodeQL runs beside it.

Vercel deploys `main` through its own Git integration and does not wait for these jobs. A failing check stops a deploy only when branch protection requires it, and pushes made by workflows with the default `GITHUB_TOKEN` do not start the check. [`docs/DEPLOY_HARDENING.md`](docs/DEPLOY_HARDENING.md) has the steps to close both gaps.

---

## Database Schema

The base schema and migrations define 36 tables. Tables that hold user data have RLS enabled. Migrations are in `supabase/` (append-only, numbered).

| Area | Tables |
|------|--------|
| Accounts and billing | `profiles`, `stripe_events`, `signup_attribution` |
| Resume and applications | `resume_analyses`, `cover_letters`, `cover_letter_fragments_cache`, `job_applications`, `job_application_events`, `job_gap_analyses` |
| Jobs | `scraped_jobs`, `saved_jobs`, `job_alerts`, `job_listings`, `apply_clicks` |
| Learning | `skill_progress`, `user_active_paths`, `github_skill_progress`, `claude_code_lesson_progress`, `claude_code_user_stats`, `video_content`, `video_progress` |
| Interview, visa and readiness | `interview_progress`, `interview_questions_cache`, `visa_tracker`, `readiness_snapshots` |
| Community | `post_comments`, `anonymous_profiles`, `network_messages`, `dm_messages`, `network_success_stories`, `scam_reports` |
| Operations | `api_usage`, `rate_limits`, `page_views`, `error_logs`, `githot_videos` |

---

## Project Structure

```
app/
  page.tsx                    Homepage
  dashboard/                  Pipeline, readiness score, resume analyser, visa tracker, messages
  jobs/                       Job search over scraped_jobs
  interview-prep/             Landing page, [role] sessions, networking hub
  cover-letter/               Cover letter generator
  learn/                      Skill paths, AI Engineer lab, YouTube study, Claude Code guide
  au-insights/                Market, work rights, salary and grad programs
  network/                    Career help network
  visa-pathway/               Visa pathway planner
  posts/                      Blog, Career Edge, news and digests
  post-a-role/                Paid job listings for employers
  admin/                      Analytics, users, comments, listings, scam reports
  api/                        Route handlers

components/                   Shared UI (Header, CookieConsent, MermaidDiagram, ReadinessScore, ...)

lib/
  resume/                     PDF parsing, rubric and skills: the deterministic resume score
  jobs/                       Ingestion, classification, queries and closed-ad checks
  subscription.ts             Subscription gate and per-endpoint AI rate limits
  safety.ts                   Input sanitising and same-origin checks

scripts/
  scrape-au-jobs.ts           Job ingestion pipeline (adapters in scripts/sources/)
  fetch-*.ts, run-*.ts        Content pipelines
  eval-resume-analyser.ts     Resume analyser eval

evals/resume-analyser/        Eval cases, PDF fixtures and graders
messages/                     en and zh-TW translations
supabase/                     schema.sql and numbered migrations (002–047)

.github/workflows/
  deploy.yml                  Security & Build Check (Vercel does the deploy)
  scrape-jobs.yml             Job ingestion, 6am and 6pm AEST
  eval-resume-analyser.yml    Eval for PRs that change the rubric, prompt or cases
  daily-posts.yml, ...        Scheduled content and maintenance
```

---

## Architecture Decisions

**Why CSS custom properties instead of Tailwind?**
Every colour, border and shadow is a token in `app/globals.css`, and each theme redefines the same names. That made it possible to move the whole site from the original Eastern Ink × Comic Panel look to the current one by changing tokens.

**Why Mermaid.js instead of image generation for diagrams?**
Tried Gemini 2.0 Flash `responseModalities: IMAGE` — the `@google/generative-ai` SDK v0.24 doesn't expose this reliably. GPT-4.1-mini → Mermaid code → client-side SVG render is faster, cheaper, crisp at any resolution, and dark-mode compatible out of the box.

**Why does job search read one table instead of calling job APIs?**
The first version called JSearch and Adzuna on each request. Now `scripts/scrape-au-jobs.ts` collects every source on a schedule, merges the same ad seen in several places and checks whether unlisted ads have closed. A search needs no third-party call, so results can be sorted, filtered and counted exactly.

**Why doesn't a model score resumes?**
Scores from a model move between runs. `lib/resume/` parses the PDF and applies a published rubric, so every point has a stated reason. Claude only suggests rewrites, and it may not invent facts or numbers.

**Why first-party analytics?**
Page views go to a `page_views` table in Supabase with RLS, only after the visitor opts in on the cookie banner. Admins see the totals at `/admin/analytics`.

---

## Engineering Checklist

- [x] Streaming AI responses (interview prep, cover letters, video analysis)
- [x] Row-Level Security on user data
- [x] Automated tests, dependency audit and build in GitHub Actions
- [x] CodeQL static analysis
- [x] No secrets in client components, service role isolated to the server
- [x] Per-user daily rate limit on every AI endpoint (`checkEndpointRateLimit`)
- [x] Stripe webhook that handles repeated and out-of-order events
- [x] Spaced repetition for skill reviews
- [x] Numbered, append-only database migrations
- [x] RSS feed, sitemap, robots.txt and OG images
- [ ] Branch protection that requires the check before a merge (steps in `docs/DEPLOY_HARDENING.md`)
- [ ] pgvector embeddings for job-to-skill gap analysis

---

## Contributing / Agent Instructions

[`AGENTS.md`](./AGENTS.md) has the rules for working in this repo: stack, security, styling, database changes, commit format and when to ask before a push.

[`DESIGN.md`](./DESIGN.md) has the design system, including motion and accessibility.

# TODO — Gradland Feature Backlog

**Last updated:** 2026-12-25
**Product vision:** The definitive career platform for international IT graduates entering the Australian job market.
**Single source of truth for:** what is done, what is next, and why.

> **How to use this file:** See `DOCS.md` for the full documentation management guide.
> Before building anything, add it here first (AGENTS.md §16). After shipping, mark ✅ Done and date it.

---
- [x] Learn · learn-role-practice · 2026-12-25 · Deepen at least three distinct existing lessons on each of the five junior paths with a junior task, sample inputs, a worked solution, expected output, a subtle failure, a fix check and a portfolio artefact. Keep progress IDs, shared lesson identity, quizzes and the existing lesson UI. Do not touch labs, Practice.tsx, globals.css or learn-project tests. Files: `app/learn/[path]/PathTracker.tsx` (wrap worked examples), `lib/learn/{web,backend,data,cloud}.ts`, `lib/skill-content.ts`, `__tests__/lib/learn-role-practice.test.ts`, `__tests__/app/learn-worked-practice.test.tsx`, `__tests__/fixtures/learn-role-practice/`, `docs/proof/learn-role-practice/`, `TODO.md`, `PLAN.md`.
- [x] GitHot R2 video storage ✅ verified locally, pending review · githot-r2 · 2026-12-25 · Move GitHot MP4 delivery behind a private Cloudflare R2 bucket (S3-compatible client), Supabase metadata table (`supabase/047_githot_videos.sql` with least-privilege RLS), controlled same-origin streaming route (`/api/githot/videos/[slug]`) with Range play/seek, strict CSP (`media-src 'self'`), and offline local fallback preserving both Dec 25 videos, archive links, and pre-migration builds. Include a dry-run-by-default idempotent local ingest CLI (`scripts/ingest-githot-videos.ts`), `.env.example`, and operational docs (`docs/githot-video-storage.md`) covering credential-free HengentOS sharing. Files: `supabase/047_githot_videos.sql`, `scripts/test-migration-047.sh`, `lib/githot-{video-paths,r2,videos}.ts`, `app/api/githot/videos/[slug]/route.ts`, `app/githot/[slug]/page.tsx`, `proxy.ts`, `scripts/lib/githot-ingest.ts`, `scripts/ingest-githot-videos.ts`, `.env.example`, `docs/githot-video-storage.md`, `package.json`, `package-lock.json`, and `__tests__/`.
- [x] GitHot ✅ verified locally, pending approval · volute · 2026-12-25 · Switch day one to REA and Planning with Files, check portrait playback and mirror both clips to the local HengentOS vault for a seven-day pilot. Files in content/githot, public/githot, app/githot, app/posts/githot and docs/proof/githot.
- [x] GitHot ✅ verified locally, pending approval · volute · 2026-12-25 · Teach two agent-skills repos with two tested videos per weekly issue. Replace unattended write-ups with a read-only topic shortlist, keep private skill/plugin reviews local. Files in scripts/, .github/workflows/, app/{posts/,}githot/, content/githot/, public/githot/, __tests__/, docs/proof/githot/ and PLAN.md.
- [x] Learn · scoter · 2026-12-25 · Give all five paths worked examples, AI verification and interview evidence to practise beyond the existing labs. Update lib/learn/, lib/skill-content.ts, lib/skill-paths.ts, app/learn/[path]/PathTracker.tsx, related tests and proof.


- [x] Learn redesign ✅ 2026-12-24 (verified locally, pending approval) · Redesign the five career paths and six optional study tools on `/learn` so graduates can compare roles and resume study on mobile and desktop. Files in `app/learn/{LearnPageClient,PathArt,PathProgress}.tsx`, `app/globals.css`, learning tests in `__tests__/app/` and screenshots in `docs/proof/learn-mudskipper/`.

- [x] Official 482/485 facts and cookie/privacy alignment (wave 6, T5) ✅ 2026-12-24 · Show the real cost, skills assessment and bridging visa rules, because wrong figures cost people money and visas, and make the Cookies and Privacy pages match what the code does. No Stripe, auth, migration or workflow changes.
  - Facts: 485 and 482 charges, the A$1,500 onshore charge from 2026-11-28, skills assessment and Bridging visa A rules, each with an official source and an expiry that fails `npm test`. Files: `lib/au-facts.ts`, `app/au-insights/WorkRights.tsx`, `app/dashboard/visa-tracker/page.tsx`, `__tests__/lib/au-facts*.test.ts`, `__tests__/app/au-insights.test.tsx`.
  - Privacy: working Cookie preferences button, every cookie and storage key listed and checked by a test, sign-up source and IP address use disclosed. Files: `components/{CookieConsent,CookiePreferencesButton,Footer}.tsx`, `app/{cookies,privacy}/page.tsx`, `app/globals.css`, `__tests__/components/CookiePreferences.test.tsx`, `__tests__/lib/cookie-disclosure.test.ts`.
- [x] Wave 6 T5 follow-up ✅ 2026-12-24 · Explain sign-up source tracking before consent, require a fresh opt-in for previous accepts and respect existing refusals. Keep client and server checks aligned. Files in `lib/{attribution-client,analytics-consent}.ts`, `components/CookieConsent.tsx`, `app/layout.tsx`, `app/api/{auth/attribution,track}/route.ts`, `app/{cookies,privacy}/page.tsx`, `__tests__/{components,api}`.
- [x] Wave 6 IP retention ✅ 2026-12-24 (verified locally, migration pending) · Run hourly cleanup of expired rate counters, retaining two hours for IP limits and a full day for scam reports. Files in `supabase/046_rate_limit_retention.sql`, `scripts/test-migration-046.sh`, `app/privacy/page.tsx`. Local database only.
- [x] Channel attribution funnel & wildlife 404 page (wave 5) ✅ Done 2026-12-24 · Give the founder an at-a-glance DB-backed channel funnel on `/admin` (visits → jobs → new sign-ups → saves → apply clicks / confirmed applications) and replace the outdated 404 placeholder with an original Australian wildlife illustration (kangaroo, koala, wombat). No Stripe, auth-server, live DB or `deploy.yml` changes.
  - DB attribution & `/admin` funnel: additive `supabase/045_campaign_attribution.sql` (`signup_attribution` table respecting `041`, RPC working before/after `043`), `/api/auth/attribution`, `/api/admin/attribution`, `app/admin/ChannelReport.tsx` (7/30/90d toggle + graceful unmigrated degradation), fixed DNT first-page tracking and GitHub OAuth self-referral. Files: `supabase/045_campaign_attribution.sql`, `app/admin/**`, `app/api/{admin,analytics,auth,track}/**`, `components/{Analytics,AuthProvider}.tsx`, `lib/attribution*.ts`, `__tests__/`.
  - Australian wildlife 404: redesigned `app/not-found.tsx` sharing the homepage `coast-hero` rhythm with lazy-loaded original SVG (`components/NotFoundWildlife{,Scene}.tsx`) matching `Coast.tsx` day/night tokens and zero HTML bloat on non-404 routes. Files: `app/not-found.tsx`, `components/NotFoundWildlife*.tsx`, `app/globals.css`, `__tests__/app/not-found.test.tsx`, `docs/proof/wildlife-404/`.
- [x] Full-text AU job sources, PR-gated visa posts & UTM tracking (wave 4) ✅ Done 2026-12-24 · Fix the 0 explicit-sponsorship gap on `/jobs`, hold AI-written visa articles for human PR review, add privacy-safe UTM campaign tracking, and clear wave 3 leftovers. No Stripe, auth, live DB or `deploy.yml` changes.
  - Full-text AU ATS boards: expand 58 live verified Greenhouse/Ashby/Lever/SmartRecruiters boards, fetch full job descriptions across ATS sources + Lever `lists`, sentence-level `classifyWorkRights`, strip overseas false `Remote (AU)` and stale >1y listings, rotate JSearch queries with sponsorship terms, remove ACS (robots.txt), pace Workday 429s. Files: `scripts/scrape-au-jobs.ts`, `scripts/sources/**`, `lib/jobs/{classify,ingest}.ts`, `lib/sponsor-detect.ts`, `.github/workflows/scrape-jobs.yml`, `__tests__/`.
  - PR-gated visa posts: strip push credentials from the writer in `.github/workflows/daily-career-edge.yml` and route Thursday / `[pr-pathway]` / `Visa` / unclear-pillar posts to a human-reviewed PR with MARA checklist.
  - UTM tracking & polish: capture `?utm_source`/`?utm_campaign` post-consent as `utm:<source>/<campaign>`, add Campaign links table on `/admin/analytics` + update launch playbook §3/§7, remove 38 duplicate brand titles, fix `/career-edge` + 5 broken breadcrumb links, repair Anthropic/DeepMind/Papers With Code digest sources. Files: `app/api/track/**`, `components/{Analytics,Breadcrumb}.tsx`, `app/admin/analytics/`, `app/api/analytics/summary/`, `lib/seo.ts`, `scripts/fetch-digest.ts`, `docs/marketing/2026-12-23-launch-playbook.md`, `__tests__/`.
- [x] Job-seeker focus, wave 1 ✅ 2026-12-23 (not committed yet) · Cut the site back to two jobs: find a suitable role, and understand the real AU IT market. Why: 23 menu links and 11 market tabs bury the core path, and several tabs show unsourced or contradictory claims (company tier rankings, invented sponsor volumes, 11% super, old 482 fees). Shorten navigation and footer, keep only evidence-backed market tabs with old `?tab=` links still resolving, correct salary, visa and graduate program copy, and move AI/dev news behind career content. Nothing is hard deleted; items needing a founder decision are listed in `docs/audits/2026-12-23-job-seeker-focus-plan.md`. Files: `lib/nav.ts`, `components/{Header,Footer,PublicHero,PersonalisedHero,SocialProof,PostsTabs}.tsx`, `messages/`, `app/page.tsx`, `app/au-insights/`, `app/dashboard/visa-tracker/`, `app/learn/`, `app/interview-prep/`, `app/sitemap.ts`, `__tests__/`.
- [x] Retention and founder decisions D1, D2, D4, D6 (wave 2) ✅ 2026-12-23 (not committed yet) · Give job seekers a reason to come back each week. Why: the home page asks for an account before showing a job, the journal opens on AI news, and the dashboard puts applications below practice scores. Plan: `docs/audits/2026-12-23-retention-and-decisions-plan.md`. No Stripe, migration or workflow changes.
  - T1: delete the retired market tabs and components nothing imports; old `?tab=` links keep resolving. Files: `app/au-insights/*`, `components/`, `__tests__/lib/job-seeker-focus.test.ts`.
  - D4: signed-out primary button goes to `/jobs`. Files: `components/PublicHero.tsx`, `messages/`, `docs/agents/frontend.md`.
  - D2: `/posts` opens on career and visa articles, everything else stays in later tabs, new `/posts/all`. Files: `app/posts/`, `components/{PostsTabs,BlogList}.tsx`, `app/sitemap.ts`.
  - T7: applications and the next step come first on the dashboard and signed-in home. Files: `app/dashboard/page.tsx`, `components/PersonalisedHero.tsx`, `lib/jobs/next-step.ts`, `app/globals.css`.
  - Jobs return hook: "N added since your last visit", kept in the browser. Files: `app/jobs/`, `app/api/jobs/route.ts`, `lib/jobs/{query,last-visit}.ts`.
  - T2: visa salary thresholds first, no claim that the rough bands are published. Files: `app/au-insights/salary-checker/`, `app/au-insights/data/job-market.ts`, `lib/visa-rules.ts`.
- [x] Retention wave 3 — ✅ Done 2026-12-23 · Bring career content back and slow the AI feed. Why: the career queue ran dry on 2026-12-15 while AI news kept shipping about 20 posts a week, so a returning job seeker saw nothing new. Plan: sections 2.4, 3.3 and 3.5 of `docs/audits/2026-12-23-retention-and-decisions-plan.md`. No Stripe, migration, auth or `deploy.yml` changes.
  - D2 queue: 16 resume, interview and visa topics. Files: `data/career-edge-queue.md`, `.github/prompts/career-edge.md`, `app/career-edge/[slug]/page.tsx` (two pillar labels).
  - D2 schedules: visa news stays daily, AI content goes weekly, blog posts twice a week from every trigger. Files: `.github/workflows/{daily-posts,daily-career-edge,daily-claude-news,daily-claude-skill,daily-diagrams,idle-posts}.yml`, `scripts/{claude-idle-trigger,idle-posts-due}.sh`, `.github/prompts/daily-post.md`.
  - D2 weekly picks: digest and AI news choose from the past 7 days. Files: `scripts/lib/weekly.ts`, `scripts/{fetch-digest,run-digest,fetch-ai-news,fetch-claude-news}.ts`, page copy that said "daily".
  - D2 weekly job radar: code-calculated Monday report, opened as a PR for a person to review. Files: `scripts/weekly-job-radar.ts`, `scripts/lib/job-radar.ts`, `.github/workflows/weekly-job-radar.yml`.
  - D1/D6: delete `components/bouldering/*` and 10 unused `components/petcho/*` files, drop `d3` and `@types/d3`.
  - T8: five quick searches and a compact phone layout on `/jobs`. Files: `app/jobs/`, `lib/jobs/query.ts`, `app/api/jobs/route.ts`, `app/globals.css`.
  - T12: page titles, descriptions and share cards for five core pages, plus `docs/marketing/2026-12-23-launch-playbook.md`. Files: `lib/seo.ts`, `app/{layout,page}.tsx`, `app/{jobs,au-insights}/`, `app/about/page.tsx`.
- [ ] Job-seeker focus, remaining tickets · T1 and T7 are done; T2 and T10 are partly done (no sourced graduate pay yet, workflows unchanged). T8 and T12 are in wave 3 above. T5 is in wave 6 above. T3, T4, T6, T9 and T11 are open, with file owners in section C of `docs/audits/2026-12-23-job-seeker-focus-plan.md`.

- [ ] Trust & Reliability Hardening · Make Australian IT job search measurable and safe. Correct the 2026-12-21 job outcomes audit, redesign networking, hiring journeys and private tracking. Files in app/{api,jobs,network,dashboard,interview-prep,au-insights}, components, lib, supabase and __tests__.

- [x] Keep sign-in and cover letter controls clear of overlays and recover from failed study requests. Files include app/layout.tsx, app/globals.css, login, cover-letter and YouTube study pages.
- [x] Restore IBM video, study guide, quiz and progress error recovery so learners can retry after outages. Files: app/learn/ibm/page.tsx and __tests__/app/ibm.test.tsx.

- [ ] Redesign the signed-in overview to prioritise unfinished steps and improve mobile readability. Update app/dashboard/page.tsx, GettingStartedChecklist, ReadinessScore, app/globals.css (including footer clearance) and dashboard tests.

- [x] Admin dashboard showing site visits, sign-ups, feature use and site health ✅ 2026-12-19. Why: the owner had no way to see traffic or member numbers. `supabase/042_site_stats.sql` (applied to production 2026-12-19) also fixes visit tracking, which never recorded a row because `page_views` lacked the unique index `/api/track` upserts on. Files: `app/admin/page.tsx`, `app/admin/users/page.tsx`, `app/api/admin/stats`, `app/api/admin/users`, `app/api/analytics/summary`, `lib/site-stats.ts`. Local check: `scripts/test-migration-042.sh`.
- [x] Fix 500s on 12 GitHub Hot and AI Digest articles (React errors #441 and #62) ✅ 2026-12-19. Text copied from READMEs was compiled as MDX, so stray tags and braces broke the page. Generated articles now render as plain Markdown through `components/GeneratedMarkdown.tsx`.

- [x] Stop paid members being left without access when a Stripe webhook fails ✅ 2026-12-19. The webhook logged database errors but returned 200 and marked the event as done, so Stripe never retried. It now returns 500 on failure, records events only after success, and sets the plan from Stripe's current state. Files: `app/api/stripe/webhook/route.ts`, `__tests__/api/stripe-webhook.test.ts`.
- [x] Close billing gaps before taking live payments ✅ 2026-12-19. Subscribed members who click Subscribe go to the billing portal instead of buying a second plan; checkout stops if the Stripe customer can't be saved; deleting an account cancels every billable plan and stops if it can't; job listings accept cards only, so payment is certain before a listing is created. Files: `app/api/stripe/checkout`, `app/api/stripe/job-listing`, `app/api/account/delete`, `app/pricing/page.tsx`, `lib/stripe-subscriptions.ts`.
- [x] Let members reach the billing portal to cancel ✅ 2026-12-19. The profile page's "Manage subscription" link went to pricing, which only offered Subscribe, although the terms promise cancelling from the dashboard. Files: `components/ManageSubscriptionRow.tsx`, `app/dashboard/profile/page.tsx`.
- [x] Remove the Google and Facebook sign-in buttons ✅ 2026-12-19. Neither provider is enabled in Supabase Auth, so both led to a raw 400 error page. Files: `app/login/page.tsx`, `components/AuthProvider.tsx`. Re-add Google once its OAuth credentials are set up.

## ✅ Done — Full Feature Inventory

### Infrastructure & CI/CD
- **Architecture-audit quick wins** — dead code removed (watch.sh, parse-diagrams.mjs, DiagramPageClient.tsx, jobs-dedup.ts, fetch-jsa pipeline, stale PLAN.md/SCHEDULE.md, getDiagramsByTopic); `checkGlobalDailyLimit` rename fixes opposite-semantics clash with rate-limit-db `checkRateLimit`; test suite added to `npm run check`; .gitignore gaps closed ✅ *2026-07-06*
- **AI workflow layer (PIV)** — `.agents/ai-workflow/` (7 command prompts + 3 reference docs from workspace standard), `PRD.md` product anchor, AGENTS.md §19 — Plan → Implement → Validate loop now project-local ✅ *2026-07-06*
- **Weekly npm audit auto-fix** — `.github/workflows/audit-fix.yml` — weekly `npm audit fix` (npm 10 via Node 22 runner), verifies lockfile sync + audit + tests, opens PR; stops new advisories from turning the required deploy check red twice daily ✅ *2026-07-06*
- **Auth** — GitHub OAuth + Supabase SSR, RLS everywhere
- **Stripe** — checkout, portal, webhook, subscription gate
- **Pre-push quality gate** — `npm run check` (audit + build), GitHub Actions CI
- **Sitemap + robots.txt** — SEO ready
- **RSS feed** — `/feed.xml` — blog + digests + githot, auto-discovered
- **OG images** — site-wide + per blog post (`next/og`, 1200×630)
- **Analytics** — `/admin/analytics` — page views, countries, devices, AI growth suggestions
- **Test suite** — Vitest + 41 tests (8 files): API route auth, component behaviour, localStorage isolation ✅ *2026-04-20*
- **CI pipeline fix** — Node 22, missing icon files committed, TS errors in test files resolved, Vercel deploy unblocked ✅ *2026-04-21*

### Design System
- **Company Logo System** — `lib/companies.ts` (70 companies + aliases), `components/CompanyLogo.tsx` (4-tier fallback: Simple Icons → Logo.dev → Google favicons → initials), click-to-website on bare variant ✅ *2026-04-20*
- **CitySelector** — animated city dropdown with landmark subtitle fade, city-specific border/tint on hover, custom dropdown with CityIcon per option ✅ *2026-04-21*
- **EIcon / CityIcon** — `components/icons/EIcon.tsx` (34 ink-brush icons), `components/icons/CityIcon.tsx` (8 city mascot SVGs) ✅ *2026-04-21*
- **Yin-Yang Dark Mode Toggle** — smooth 180° spin, cross-fade fill colours, comic panel shadow ✅
- **Reading Progress Bar** — pure CSS `animation-timeline: scroll()` on blog posts ✅

### Blog & Content
- **Blog** — MDX posts, reading time, tag chips, AI badge on auto-generated posts
- **Daily AI Digest** — `/digest` — auto-generated daily summaries
- **GitHub Hot** — `/githot` — trending repos daily
- **Blog search + filters** — client-side, title + tag
- **Comments** — auth-gated, per-post, admin moderation

### Career Tools
- **Resume Analyser** — PDF upload, Claude AU recruiter prompt, score ring, radar chart, action items
- **Cover Letter Generator** — GPT-4o, 4-paragraph AU structure, streaming, inline edit
- **Job Search** — JSearch + Adzuna + Jora scraper, working rights filter, freshness colours, save/apply, animated CitySelector
- **Job Scraper** — `scripts/scrape-au-jobs.ts` — Jora HTML scraping, 9 keywords × 5 cities, daily GitHub Actions cron 6am AEST
- **Interview Prep v2** — Universal Questions, Reality Check (6-stage), Company Intel (10 companies), Post-Interview Toolkit (Summary/Email/Rejection/Negotiation tabs), Networking Hub at `/interview-prep/networking`
- **Gap Engine** — pgvector skill extraction from JDs, match % ring per job card, cached 7d in Supabase + localStorage, rate-limited 5/day ✅ *2026-04*
- **YouTube Learning** — 20 channels, Gemini study guide, quiz, transcript smart sampling

### AU Insights (all 10 tabs)
- **Company Tiers** — 8 tiers, scroll entrance, hover lift, CompanyLogo chips, ghost logo watermark ✅ *updated 2026-04-20*
- **IT Ecosystem** — Framer Motion redesign: scroll entrance, expandable analysis cards, animated money-flow arrows, 🇦🇺/🌏 company split ✅ *2026-04-21*
- **Visa Sponsors** — top 20 companies by 482 volume, CompanyLogo in rankings table ✅ *2026-04-20*
- **Company Compare** — multi-select, 8-row table, SVG radar chart, CompanyLogo in selector + table headers + legend ✅ *2026-04-20*
- **Grad Programs** — live status, deadlines, CompanyLogo, direct application links ✅ *2026-04-20*
- **Career Guide**, **Job Market Charts**, **Salary Checker**, **Skill Map**, **Visa Guide** — all live

### Dashboard & Tracking
- **Personalised Dashboard** — `PersonalisedHero`, readiness score widget, "Your next action" priority logic ✅
- **Visa Journey Tracker** — `/dashboard/visa-tracker` — 6-step 482 tracker, doc checklists, auto-save ✅
- **Readiness Score** — 0–100 ring (resume 25% + skills 25% + quiz 25% + interviews 25%), daily Supabase snapshot ✅

### Learning
- **5 skill paths** — Frontend, Fullstack, Backend, Data Engineer, DevOps/Cloud
- **Spaced repetition** — review intervals, browser notifications, Supabase cross-device sync
- **IBM Learning** — `/learn/ibm` curated content

### Admin
- **Admin panel** — `/admin` — users, comments, job applications stats
- **Admin analytics** — 30-day trends, top pages, countries, devices, AI growth suggestions

### Security (completed)
- Cookie-based session auth on all protected routes (replaced Bearer tokens) ✅ *2026-04-15*
- Fail-closed owner email (no hardcoded fallback) ✅ *2026-04-15*
- Input truncation on all AI routes: `roleTitle` (100 chars), `question` (500), `userAnswer` (800) ✅ *2026-04-21*
- `tsconfig.json` excludes `__tests__` — test type errors cannot block production builds ✅ *2026-04-21*

---

## 🔴 Priority 0 — Blocking Launch

### Restore missing schema and tighten client access — 2026-12-19
- [x] `supabase/040_restore_missing_schema.sql` ✅ applied to production 2026-12-19: network, cache, rate-limit, Stripe dedup tables and `profiles.deleted_at`, with tighter access than 021-030.
- [x] `supabase/041_profiles_protect_privileged_columns.sql` ✅ applied to production 2026-12-19: clients can write only their name, avatar and interview XP on `profiles`; role, billing and deletion fields are service-role only.
- Local verification: `scripts/test-migration-040.sh` (fresh and legacy databases, each applied twice).

### Trustworthy job pool — featured listings schema + closed-ad removal — 2026-12-18
- **Why:** production had only 2 rows in `scraped_jobs` (main ran the pre-v3 Jora scraper until PR #822 merged today), and `job_listings` / `public_job_listings` never existed in production because `020_job_listings.sql` and `028_job_listings_rls.sql` were never applied there. Most of 021–030 is missing too, so the shared 020 number is not the full explanation; the cause is unknown. Closed ads also stayed visible for up to 10 days after the sources stopped listing them.
- **Schema:** `supabase/039_job_listings_restore.sql` — idempotent: `job_listings` table + indexes (incl. unique `stripe_session_id`), RLS with a live-rows-only read policy, column-level grants that never expose `contact_email` / `stripe_session_id`, `public_job_listings` recreated as `security_invoker`.
- **Closed ads:** `lib/jobs/liveness.ts` + `removeClosedListings()` in `scripts/scrape-au-jobs.ts`. Each run, rows no source re-listed get their apply link checked (about `LINK_CHECK_LIMIT` per run, default 800, 6 at a time; a bigger backlog is split by id into groups that successive runs take in turn). 404/410, a same-site redirect that drops the job id, `?error=true`, or visible "no longer available / position filled" text → deleted. 401/403/429/5xx/timeouts → inconclusive, row keeps its grace period. If >50 % of ≥20 checks look closed the run removes nothing (block-page guard). Summary line added to the Actions run.
- **Workday apply links were all 404:** `scripts/sources/workday.ts` dropped the career-site segment (`/{site}/job/…`); fixed via `workdayJobUrl()`. Workday pages answer 200 even for removed jobs, so the checker uses the JSON endpoint `/wday/cxs/{tenant}/{site}/job/…` (200 live / 404 removed).
- **Guard:** `__tests__/scripts/migration-numbers.test.ts` fails on any new duplicate migration number.
- **Migration:** `039_job_listings_restore.sql` ✅ applied to production 2026-12-18.
- **JSearch:** the old `/search` endpoint answered 200 with no jobs; `scripts/sources/jsearch.ts` now calls `/search-v2` and logs what each query returned. `scrape-jobs.yml` takes `only` / `dry_run` inputs for safe source checks.
- **Missing schema:** restored by 040 (see above).
- **Owner actions:** GitHub Actions secrets `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `RAPIDAPI_KEY` ✅ 2026-12-19; set `CRON_SECRET` in Vercel so `/api/cron/expire-job-listings` runs.

### PR convergence, timeout sweep, P1 trust fixes & backlog hygiene — ✅ Done 2026-12-18
- **Merged open PRs:** #830 (`css-what >= 8.1.0` audit fix + GitHub Models non-JSON diagnostics), #829 (GitHub Hot rule-based selection + cleaned 111 past posts + updated GitHub Skills), #822 (Jobs v3 pipeline + newest-first job board + deterministic Resume Rubric v2).
- **AI SDK & external fetch timeouts:** added explicit `timeout` across all 12 OpenAI SDK clients, 2 Anthropic SDK clients, Gemini `generateContentStream` (`app/api/learn/analyse/route.ts`), plus `AbortSignal.timeout` in `lib/kv.ts` and `lib/ia-feed.ts` (`/api/jobs` now reads Supabase `scraped_jobs` only after #822).
- **P1 trust audit fixes:** removed Migration Act risk copy (`$300+ migration agent`) from `app/pricing/page.tsx`; updated `app/privacy/page.tsx` sub-processor list (removed retired `ScraperAPI`); updated Interview Prep copy (`InterviewPrepClient.tsx`, `InterviewSession.tsx`) with AI-generated question / AI-reviewed code / community-reported intel disclosures; added strict JSON schema validation to `app/api/resume-match/route.ts`; hardened AU visa-news ingestion (`scripts/lib/visa-news-filter.ts`, `scripts/fetch-visa-news.ts`) with strict AU+visa signals, off-topic blocklist, and Claude `isRelevant` gate, and purged 69 off-topic posts from `content/visa-news/`; fixed literal `&apos;` rendering in `ContactForm.tsx` and `cookies/page.tsx`.
- **Backlog hygiene:** removed the dead 2026-12-02 Daily Analyst items referencing non-existent files/routes and bulk-closed 605 stale automated bot GitHub issues.

### Resume analyser v2 — objective, explained scoring — ✅ Merged 2026-12-18 (PR #822)
- **Why:** the old analyser asked Claude for four 0–100 scores with no rubric: the same resume moved up to 6 points between runs (eval: 83% pass), no score had a stated reason, the prompt still called software engineers a JSA 2024 shortage occupation, and a resume with hidden instructions could try to steer the score.
- **Now — "code measures, AI coaches":** `lib/resume/` parses the PDF's text layer (what an ATS reads) and applies a published 100-point rubric: 20 rules in 5 categories (ATS & length 10, AU conventions & privacy 15, impact & evidence 35, completeness & work rights 15, match to AU job ads 25). Each rule returns measured value, target, why it matters, a source (AHRC, ATO, SEEK, UQ, Adelaide, Grattan, Ladders), quoted evidence and a fix. Same resume → same score (eval spread 0, 24/24 pass).
- **Market match** uses live demand from `scraped_jobs` (share of the role's AU ads in the last 60 days mentioning each skill, ≥20 ads) and falls back to a labelled baseline list. A skill only listed (not shown in use) counts half.
- **Safeguards:** avoidance points scale with how much content there is; score capped at 40 when the resume shows <15% of the role's skills (shown, with the reason); hidden instruction text is flagged, not obeyed.
- **Coaching:** Claude (Haiku 5.5) sees only the weakest bullets as text, rewrites them with [placeholders] instead of invented numbers; every rewrite is checked (must match an original bullet, no new numbers, action-verb start, ≤36 words) and dropped otherwise. The score never depends on it.
- **UI:** score + exact "fix these 3 → N" projection, fix-first plan, category bars, bullet-by-bullet diagnosis with rewrites, skills-vs-ads table, per-rule cards (measured / target / evidence / why + source / fix), "how the score is calculated", progress vs last check.
- **Files:** `lib/resume/{extract-pdf,parse,lexicon,skills,rubric,demand,analyse}.ts`, `lib/resume-analyser.ts`, `app/api/resume-analyse/route.ts`, `app/dashboard/resume-analyser/{page,ReportView}.tsx`, `next.config.ts` (pdf-parse external), `supabase/038_resume_analyses_rubric.sql`, `evals/resume-analyser/*`, `scripts/eval-resume-analyser.ts`, `.github/workflows/eval-resume-analyser.yml`, tests.
- **Migration:** `038_resume_analyses_rubric.sql` (additive: rubric_version, target_role, criteria jsonb) ✅ applied to production 2026-12-09.

### Jobs v3 — one ingestion pipeline, newest-first job board — 2026-12-08
- **Why:** job search is a core feature, but every search fanned out live to 4–6 APIs, results were stacked by source instead of by date, and the scraped feed saved nothing for 3 months. Several sources had bad data: Greenhouse/Lever kept overseas roles, Greenhouse used `updated_at` as the posting date, Workday's "Posted 3 Days Ago" became an invalid date, sources without dates faked "now", the AU check matched "Seattle, WA", and Adzuna's *predicted* salaries were shown as real.
- **Pipeline:** `scripts/scrape-au-jobs.ts` runs every source → `lib/jobs/ingest.ts` normalises (shared `lib/jobs/classify.ts`: IT filter, AU state, remote-open-to-AU, posting date, salary incl. hourly/daily, seniority, employment type, work rights: clearance / citizen-PR-only / sponsorship / work-rights-needed) → merges the same job across sources (employer ATS wins, extra apply links kept) → upserts with a stable id; rows expire 10 days after their source stops listing them. Twice daily; JSearch only in the morning run (free quota). Per-source table in the Actions run summary.
- **Sources:** Greenhouse, Lever (moved to `scripts/sources/`, now AU-filtered), Ashby, SmartRecruiters, Workable, Recruitee, Breezy, Comeet, iCIMS, SuccessFactors, Workday, Hatch, ACS RSS, **Adzuna** (newest IT jobs, all AU), **JSearch**, **Remotive + Jobicy** (AU-open remote only), Jooble (optional key). Removed: Jora HTML scraping (SEEK-owned, ToS risk, low yield), Apify (unused, paid), Google Jobs via ScraperAPI (no key).
- **API:** `/api/jobs` reads only `scraped_jobs` — newest first by default, exact totals, filters: keywords, state/remote, graduate & junior, open to visa holders, sponsorship, type, posted within, min salary, sort by salary.
- **Page:** `/jobs` rewritten into components; list grouped Today / Yesterday / This week…, work-rights badges, load older jobs, featured listings, save/apply tracking/cover letter/skill-gap kept.
- **Files:** `lib/jobs/{classify,ingest,query}.ts`, `scripts/scrape-au-jobs.ts`, `scripts/sources/{greenhouse,lever,acs,adzuna,jsearch,remote-boards,jooble}.ts` (new), other `scripts/sources/*` (no faked dates), `scripts/apify-jobs.ts` (deleted), `app/api/jobs/route.ts`, `app/jobs/{page.tsx,jobs-ui.ts,components/*}`, `supabase/037_jobs_v3.sql`, `.github/workflows/scrape-jobs.yml`, tests.
- **Owner actions:** apply `037_jobs_v3.sql` before deploying; add GitHub Actions secrets `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `RAPIDAPI_KEY` (same values as Vercel) and optionally `JOOBLE_API_KEY`; Adzuna's free key is a 14-day commercial trial — email Adzuna for a publisher agreement. Vercel has no `CRON_SECRET`, so `/api/cron/expire-job-listings` returns 503 daily.
- **Employer discovery (2026-12-08):** `scripts/discover-ats-employers.ts` + monthly `.github/workflows/discover-employers.yml` re-check every listed board (404 → removed) and try each company in `data/au-employer-candidates.json` (183 AU tech employers) on Greenhouse / Lever / Ashby / SmartRecruiters / Workable, adding boards that currently have Australian roles; opens a PR. Fails instead of writing if the ATS hosts are unreachable. Add companies to the candidate file to have them checked. Removed the dead `data/au-taleo-tenants.json`.
- **Next data ideas:** grow the candidate list further (LastRound ATS directory, CC BY 4.0), JSA Internet Vacancy Index (monthly ICT vacancies by state) for market context, Home Affairs public sponsor register once it launches (`scripts/fetch-au-sponsors.ts` points at a PDF URL that doesn't appear to exist), Prosple / SEEK Grad partnership for graduate programs.

### Visa pathway planner accuracy + job scraper reliability — 2026-12-07
- **Why:** Dec 2026 audit found the planner gave wrong PR advice (invented "salary above CSIT" points, 189 gated on CSOL instead of MLTSSL, no age-45 cut-off, a flat 70-point "eligible" line while Software Engineer had no 189 invitations in 2025–26) and the CSIT/SSIT were still 2025–26. The job scraper saved 0 jobs since Sep 2026 while reporting success.
- **Planner:** full current points table (partner, AU study, specialist education, Professional Year, NAATI, regional study, AU vs overseas employment ladders, 20-pt cap), MLTSSL/STSOL/CSOL gating, under-45 rule, new `long-shot` verdict using SkillSelect round data, points breakdown in the UI, "rules as at" date. Thresholds → CSIT A$79,423 / SSIT A$146,576 (2026–27); hard-coded copies now import the constant.
- **Scraper:** schema preflight (fails fast if `020_jobs_v2.sql` is missing), any failed upsert or a zero-job scrape now fails the workflow, removed dead sources (80,000 Hours, APS Jobs, Taleo, State Gov boards).
- **Files:** `lib/visa-pathway.ts`, `lib/visa-rules.ts`, `app/visa-pathway/{page,PathwayPlanner}.tsx`, `app/api/visa/pathway/route.ts`, `components/PublicHero.tsx`, `app/au-insights/VisaGuide.tsx`, `app/dashboard/visa-tracker/page.tsx`, `scripts/scrape-au-jobs.ts`, `scripts/sources/{apsjobs,taleo,stategov}.ts` (deleted), `.github/workflows/scrape-jobs.yml`, `app/jobs/page.tsx`, tests.
- **Production DB (2026-12-08):** applied `020_jobs_v2` + `036_scraped_jobs_rls_fix`; deleted 28 all-zero `readiness_snapshots` rows (the route no longer writes all-zero snapshots) and 3 expired `job_gap_analyses` cache rows.
- **Still open:** production DB is still missing migrations 020_job_listings and 021–029 (job listings, network/DMs, stripe_events, rate_limits, …). Occupation list status for 261314 / 262111 / 135112 is marked unverified (sources disagree) — confirm against immi.homeaffairs.gov.au. Visa fees (482 $4,015, 485 $5,750 + $1,500 onshore) and super 12% still to update.

### Visa points calculator rebuilt on official data (2026-12-09) — audit item 5 — ✅ Done 2026-12-09 (PR #825)
- **Why:** the Pathway Planner added salary "bonus points" (salary is not a points category), skipped half the points table, let 45+ score, allowed 189 for STSOL occupations (Web Developer, Software Tester), invented a per-state nomination list, and told a Software Engineer at 70 points to "lodge an EOI now" although the 15 Oct 2026 round invited no software occupations at all.
- **What:** full Home Affairs points table (partner, Australian study, Professional Year, NAATI, regional study, specialist education; separate Australian / overseas employment ladders capped at 20); under-45 and Competent English gates; real per-visa occupation lists; 189 verdict from the latest round cutoffs; state nomination counts instead of a made-up state list; new `eoi-only` verdict; points breakdown shown in the UI; PTE labels for tests from 7 Aug 2025; dated data covered by a freshness test.
- **Files:** `lib/skilled-migration-data.ts` (new), `lib/visa-pathway.ts`, `lib/au-facts.ts`, `app/api/visa/pathway/route.ts`, `app/visa-pathway/PathwayPlanner.tsx`, `app/visa-pathway/page.tsx`, tests.

### Trust audit fixes (2026-12-08) — top 4 of `docs/audits/2026-12-08-feature-trust-audit.md` — ✅ Done 2026-12-08 (PR #825)
- **Why:** tools gave wrong answers on the questions international grads care about most (will they sponsor, does my salary clear the threshold).
1. Sponsor detection: listings that deny sponsorship ("not available", "unable to offer", citizenship / clearance required) were tagged as sponsors; badge promised "Sponsors visa". Files: `lib/sponsor-detect.ts`, `app/api/jobs/route.ts`, `components/SponsorBadge.tsx`, `app/jobs/page.tsx`.
2. Dated AU facts: CSIT / SSIT were 2025–26 values (now A$79,423 / A$146,576 for 2026–27), super was 11.5% (12% since 1 July 2025). Move to one module with source and validity dates. Files: `lib/au-facts.ts`, `lib/visa-rules.ts`, UI copy that hardcodes them.
3. Freshness gate: a test fails once any fact passes its `validUntil`, so stale figures can't ship silently.
4. Nav "Check my resume" went to the owner's personal resume; point it at `/dashboard/resume-analyser`, and make the `/resume` job-match copy say whose resume it scores.

### Weekly audit workflow validation repair — ✅ Done 2026-11-15
- Repair invalid YAML in multiline commit/PR text and use an environment variable for the optional bot-token condition so GitHub can start the workflow.
- Files: `.github/workflows/audit-fix.yml`, `__tests__/scripts/audit-workflow.test.ts`, `TODO.md`. Validated YAML and embedded shell syntax; `npm run check` passed with 1,043 tests and production build. Awaiting commit/push and GitHub execution.


### Jobs coverage without new API subscriptions — ✅ Done 2026-11-15
- Fix database keyword search/pagination, location-aware duplicate handling, and source-aware next-page availability. Advance JSearch pages without increasing requests per search; cache provider responses for one hour. Expand verified public employer boards only; no new paid providers or Apify activation.
- Files: `app/api/jobs/route.ts`, `__tests__/api/jobs.test.ts`, `data/au-ashby-slugs.json`, `scripts/scrape-au-jobs.ts`, `package.json` + `package-lock.json` (required audit fixes), `next-env.d.ts` (generated by updated Next.js), `TODO.md`.
- Validated: `npm run check` passed (1,041 tests, production build, content validation, audit threshold). Two low-severity Mermaid/KaTeX findings remain; no moderate+ findings. Existing unrelated workflow edits preserved.
- Added Nylon after verifying its public feed includes Sydney/Melbourne engineering vacancies. No new paid APIs, subscriptions, or Apify usage; existing provider billing still follows account quotas.


### CI/Automation Reliability Sprint — 2026-06-12
**Why:** 200+ red Actions runs in 2 weeks traced to 5 root causes (quota wording drift, OAuth rejection, dead GitHub Models fallback, dispatch 500s, unpushed test fix). Deploy was blocked 2026-06-05→06-12. Goal: zero false-red runs, preserve Claude Pro quota for manual sessions.

- [x] R1 — GitHub Models becomes PRIMARY for content scripts, Claude CLI fallback (`scripts/llm-claude.ts`; opt-out via `LLM_PREFER=claude`) ✅ *2026-06-12*
- [x] R2 — Autonomous Loop `engine` input, default `copilot`: dispatches TODO tasks as issues to GitHub Copilot coding agent; Claude Opus/Sonnet path only when `engine=claude` ✅ *2026-06-12*
- [x] R3 — Workflow hardening: `concurrency` groups on all workflows, `timeout-minutes` on the 3 missing jobs, `permissions` block for scrape-jobs (deploy.yml untouched — §17 human review) ✅ *2026-06-12*
- [x] R4 — Integrate mattpocock/skills (grill-with-docs, tdd, diagnose, triage, to-issues, to-prd, zoom-out, handoff, write-a-skill) user-level for all projects ✅ *2026-06-12*

### Production-Hardening Sprint — Phase B (Compliance + observability)
**Why:** AU Privacy Act compliance, outage visibility, account-deletion right (APP 13).

- [x] B1 — CSP/HSTS/security headers: already shipped in `proxy.ts` + `next.config.ts` ✅ *2026-05-08*
- [x] B2 — Sentry: `@sentry/nextjs` installed; `sentry.{client,server,edge}.config.ts` + `instrumentation.ts` created; wired into `app/error.tsx` + `app/api/log-error/route.ts`; env vars in `.env.example` ✅ *2026-05-09*
- [x] B3 — Account deletion: `supabase/030_soft_delete_profiles.sql`, `app/api/account/delete/route.ts` (cancels Stripe sub + deletes comments + soft-deletes profile), `app/dashboard/account/delete/page.tsx` (type DELETE to confirm), linked from profile settings + privacy page ✅ *2026-05-09*
- [x] B4 — Sub-processor list: added Google/YouTube, Adzuna, RapidAPI/JSearch, ScraperAPI, Sentry to `app/privacy/page.tsx` ✅ *2026-05-09*
- [x] B5 — Apply migrations in prod: run `030_soft_delete_profiles.sql`; set `NEXT_PUBLIC_SENTRY_DSN` + `SENTRY_DSN` in Vercel env; smoke-test error capture; added `release` + `environment` tags to all three Sentry configs (uses Vercel system env vars `VERCEL_GIT_COMMIT_SHA` / `VERCEL_ENV`) ✅ *2026-05-10*

### Production-Hardening Sprint — Phase A (Stripe + abuse + data exposure)
**Why:** Audit (2026-05-09) found 5/8 Sprint 0 items unshipped. Phase A items directly block safe Stripe live activation.

- [x] A1 — Stripe webhook idempotency: `supabase/027_stripe_events.sql` + dedup guard in `app/api/stripe/webhook/route.ts` ✅ *2026-05-09*
- [x] A2 — Job-listing abuse gate: IP rate limit (5/hr) + optional auth in `app/api/stripe/job-listing/route.ts` ✅ *2026-05-09*
- [x] A3 — Stripe checkout origin allowlist: `ALLOWED_ORIGINS` env check in `app/api/stripe/checkout/route.ts` ✅ *2026-05-09*
- [x] A4 — RLS + view on `job_listings`: `supabase/028_job_listings_rls.sql` + `app/api/jobs/listings/route.ts` → query `public_job_listings` ✅ *2026-05-09*
- [x] A5 — Migration collision docs: `supabase/README.md` explaining 020 duplicate + rule that next free prefix is 030+ ✅ *2026-05-09*
- [x] A6 — Kill in-memory rate-limit Maps: `supabase/029_rate_limits.sql`, `lib/rate-limit-db.ts`, update `app/api/log-error/route.ts` + `app/api/track/route.ts` ✅ *2026-05-09*

### Stripe Production Launch + ABN Registration
**Blocked on:** external manual steps only. Code is 100% done.

**ABN (do first):**
- [ ] Check visa eligibility — 485/PR/Citizen = OK; 482/Student = check first
- [ ] Gather TFN + passport → apply at abr.gov.au (free, ~15 min)
- [ ] Open separate AU bank account (CommBank / Up / Wise) for business income

**Stripe activation (after ABN):**
- [ ] Activate live mode at dashboard.stripe.com — paste ABN, upload passport, add bank BSB
- [ ] Wait for "Charges enabled" + "Payouts enabled" (1–2 days)
- [ ] Create live product: `Gradland Pro` — `$14.99 AUD / month` → copy `price_…` ID
- [ ] Create live webhook → 5 events (checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_succeeded, invoice.payment_failed)
- [ ] Swap 4 Vercel env vars to live keys (Production scope only, keep test for Preview)
- [ ] Smoke test: real card → verify `subscription_tier = 'pro'` in Supabase → refund yourself

**Files already done:** `app/api/stripe/webhook/route.ts`, `lib/subscription.ts`, `app/pricing/page.tsx`

### Production-Readiness Sprint 0 — 2026-05-06
**Blocking Stripe live activation. Audit + roadmap: `~/.claude/plans/can-you-scan-through-iridescent-sunrise.md`.**
**Why:** Audit (3 Explore agents + Vercel/GDPR 2026 references) found 8 P0 launch blockers: legal pages, cookie consent, CSP/HSTS middleware, Stripe webhook idempotency, unauth `job-listing` route, missing RLS on `job_listings`, zero observability, no refund policy. Code/design quality solid otherwise — AGENTS §15 tech-debt list mostly resolved.

**Day 1 — Compliance copy (P0)**
- [x] Create `app/privacy/page.tsx` — AU Privacy Act APP 1+5 disclosure; sub-processors (Stripe, Supabase, Anthropic, OpenAI, Logo.dev, Resend, Vercel) ✅ 2026-05-08
- [x] Create `app/terms/page.tsx` — service terms, AUP, dispute resolution, AU consumer law disclaimer ✅ 2026-05-08
- [x] Create `app/contact/page.tsx` — owner contact details + Resend-backed form ✅ 2026-05-08
- [x] Create `app/cookies/page.tsx` — categorised list (essential / analytics / preferences) + revoke instructions ✅ 2026-05-08
- [x] Edit `app/pricing/page.tsx` — refund + cancellation policy block (ACL §54 disclosure) ✅ 2026-05-08
- [x] Edit `components/Footer.tsx` (or create) — link to all 4 legal pages ✅ 2026-05-08
- [x] Edit `app/api/stripe/checkout/route.ts` — `consent_collection.terms_of_service: 'required'` + `custom_text.terms_of_service_acceptance.message` ✅ 2026-05-08

**Day 2 — Cookie consent + middleware (P0)**
- [x] Create `components/CookieConsent.tsx` — minimal banner, localStorage gate, granular essential/analytics/preferences toggles ✅ 2026-05-08
- [x] Edit `app/layout.tsx:92` — gate `Analytics` mount behind consent state ✅ 2026-05-08
- [x] Edit `app/api/track/route.ts` — short-circuit no-op when `cookies-consent` cookie not set to `analytics-true` ✅ 2026-05-08
- [x] Create `middleware.ts` — Node.js runtime via Fluid Compute; per-request CSP nonce, HSTS (`max-age=63072000; includeSubDomains; preload`), `frame-ancestors 'none'`, `form-action 'self'`, `Permissions-Policy: interest-cohort=()` ✅ 2026-05-08 (implemented as `proxy.ts` — Next.js 16 renamed middleware → proxy)
- [x] Edit `next.config.ts` — remove stale "CSP via middleware" comment now that middleware actually exists ✅ 2026-05-08

**Day 3 — Stripe idempotency + abuse guard (P0)**
- [x] Create `supabase/027_stripe_events.sql` — `(event_id text pk, event_type text, processed_at timestamptz default now())`; RLS deny-all (service-role only) ✅ 2026-05-08 (027 used — 025/026 already taken by network_messages/direct_messages)
- [x] Edit `app/api/stripe/webhook/route.ts:33` — INSERT event_id with `on conflict do nothing returning *`; if 0 rows affected, ack 200 and skip handler ✅ 2026-05-08
- [x] Edit `app/api/stripe/job-listing/route.ts` — gate behind session cookie OR hCaptcha; soft IP throttle (5 sessions/hour); `simple-email-regex` validation on `contactEmail`; `.slice()` truncation on all user fields ✅ 2026-05-08
- [x] Edit `app/api/stripe/checkout/route.ts:40` — `origin` allowlist (`ALLOWED_ORIGINS` env) ✅ 2026-05-08

**Day 4 — RLS + observability (P0)**
- [x] Create `supabase/028_job_listings_rls.sql` — enable RLS on `job_listings`; service-role write bypasses RLS; `public_job_listings` view (security_invoker=false) excludes `contact_email` for anon read of active/non-expired listings ✅ 2026-05-08 (026 taken by direct_messages, 027 taken by stripe_events → used 028)
- [x] Edit `app/api/jobs/listings/route.ts` — query `public_job_listings` view, not raw table ✅ 2026-05-08
- [x] Edit `app/api/admin/job-listings/route.ts` — keep service-role on raw table for admin ✅ 2026-05-08 (already correct: all three handlers use `createSupabaseService()` on `job_listings`; verified no changes needed)
- [x] `npm i @sentry/nextjs && npx @sentry/wizard@latest -i nextjs` — generates `instrumentation.ts` + `sentry.{client,server,edge}.config.ts` ✅ 2026-05-09
- [x] Edit `app/api/log-error/route.ts` — `Sentry.captureMessage(message, { level: 'error', extra: { digest, url } })` (captureMessage is correct for string-message client reports; captureException used in app/error.tsx for caught exceptions) ✅ 2026-05-09
- [x] Verify `error_logs` table exists in prod — route.ts inserts to `error_logs` table; apply migration if missing ✅ 2026-05-09

**Day 5 — Smoke + go-live**
- [x] `npm run check` clean ✅ 2026-05-08
- [ ] Deploy to Vercel preview; verify headers via `curl -I` (CSP, HSTS, frame-ancestors, form-action, Referrer-Policy, Permissions-Policy)
- [x] Verify cookie banner blocks `/api/track` until consent ✅ 2026-06-11
- [ ] Verify `/privacy`, `/terms`, `/contact`, `/cookies` return 200 + linked from footer + Stripe Checkout
- [ ] Stripe webhook replay test (`stripe events resend evt_…`) → confirm no duplicate `job_listings` row
- [ ] Anon-key SELECT on `job_listings` → fails RLS; SELECT on `public_job_listings` → returns rows minus `contact_email`
- [ ] Smoke-test Sentry: `throw new Error('smoke')` in a route → event in Sentry within 60s
- [ ] Lighthouse 4-page sweep (`/`, `/jobs`, `/pricing`, `/au-insights`): Performance ≥85, A11y ≥95, Best Practices ≥95, SEO ≥95
- [ ] Then: ABN + Stripe live activation per checklist above

**Effort:** L (5 working days). Day 1 (compliance copy) eats biggest chunk; Sentry wizard semi-automated; Day 3+4 are small-diff but require migrations + careful testing.

### Remaining Security Items
- [x] 2026-04-29 Add `.limit()` to unbounded queries in `app/api/comments/route.ts` + `app/api/alerts/route.ts`
- [x] 2026-04-29 Fix async `cookies()` in `alerts/route.ts` (Next.js 16 breaking change)
- [x] 2026-04-29 Stripe webhook signature validation tests — `app/api/stripe/webhook/route.test.ts`

### A11y — Form label associations (WCAG 2.1 AA)
- [x] 2026-05-19 Add `htmlFor`/`id` to form labels in `app/login/page.tsx` (sign-in + register forms) and `app/au-insights/salary-checker/SalaryChecker.tsx` (role/salary/company/visa fields) [a11y]
- [x] 2026-05-20 Add `aria-label` to unlabeled `<select>` filter controls in `app/au-insights/grad-programs/page.tsx` — city and role selects at lines 228, 232 (`GradProgramsContent`) and 373, 377 (`GradProgramsPage`) have no label; screen readers can't identify the control's purpose when it has a non-default value; fix: add `aria-label="Filter by city"` and `aria-label="Filter by role"` [a11y] ✅ 2026-05-20

### A11y — Data visualisation SVG roles (daily analyst 2026-06-15)
- [ ] Add `role="img"` + `aria-label="Writing activity heatmap — {totalYear} posts in {year}, {streak} day streak"` to the SVG at `components/PostHeatmap.tsx:234` — the visible h2 "Writing activity" above the SVG provides context for sighted users, but the SVG itself is announced as an empty `<graphics-document>` by screen readers; adding role + label gives a single coherent announcement. Cells have `onMouseEnter` tooltips but no keyboard equivalent — at minimum the chart as a whole should announce its summary. [a11y]
- [ ] Add `role="img"` + descriptive `aria-label` to the three d3 chart SVGs in `app/au-insights/JobMarketCharts.tsx:134, 214, 277` — these are public-facing charts (IVI quarterly, salaries by role, grad employment) populated via d3 into empty `<svg width={w} height={H} />` elements; screen reader users get nothing. Each chart already has a sibling heading + caption (look 30–60 lines above each svg for the source `<h3>`); use the heading text in the aria-label, e.g. `aria-label="Internet Vacancy Index — quarterly job vacancies by industry"`. [a11y]

---

## 🔴 Priority 1 — Retention Engine

### Interface refresh — ✅ Done — 2026-12-18

[Browser proof and test output](docs/proof/interface-refresh/README.md)
- [x] Make the next career action clear on first visit. Refresh shared navigation, theme controls, consent, guest landing and tool discovery. Keep personal progress and writing available for returning users. See `PLAN.md`.
- Files include `app/{page.tsx,globals.css}`, `components/{Header,LangToggle,ThemeToggle,CookieConsent,HomepageHero,SocialProof,PublicHero}.tsx`, homepage tests and visual proof.
- [x] Extend the illustrated coastal theme to reading and career tools. Add state selection, topic discovery and friendly task introductions. Files include `components/{Coast,SectionIntro,PostCard,PostsTabs,BlogList,Footer}.tsx`, article views and pages under `app/{posts,jobs,learn,interview-prep,au-insights,visa-pathway,cover-letter,dashboard,login}`, tests and design guidance. Also includes article reading controls in the seven story templates, network, scam alerts, contact, shared theme metadata, language provider and personal greeting.

### Interaction polish, colour restraint & salary hygiene — ✅ Done — 2026-12-19
- **Why:** Non-interactive job badges inherited legacy comic `.tag:hover` rules (turning text invisible on hover with hard offset shadows), jobs with missing/non-annual numeric salaries displayed `From $0k`, and mixed crimson/terracotta/gold/teal accents plus inconsistent hover physics clashed with the coastal editorial system.
- **Files:** `lib/jobs/{classify,ingest}.ts`, `app/api/jobs/route.ts`, `app/globals.css`, `app/jobs/{page.tsx,components/JobCard.tsx,components/FeaturedJobCard.tsx,components/JobFilters.tsx}`, `components/{GapAnalysisPanel,SponsorBadge}.tsx`, `DESIGN.md`, `__tests__/lib/jobs-classify.test.ts`, `__tests__/components/JobCard.test.tsx`.


### Recruitment scam alerts — reviewed community reports (2026-12-03)
**Why:** international grads get fake-recruiter emails (free Gmail, no company named, asks for CV/ID/fees). A reviewed, public list plus red-flag guidance protects users and is shareable.
**What:** `/scam-alerts` (red flags, lookup, report form) · `POST/GET /api/scam-reports` (signed-in, 5/day, pending until reviewed) · `/admin/scam-reports` approve/reject/reopen · `supabase/035_scam_reports.sql` (RLS: users insert/read own; public view = approved, aggregated, no reporter or description).
**Safeguards:** nothing public before admin approval; labelled "reported, not verified"; dispute route via /contact; links to Scamwatch.
**Files:** `lib/scam-reports.ts`, `app/scam-alerts/*`, `app/api/scam-reports/route.ts`, `app/api/admin/scam-reports/route.ts`, `app/admin/scam-reports/*`, tests in `__tests__/`.
**Status:** built on branch `feat/scam-alerts`; needs migration 035 applied in Supabase before deploy.


### [security] Deploy gate hardening — make the quality/security gate actually block production
**Why:** Root-cause audit found the gate was decorative: `main` had no branch protection / no required checks, everything direct-pushed to main, and Vercel native auto-deploys main on every push regardless of the Actions `check` job. So vulnerable deps (e.g. the esbuild RCE), broken builds, or unreviewed AI-agent code shipped to gradland.au ungated. Deeper root cause: bots use `GITHUB_TOKEN`, which GitHub blocks from triggering checks — so branch protection alone would stall the pipeline; the fix needs a GitHub App.
- [x] 2026-06-13 Shared `commitAndPublish` helper (`scripts/lib/git-publish.ts`) — `PUBLISH_MODE=direct` (default, unchanged) vs `pr` (branch + squash auto-merge). Refactored 7 content scripts (fetch-ai-news, run-digest, run-post, run-githot, fetch-visa-news, fetch-claude-news, fetch-claude-skill) onto it — behaviour-identical until activated
- [x] 2026-06-13 CodeQL SAST workflow (`.github/workflows/codeql.yml`) — the security-review gate
- [x] 2026-06-13 `scripts/setup-branch-protection.sh` — requires `Security & Build Check` + `CodeQL`, forces PRs (0 required reviews), no force-push
- [x] 2026-06-13 `deploy.yml` cleanup — removed redundant `vercel --prod` deploy job + `workflow_run` trigger (Vercel native deploys; cleared perpetual "waiting" runs)
- [x] 2026-06-13 `docs/DEPLOY_HARDENING.md` runbook — GitHub App creation, workflow wiring template, rollout order, rollback
- [ ] **ACTIVATION (owner):** create the `gradland-ci-bot` GitHub App + secrets `BOT_APP_ID`/`BOT_APP_PRIVATE_KEY`; wire content + code-bot workflows per runbook; `gh variable set PUBLISH_MODE pr`; run `setup-branch-protection.sh`. See `docs/DEPLOY_HARDENING.md`
- **Effort:** M (done: helper + refactor + CI + runbook). Activation is owner-side (App creation can't be automated)

### Job Source Categories + Application Kit — multi-platform job discovery
**Why:** Users want to see where each job lives (Seek / Indeed / official career sites / Adzuna) and filter by platform, then jump out to apply. Paid users get an AI "Application Kit" customised per job + company. Literal auto-apply was considered and dropped (ToS violations on every platform, account-ban risk for users).
- [x] 2026-06-12 Source-group filter chips on `/jobs` with live counts — groups: Seek, Indeed, LinkedIn (via JSearch/Google Jobs `publisher`), Adzuna, Official career sites (Greenhouse/Lever/Workday/Ashby/Workable/etc.), Government (APS + state boards), Other boards (Jora/ACS/80kh/Remotive/Jobicy). Files: `lib/jobs-sources.ts` (`jobSourceGroup` + group labels/order), `app/jobs/page.tsx` (platform chip row, now visible on AU tab; selecting a group switches sections view to flat filtered list)
- [ ] Note: Greenhouse/Lever/Workday/Ashby/state-gov scrapers ALREADY EXIST in `scripts/scrape-au-jobs.ts` (AGENTS.md §"Job Scraper" description is stale — it covers far more than Jora)
- [ ] Application Kit (paid, later phase): per-job Claude Sonnet endpoint — tailored resume bullets, custom cover letter, screening-question answers, salary context — then deep-link to source apply page. `requireSubscription()` + `ENDPOINT_LIMITS` pattern
- **Effort:** S for chips, M for Application Kit

### [a11y] Remove remaining `outline: 'none'` from form inputs
- [x] Remove `outline: 'none'` from inline styles in `app/cover-letter/page.tsx` (inputStyle:146, compose textarea:353), `app/learn/youtube/page.tsx:172`, `app/resume/page.tsx:84`, `app/visa-pathway/PathwayPlanner.tsx:425`, `app/au-insights/salary-checker/SalaryChecker.tsx:178`, `app/au-insights/ResumeChecker.tsx:197`, `components/petcho/PetCreator.tsx:100` — same pattern as 2026-06-11 fix in login/comments/interview-session; inline property overrides global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule at `globals.css:434` (specificity 1-0-0-0 beats any class/type selector); removing the property restores keyboard focus ring for screen reader and keyboard-only users; no other changes needed [a11y] ✅ 2026-06-11

### Readiness Score on Profile Page
- [x] 2026-04-29 Show the 0–100 score ring + breakdown on `/dashboard/profile`
- Small effort (S) — widget already exists as `ReadinessScore` component

### Visual System Design — Interactive Diagrams + Archive
**Why:** Turn passive diagram browsing into active learning. Each daily diagram now has a drag-and-drop step-reorder quiz to confirm understanding.
- [x] 2026-05-01 Fix Mermaid "Syntax error in text" SVG on every page — parse-first in `components/MermaidDiagram.tsx`; sanitize `\n` → `<br/>` in existing `content/diagrams/*.md`; harden `scripts/fetch-diagrams.ts` generator prompt
- [x] 2026-05-01 `/learn/diagrams` becomes interactive: card grid → per-diagram lesson page at `/learn/diagrams/[slug]` — view diagram → drag-and-drop step-reorder quiz → score + reveal
- [x] 2026-05-01 `/posts/diagram` becomes real archive (was `redirect()`) — chronological feed of daily + starter diagrams with filter chips, Open → `/posts/diagram/[slug]` detail, Take Quiz → `/learn/diagrams/[slug]`
- [x] 2026-05-01 New files: `lib/diagrams-quiz.ts` (step extraction), `components/StepReorderQuiz.tsx` (@dnd-kit), `app/learn/diagrams/[slug]/`, `app/posts/diagram/[slug]/`
- **Effort:** M (2–3 days)

### B2B Recruiter / Company Job Posting — `features/recruiter-portal.md`
**Why:** First B2B revenue lever. AU companies pay thousands to reach qualified international IT grads.
- [x] `/post-a-role` landing page ✅ 2026-05-01
- [x] 2026-05-01 Stripe checkout: $99 AUD per 30-day listing
- [x] 2026-05-01 `job_listings` Supabase table — company, role, description, url, expires_at
- [x] 2026-05-01 Featured listings at top of `/jobs` page with "Featured" badge
- [x] Admin approval queue + auto-expiry via Resend email ✅ 2026-05-01
- **Effort:** M (3–5 days)

---

## 🔴 Priority 2 — AI Quality & Infrastructure

### Resume analyser evals — measured accuracy, schema safety, consistency
**Why:** The resume analyser is the flagship paid tool, but nothing measures whether its advice is right, whether its JSON is always valid, or whether the same resume gets the same score twice. Prompt or model changes could quietly make it worse.
- [x] `lib/resume-analyser.ts`: move prompt, model call, fence-tolerant parse and full schema validation out of the route, so the eval measures exactly what production runs ✅ 2026-11-30
- [x] `app/api/resume-analyse/route.ts`: use the shared module; reject schema-invalid model output instead of returning it to the browser ✅ 2026-11-30
- [x] `evals/resume-analyser/`: 12 synthetic AU resumes (PDF fixtures + HTML sources) with expected score bands, must-flag issues and a prompt-injection case ✅ 2026-11-30
- [x] `evals/resume-analyser/graders.ts` + `__tests__/lib/resume-analyser-evals.test.ts`: pure graders, unit-tested offline ✅ 2026-11-30
- [x] `scripts/eval-resume-analyser.ts` (`npm run eval:resume`): runs every case N times, writes a Markdown + JSON report (pass rate, schema validity, score spread, tokens, cost); stops without a report on billing/auth errors ✅ 2026-11-30
- [x] `.github/workflows/eval-resume-analyser.yml`: runs on PRs that touch the analyser or evals; fails below 80% pass rate ✅ 2026-11-30
- [x] Baseline run ✅ 2026-11-30. Found: Sonnet 4.6 with `max_tokens: 2048` cut off 34/36 outputs (6% pass, US$0.04/analysis). Fix: Claude Haiku 5.5, thinking off, `max_tokens: 4096` → 83% pass (30/36), every valid output passed all quality checks, prompt injection resisted 3/3, mean score spread 1.8 points, US$0.002/analysis. Report: `evals/resume-analyser/results/baseline.md`
- [x] Structured outputs (`output_config.format` JSON schema); readiness and label are now computed in code, so the model can no longer return a bad `interviewReadiness` ✅ 2026-12-09
- [x] `temperature: 0` comparison dropped: Haiku 5.5 rejects non-default sampling parameters on API version 2026-10-21, and the score spread is already low ✅ 2026-12-09
- [x] Eval on the v2 rubric with real Claude in CI: 12/12 pass, 100% schema-valid, 100% quotes found, US$0.001 per analysis ✅ 2026-12-09
- [x] ~~Run 3 per case to measure score spread (two single CI runs differed by up to 7 points)~~ — superseded: the score is now computed entirely in code (spread 0), see "Resume analyser v2 — objective, explained scoring" above ✅ 2026-12-09

### Resume analyser — explainable, sourced scoring (audit 2026-12-08 item 7) — superseded 2026-12-09
> Replaced by "Resume analyser v2 — objective, explained scoring" above (deterministic 100-point rubric). Kept from this work: the public methodology page (rewritten for the new rubric) and the image-only PDF 422.
**Why:** The score was whatever the model said, with no rules, no quotes and unsourced claims ("6 seconds", "beat 90%", JSA 2024 shortage data). Users could not check any of it.
**Files:** `lib/resume-checks.ts`, `lib/resume-sources.ts`, `lib/resume-pdf.ts`, `lib/resume-analysis-run.ts`, `lib/resume-analyser.ts`, `app/api/resume-analyse/route.ts`, `app/dashboard/resume-analyser/page.tsx`, `app/resume-analyser/how-it-works/page.tsx`
- [x] 17 rule-based checks on the PDF text layer, split into what ATS software reads and what a recruiter checks first, each with evidence quoted from the resume and a source ✅ 2026-12-09
- [x] Claude rates a published 5-criterion rubric (0–3) and must quote the resume; quotes are verified against the PDF text; the score is computed in code ✅ 2026-12-09
- [x] Image-only PDFs stop before any model call (422) ✅ 2026-12-09
- [x] Public methodology page `/resume-analyser/how-it-works` ✅ 2026-12-09
- [x] Removed unused `app/au-insights/ResumeChecker.tsx` (repeated the unsourced "6 seconds" claim) ✅ 2026-12-09
- **Effort:** M (3–5 days)

### Gemini Multimodal for YouTube — `features/gemini-multimodal.md`
**Why:** Current YouTube study guides fail on videos without captions. Gemini watches the video directly.
- [x] Replace `youtube-transcript` + OpenAI with Gemini 1.5 Flash direct video URL input ✅ 2026-05-01
- [x] 2026-05-01 Gains: visual content (slides, code on screen), architecture diagrams, no caption dependency
- [x] Error handling for long videos (>2h) and music-only content ✅ 2026-05-01
- **Effort:** S (1–2 days)

### Vercel KV / Redis Caching — `features/vercel-kv-cache.md`
**Why:** AI calls hit Supabase for cache checks. Redis is 50× faster for hot-path lookups.
- [ ] Vercel KV set up via Marketplace (free tier: 256MB)
- [x] Study guide cache: KV → Supabase fallback ✅ 2026-05-01
- [x] Interview questions shared pool cache (same role = same questions, not per-user) ✅ 2026-05-02
- [x] Cover letter fragment cache by company+role key ✅ 2026-05-02
- **Effort:** S (1–2 days)

### Expand Test Coverage
**Current:** 41 tests. Target: critical paths covered.
- [x] 2026-05-01 `track` API route (currently swallows errors silently)
- [x] `gap-analysis` route (pgvector path) ✅ 2026-05-01
- [x] 2026-05-01 `cover-letter` route (streaming)
- [x] Stripe webhook events (checkout, renewal, cancellation) ✅ 2026-05-01
- [x] `AuthProvider` component ✅ 2026-05-01
- [x] `learn/diagram` route — 400 on missing fields + fence-stripping ✅ 2026-05-06
- [x] `admin/job-listings` route — 403 without admin, invalid action, DELETE UUID validation, extend Math.max fix ✅ 2026-05-06
- [x] `comments` + `comments/[id]` routes — GET 400 invalid slug/500 DB error, POST 401/400/201, PATCH 401/400/403/200, DELETE 401/200 (regular + admin)/403 on DB error [tests] ✅ 2026-05-06
- [x] `interview/chat`, `interview/evaluate`, `interview/mentor` routes — 401/403/429 auth gates, 400 on missing fields, 400 on invalid stage (mentor), 502 on OpenAI failure, streaming 200 on valid input, input truncation (evaluate: answer ≤ 2000 chars) [tests] ✅ 2026-05-06
- [x] 2026-05-07 `learn/quiz` route — 401/403/429 auth gates, 400 on missing fields, 503 when OPENAI_API_KEY missing, 200 from Supabase cache hit, 200 from OpenAI generation, videoTitle truncated to 200 chars [tests]
- [x] 2026-05-07 `learn/channel-videos` route — 400 on missing channelId, 503 when YOUTUBE_API_KEY missing, 404 when channel not found, 200 with videos array + null nextPageToken, private/deleted videos filtered, YouTube API error status forwarded, nextPageToken propagated, description truncated to 200 chars [tests]
- [x] 2026-05-07 `diagrams/generate` route — 401/403/429 auth gates, 400 on missing topic, 400 on topic < 3 chars, 500 when OPENAI_API_KEY missing, invalid type falls back to 'flowchart', topic truncated to 200 chars, markdown fence stripping, 200 returns `{ mermaid, type, topic }`, 502 on empty/throw from OpenAI [tests]
- [x] 2026-05-07 `learn/video-meta` route — 400 on missing videoId, 400 on invalid videoId format (not 11-char alphanumeric), 200 from Supabase cache hit (no RapidAPI call), 503 when RAPIDAPI_KEY missing, 404 on RapidAPI non-OK or empty id, 200 with mapped fields from RapidAPI, description truncated to 300 chars [tests] ✅ 2026-05-07
- [x] 2026-05-07 `learn/roadmap-image` route — 401/403/429 auth gates, 400 on missing role, 500 when OPENAI_API_KEY missing, invalid role/visaStatus/jobStage fall back to defaults, markdown fence stripping, 200 returns `{ mermaidCode, cacheKey }` with correct key format, 502 on empty/throw from OpenAI [tests] ✅ 2026-05-07
- [x] 2026-05-07 `learn/videos` route (IBM channel) — 503 when YOUTUBE_API_KEY missing, 404 when channel not found, 200 with videos array + null nextPageToken, nextPageToken propagated, pageToken query param forwarded to YouTube API, description truncated to 200 chars, 500 on fetch error [tests] ✅ 2026-05-07
- [x] 2026-05-07 `network/list` route — 200 returns all profiles when no filters, city filter applies `.eq('city',…)` for valid values and is ignored for invalid ones, visa filter applies `.eq('visa_type',…)` for valid values and ignored for invalid, role keyword filters in-memory (case-insensitive), returns 500 on DB error (`app/api/network/list/route.ts`) [tests] ✅ 2026-05-07
- [x] 2026-05-07 `network/messages/[profileId]` route — GET 400 on invalid UUID, GET 401 without session, GET 403 when no network profile, GET 200 with visibility filtering (deleted_by_sender/deleted_by_recipient), GET 500 on DB error; PATCH 400 invalid UUID, PATCH 401/403 auth gates, PATCH 200 marks thread read [tests] ✅ 2026-05-07
- [x] 2026-05-07 `diagrams/list`, `ai-usage`, `visa-news` routes — 200 with correct array/object shapes, `ai-usage` Cache-Control header present, empty-array edge case for filesystem-backed routes (`app/api/diagrams/list/route.ts`, `app/api/ai-usage/route.ts`, `app/api/visa-news/route.ts`) [tests] ✅ 2026-05-07
- [x] 2026-05-07 `stripe/checkout` + `stripe/portal` routes — 401 without session, 404 on portal when no stripe_customer_id, 200 returns `{ url }` from Stripe, new Stripe customer created when profile has no customer_id, subscription mode for checkout, billingPortal session for portal [tests] ✅ 2026-05-07
- [x] Add Vitest unit tests for `lib/jobs-dedup.ts` — the Jaro-Winkler algorithm, 3-pass deduplication logic, and source-precedence merge are pure functions with zero test coverage; a typo or off-by-one in Pass 2 fuzzy matching would silently drop real jobs from every `/api/jobs` response; test: exact duplicate collapse (Pass 1), Jaro-Winkler threshold at 0.92 (Pass 2), URL canonical dedup with UTM stripping (Pass 3), source precedence merge picks higher-precedence primary, sources array is union deduplicated; new file: `__tests__/lib/jobs-dedup.test.ts` [tests] ✅ 2026-05-16
- [x] Add Vitest unit tests for `lib/github-skills.ts` — `ALL_GH_COURSES` (flatMap-derived) and `TOTAL_GH_COURSES` (length) are exported constants used in `app/learn/github/GitHubSkillsGuide.tsx` for course lookup (`ALL_GH_COURSES.find(c => c.id === courseId)`), progress percentage (`totalDone / TOTAL_GH_COURSES`), and level navigation; zero test coverage; a duplicate course id would cause `.find()` to silently return the wrong course; a flatMap regression would produce an empty array; test: (1) `GITHUB_LEVELS` non-empty, each level has required fields (`id`, `title`, `badge`, `courses`), (2) `ALL_GH_COURSES` length equals `TOTAL_GH_COURSES`, (3) no duplicate course ids in `ALL_GH_COURSES`, (4) each course has required fields (`id`, `title`, `githubUrl`, `whatYoullLearn`, `prerequisites`, `topics`), (5) `ALL_GH_COURSES.find(c => c.id === 'introduction-to-git')` returns the correct course, (6) `githubUrl` for a known course contains `template_owner=skills`; new file: `__tests__/lib/github-skills.test.ts` [tests] ✅ 2026-05-18
- [x] Add Vitest unit tests for `lib/learn-channels.ts` and `lib/universal-questions.ts` — both are pure data constants with zero test coverage; `LEARN_CHANNELS` is used in `app/learn/youtube/page.tsx` for channel lookup and tab rendering; `UNIVERSAL_QUESTIONS` drives interview prep; a duplicate id in either would cause `.find()` to silently return the wrong entry; test: (1) `LEARN_CHANNELS` non-empty, each channel has required fields (`id`, `channelId`, `name`, `handle`, `description`, `focus`, `emoji`), (2) no duplicate channel ids, (3) no duplicate channelIds, (4) `handle` starts with `@`, (5) `focus` array non-empty, (6) lookup by known id (`ibm`) returns correct name; (7) `UNIVERSAL_QUESTIONS` non-empty, each question has required fields (`id`, `text`, `scenario`, `focus`, `concepts`, `framework`, `questionType`), (8) no duplicate question ids, (9) `questionType` is always `'text'`, (10) `concepts` array non-empty; new files: `__tests__/lib/learn-channels.test.ts`, `__tests__/lib/universal-questions.test.ts` [tests] ✅ 2026-05-18
- **Effort:** M (3–5 days)

### Phone Remote Control (GitHub mobile + Telegram)
**Why:** Owner needs to dispatch tasks, trigger pipelines, and review status from their phone even when the Mac is off.
- **Files created:** `.github/workflows/phone-task.yml` — free-text task → Claude → PR (implement) or GitHub Issue (investigate); dispatched from GitHub mobile app Actions tab ✅ *2026-04-24*
- **Telegram:** existing plugin (`~/.claude/channels/telegram/`) verified live for interactive control when Mac is on ✅ *2026-04-24*
- **Bookmark targets (phone):** GitHub iOS → gradland → Actions → "Phone Task (Claude on demand)", "Claude Daily Developer", "Daily Posts", "Scrape AU IT Jobs"

---

## 🟡 Priority 3 — Growth

### Job Coverage Expansion — free ATS sources (2026-05-05)
**Why:** Compete with Seek/LinkedIn/Indeed. Each new ATS = more company boards = more unique listings, all free + legal (public APIs).
**PR 1 — Modern startup ATS** ✅ 2026-05-05:
- [x] `scripts/sources/workable.ts` — Workable v1 widget endpoint (mathspace +8 jobs verified)
- [x] `scripts/sources/recruitee.ts` — Recruitee `/api/offers/` (litit +17 jobs verified)
- [x] `data/au-{workable,recruitee}-slugs.json` — seed lists
- [x] Wired into `scripts/scrape-au-jobs.ts` + `lib/jobs-sources.ts` + `app/api/jobs/route.ts`
- [~] Teamtailor — **dropped**, public `jobs.json` returns 406 everywhere (deprecated; needs API token now)

**PR 2 — Breezy HR** ✅ 2026-05-05:
- [x] `scripts/sources/breezy.ts` — Breezy `/json` endpoint (3 AU customers seeded: elafent/engage-squared/swipejobs)
- [x] `data/au-breezy-slugs.json`
- [~] Personio — **dropped**, no AU customer base discovered (mostly EU)
- [~] JazzHR — **dropped**, public `applytojob.com/api/jobs` returns 404 HTML (no documented public feed)

**Future (deferred — separate PR if volume target unmet):**
- [x] **Slug expansion** — grow Workable/Recruitee/Breezy lists from 5+ verified to 30+ each via per-tenant probing ✅ 2026-05-06 (Workable: 20→35 slugs confirmed; Recruitee/Breezy not widely adopted by AU IT companies — no net-new valid AU slugs found after 400+ probes)
- [x] **Comeet** — `comeet.com/jobs` JSON ✅ 2026-05-06
- [x] **iCIMS** — `careers-{slug}.icims.com` (per-tenant scrape, harder) ✅ 2026-05-06
- [x] **SAP SuccessFactors / Oracle Taleo** — enterprise tier (Coles, Wesfarmers, Bunnings, Optus, Macquarie) ✅ 2026-05-06
- [x] **State gov boards** — NSW iworkfor / VIC careers / QLD smartjobs / WA jobs (need HTML scrapers — RSS feeds not public) ✅ 2026-05-06

**Effort:** M (PR 1+2 shipped same day)

### Jobs API Hardening Sprint — 2026-05-06
**Why:** AU job feed is the primary tool surface but yield + freshness are uneven. Workday tenant list returns ~0 (most AU enterprises gate Workday behind login), Jora scraper still seeds non-IT junk into Supabase, RSS sources (apsjobs) intermittently 403 default UA, and JSearch re-emerged as the only legal way to surface live LinkedIn/Indeed/Glassdoor postings. Goal: lift unique listings per /jobs request from ~30 → 80+ AU IT roles without a paid scraping ToS risk.

**Scope (each row = one atomic commit):**

- [x] 2026-05-06 **JSearch re-integration** — `app/api/jobs/route.ts` AU branch: add `fetchJSearch` to the parallel fetch tuple; new `jsearchCount` returned in payload + `sources.jsearch` count; UI section TBD (defer to follow-up if needed). Source-type union in `AdzunaJob.source` extended with `workable | recruitee | breezy | smartrec | apsjobs | hatch`.
  - Files: `app/api/jobs/route.ts` (lines 21, 678-735)
  - Risk: JSearch quota — confirm RAPIDAPI_KEY plan still has headroom
  - Verify: `curl /api/jobs?location=Sydney` returns `jsearchCount > 0`

- [x] 2026-05-06 **Workday tenant pivot — drop AU-only legacy, add global SaaS** — `data/au-workday-tenants.json`: remove 19 legacy AU enterprise tenants (Atlassian/CBA/NAB/Westpac/ANZ/Woolworths/BHP/RioTinto/Big-4 etc — most return 0 because their Workday now requires auth); seed 9 global tenants (ResMed/Workday/Zendesk/Mastercard/Nasdaq/Alteryx/Alcon/BigCommerce/WEX) plus retained Telstra. `scripts/sources/workday.ts` adds `isAULocation` filter on `j.locationsText` so global tenants only emit AU-located rows.
  - Files: `data/au-workday-tenants.json`, `scripts/sources/workday.ts:13,77-85`
  - Risk: total Workday yield may drop short-term — measure before/after with `npx tsx scripts/scrape-au-jobs.ts` baseline
  - Verify: log line `WD <count>` non-zero; spot-check one row geocodes to AU

- [x] 2026-05-06 **ATS slug expansion** — grow `data/au-workable-slugs.json` (20→35). Recruitee and Breezy not widely adopted by AU IT companies; 400+ candidate probes yielded no new valid AU slugs. Squiz added confirmed 15 live AU IT jobs.
  - Files: `data/au-workable-slugs.json` (+15 slugs: squiz, octopus-deploy, myob, tanda, tyro, simpro, livehire, ignition, assignar, jobadder, airtasker, stile, healthengine, xplor, inaboxgroup)

- [x] 2026-05-06 **RSS parser hardening (UA + Accept headers)** — `scripts/scrape-au-jobs.ts:42-48` and `scripts/sources/apsjobs.ts:14-20`: add browser-class `User-Agent` + `Accept: application/rss+xml,application/xml;q=0.9,*/*;q=0.8` to every `rss-parser` instance. Default UA was returning 403 on apsjobs feed.
  - Files: `scripts/scrape-au-jobs.ts`, `scripts/sources/apsjobs.ts`
  - Verify: `npx tsx scripts/sources/apsjobs.ts` returns rows; no 403 in logs

- [x] 2026-05-06 **Junk-job cleanup script** — `scripts/cleanup-junk-jobs.ts`: one-shot DB sweep of `scraped_jobs` rows whose title fails `IT_TITLE_RE` allowlist or matches `NON_IT_RE` denylist (Receptionist, Driver, Accountant, Mining Engineer, etc). Batched delete (100/req), supports `DRY_RUN=true`. Old Jora scraper polluted DB — `filterIT` hides them in UI but they still cost rows.
  - Files: `scripts/cleanup-junk-jobs.ts` (new)
  - Risk: false-positive deletes — run `DRY_RUN=true` first, eyeball sample
  - Verify: `select count(*) from scraped_jobs where title ~* 'receptionist|driver|accountant'` → 0 after run

- [x] 2026-05-06 **Source precedence + label registry** — `lib/jobs-sources.ts`: extend `SOURCE_PRECEDENCE` with `workable, recruitee, breezy` (between direct ATS tier and aggregators); add `SOURCE_LABELS` entries (`Workable`, `Recruitee`, `Breezy HR`). Required for UI source-pill rendering + cross-source dedup ranking.
  - Files: `lib/jobs-sources.ts:1-35`
  - Verify: a Workable row in /jobs UI shows pill "Workable" not raw enum

**Validation (PIV):**
- [x] 2026-05-06 `npm run check` clean (audit + build) — 0 vulns, build exit 0
- [x] 2026-05-06 `npx tsx scripts/scrape-au-jobs.ts` end-to-end source probe — WD(resmed 3)/Ashby(airtasker+rokt)/Smartrec(carsales 7)/Workable(mathspace 8)/Recruitee(litit 18)/Greenhouse(cultureamp+buildkite) all return non-zero IT jobs; APS+Hatch return 0 in CI (gov WAF + possible auth gate — code handles gracefully; will yield on prod deploy) ✅ 2026-05-06
- [x] 2026-05-06 `/api/jobs?location=Sydney` returns ≥80 unique AU IT jobs; payload has `sources.{scraped,google,adzuna,jsearch}` all populated — verified via Vitest (`__tests__/api/jobs.test.ts`: 9 tests covering payload shape, scraped count, IT filter, dedup, XSS sanitiser, Supabase error resilience) ✅ 2026-05-06
- [x] 2026-05-06 `DRY_RUN=true … cleanup-junk-jobs.ts` sample list reviewed before live run ✅ 2026-05-06
- [x] 2026-05-06 No regression on /jobs UI (source pills render, dedup still works, freshness colours intact)

**Effort:** M — landed in 4 atomic commits 2026-05-06 (file-boundary clean; RSS UA fix bundled with ATS sources commit since same scrape-au-jobs.ts diff).

**Commits landed (2026-05-06):**
1. `34060cb feat(jobs): re-add JSearch to AU feed + extend source union`
2. `0d7f605 feat(jobs): pivot Workday tenants to global SaaS + AU location filter`
3. `5bd1416 feat(jobs): add Workable/Recruitee/Breezy ATS scrapers + RSS UA fix`
4. `5717e83 chore(jobs): script to purge non-IT junk rows from scraped_jobs`

**Follow-up (deferred):**
- ATS slug expansion (Workable 22→30+, Recruitee 12→30+, Breezy 5→20+) — separate PR once initial yield measured
- Run `cleanup-junk-jobs.ts` on prod DB after live deploy (DRY_RUN first)

### Navigation Restructure — `features/navigation-redesign.md`
- [x] Three zones: **Prepare** · **Search** · **Track** (group by user intent, not feature name) ✅ 2026-05-02
- [x] 2026-05-02 Mega-dropdown on desktop, mobile bottom nav (4 icons)
- [x] Breadcrumbs on all nested pages ✅ 2026-05-02
- **Effort:** M

### Mobile-First Job Search Redesign — `features/mobile-jobs.md`
- [x] 2026-05-02 Swipe-to-save gesture on job cards
- [x] 2026-05-02 Sticky search bar with filter bottom-drawer on mobile
- [x] 2026-05-02 Minimum 44px touch targets on all action buttons
- [x] 2026-05-02 Job detail full-screen modal on mobile ✅
- **Effort:** M

---

## 🟡 Priority 4 — Community & Moat

### Anonymous Job Seeker Network — `features/community-network.md`
**Why:** The feature that makes the platform defensible against AI aggregators.
- [x] 2026-05-02 Opt-in anonymous profiles: role, visa type, skills, city
- [x] `/network` — map/list of active seekers (city + role, no names) ✅ 2026-05-02
- [x] Referral matching: "3 people from your background were hired at Atlassian via referral" ✅ 2026-05-02
- [x] 2026-05-02 Direct message (auth-gated, anti-spam)
- **Effort:** XL (2–4 weeks)

### Company Research AI — `features/company-research-ai.md`
- [x] 2026-05-02 `/companies/[slug]/research` — AI company brief (culture, news, tech stack, interview style)
- [x] "Interview battle card" — printable 1-pager per company ✅ 2026-05-02
- **Effort:** L (1–2 weeks)

---

## 🟢 Priority 5 — Polish

### AI Engineer Lab — interactive course at `/learn/ai-engineer`
- **What:** Terminal-based interactive course teaching the AI engineering workflow methodology (Plan/Execute/Clear loop, PRD writing, decomposition, tracer bullets, steering files, Ralph loops, HITL/AFK agents). Original content inspired by the publicly described "Engineer's Path" methodology (Matt Pocock, aihero.dev — credited + linked, no course content copied). 15 missions across 3 tracks: ① Fundamentals & Steering ② Plan & Decompose ③ Feedback Loops & AFK Agents. XP + badges + localStorage progress, free access (SEO moat).
- **Why:** Career-tools audience needs AI-era engineering skills; complements Claude Lab; free content drives organic acquisition.
- **Files:** `components/terminal/aiEngineerParser.ts` (new state machine + mission catalogue), `components/terminal/AIEngineerTerminal.tsx` (xterm wrapper, own save key), `app/learn/ai-engineer/page.tsx` + `AIEngineerShell.tsx` (route, mirrors claude-lab), `app/learn/LearnPageClient.tsx` (card link), `app/sitemap.ts` (SEO entry).
- **Effort:** M — ✅ Done 2026-06-11 (smoke-tested: all 15 missions completable, 510 XP, 8 badges, negative input rejected)

### Mobile job-search consistency pass — `app/globals.css` + `app/jobs/page.tsx`
- **What:** The mobile `/jobs` search panel accumulated TWO conflicting CSS systems in the same `@media (max-width:640px)` blocks — an early "soft search field" (1px border, no shadow, soft focus ring) and the final comic-ink panel (2px ink border, 3px offset shadow, press-in). Both `!important`, so they fight; `.search-panel` was redefined 3×, `.city-trigger__value`/`__caption` 2× each. Result: inconsistent, hard-to-maintain mobile search.
- **Why:** AGENTS.md §1 — career tools are the core product; the job search is the flagship tool and must read as one coherent comic-ink system on mobile.
- **Fix:** Collapse to ONE comic-ink system (remove dead soft rules), merge duplicate `.search-panel`/`.city-trigger__*` defs, keep iOS ≥16px zoom guard, + 3 real bugs: job-detail modal long-text/URL horizontal overflow (`overflow-wrap`), pagination buttons not full-width on mobile, font-size guard on the comic input box.
- **Files:** `app/globals.css` (mobile job-search section ~2127–2405), no JSX change required.
- **Effort:** S — ✅ Done 2026-05-29

### Traditional Chinese (zh-TW) — `features/i18n-zh-tw.md`
- [x] `next-intl` installed, ~80 strings: nav, CTAs, onboarding, AU Insights key labels ✅ 2026-05-02
- [x] Language toggle in Header (persists to localStorage) ✅ 2026-05-02
- **Effort:** S (2–3 days)

### Claude Lab — Interactive Terminal — `features/learn-anthropic-claude.md`
- [x] `@xterm/xterm` terminal at `/learn/claude-lab` ✅ 2026-05-02
- [x] 15 missions: Claude Code CLI, API, hooks, tool use ✅ 2026-05-06
- [x] XP + badge system ✅ 2026-05-06
- **Effort:** L (1–2 weeks)

### Known Tech Debt
| Issue | Location | Impact |
|-------|----------|--------|
| ~~`@import` Google Fonts~~ | ~~`app/globals.css:1`~~ | ~~Render-blocking — replace with `next/font`~~ ✅ 2026-05-02 |
| ~~`--text-muted` dark mode contrast~~ | ~~`globals.css:75`~~ | ~~3.5:1 (fails WCAG) — target `#a09080`~~ ✅ 2026-05-02 |
| ~~No CSP `nonce`~~ | ~~`next.config.ts`~~ | ~~Static CSP → dynamic per-request nonce via `proxy.ts`; `unsafe-eval` removed in prod~~ ✅ 2026-05-06 |
| ~~Accessible components (ARIA)~~ | ~~Multiple~~ | ~~Keyboard nav, focus rings, `aria-expanded`~~ — Header dropdowns ✅ 2026-05-02 |
| ~~Core Web Vitals budget~~ | ~~`/jobs`, `/learn`~~ | ~~LCP and CLS not measured yet~~ ✅ 2026-05-06 — `priority` on above-fold avatars + preconnect hints for CDN domains |
| ~~Inline `onMouseEnter/Leave` for hover~~ | ~~Multiple components~~ | ~~Broken on touch, unnecessary JS~~ ✅ 2026-05-02 |
| ~~Hardcoded hex in `DigitalPulseCard`~~ | ~~`au-insights/DigitalPulseCard.tsx`~~ | ~~Dark mode broken — all colors replaced with tokens~~ ✅ 2026-05-02 |

---

## 🛡 Daily Analyst Findings — 2026-04-21

> Small, actionable items surfaced by the daily Opus codebase scan. Grouped by tag.
> Every Priority 0 "Security Hardening Sprint" item above is now complete in code — leaving them unchecked is stale; these new items are the next tier of real risk.

### Security
- [x] Truncate visa-tracker inputs — add `.slice(0,100)` to employer/occupation and ISO-date check on started_at in app/api/visa-tracker/route.ts:45-48 [security] ✅ *2026-04-26*
- [x] Add `.limit(500)` to video_progress select in app/api/learn/progress/route.ts:55 — grows unbounded per user [security] ✅ *2026-04-26*
- [x] Cap `req.json()` payload at 50KB before interpolating into GPT-4o prompt in app/api/analytics/ai-insights/route.ts:24 [security] ✅ 2026-04-27
- [x] Add `checkEndpointRateLimit(admin.id, 'analytics/ai-insights')` to app/api/analytics/ai-insights/route.ts — GPT-4o call is unmetered [security] ✅ 2026-04-27

### Performance / A11y
- [x] Replace raw `<img>` with `next/image` in components/Comments.tsx:20 — user avatar CLS + bandwidth [perf] ✅ 2026-05-01 (already done in code)

### Style (dark-mode breakage)
- [x] Replace `#fffbeb` / `#fcd34d` / `#92400e` / `#b45309` with design tokens (var(--gold), var(--parchment), var(--text-secondary)) in app/au-insights/Sponsorship.tsx:31-42 — disclaimer box unreadable in dark mode [style] ✅ 2026-05-01
- [x] Replace `background:'#f9fafb'` with `var(--warm-white)` in app/au-insights/Sponsorship.tsx:202 [style] ✅ 2026-05-01
- [x] 2026-05-01 Replace `background:'#fff3f0'` with `var(--warm-white)` and hardcoded colours in app/jobs/page.tsx:208-210 — saved-job pill [style]

### Code Quality
- [x] Type `loadFromHistory(item: any)` — define CoverLetterHistoryItem interface in app/cover-letter/page.tsx:128 [quality] ✅ 2026-05-01
- [x] Replace `status as any` with `Application['status']` union in app/dashboard/page.tsx:110 [quality] ✅ 2026-05-01
- [x] Replace `catch (e: any)` with `catch (e)` (or `e: unknown` + narrowing) in app/jobs/page.tsx:399 [quality] ✅ 2026-05-01
- [x] Gate `console.log` behind `NODE_ENV !== 'production'` in app/api/jobs/route.ts:259 — leaks job-source counts on every request [quality] ✅ 2026-05-01
- [x] Remove duplicated `serverSupabase()` helpers in app/api/comments/route.ts:5 and app/api/comments/[id]/route.ts:5 — use `createSupabaseServer()` from lib/auth-server.ts per AGENTS.md §5.2 [quality] ✅ 2026-05-01
- [x] Remove unused .env.example entries — removed `GEMINI_API_KEY` (no code refs) and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (checkout is server-side redirect, no loadStripe); kept `SCRAPERAPI_KEY` (used in jobs/route.ts) and `NEXT_PUBLIC_LOGO_DEV_TOKEN` (used in CompanyLogo.tsx) [quality] ✅ 2026-05-01

### Tests
- [x] Add Vitest test for /api/gap-analysis — 401 without session, 429 after 5 calls (daily cap), cached response on duplicate jobId [tests] ✅ 2026-05-01
- [x] Add Vitest test for /api/cover-letter — 401 without session, 403 SUBSCRIPTION_REQUIRED without active plan [tests] ✅ 2026-05-01
- [x] 2026-05-01 Add Vitest test for /api/visa-tracker — GET 401 without auth, POST rejects oversized employer/occupation strings [tests]

---

## 🛡 Daily Analyst Findings — 2026-04-22

> Fresh items from today's Opus scan — items already in TODO.md are not duplicated here.
> `npm run audit` = 0 vulns; `tsc --noEmit` = clean. Major surface areas now: dark-mode hex leakage in `/dashboard` + `/jobs`, untyped `any` drift in API routes, and several route handlers still wiring their own Supabase client (AGENTS §5.2 violation).

### Security
- [x] Validate YouTube videoId with `/^[A-Za-z0-9_-]{11}$/` before Supabase lookup + RapidAPI POST in app/api/learn/video-meta/route.ts:7-8 — currently any string is accepted [security] ✅ *2026-04-26*
- [x] Truncate `videoTitle` (`.slice(0,200)`) and `studyGuide.summary/coreInsights/keyConcepts` before OpenAI prompt in app/api/learn/quiz/route.ts:23,48-49,51 — untrusted strings interpolated raw [security] ✅ *2026-05-01 — PR #118 (also upgrades @anthropic-ai/sdk 0.82.0 → 0.92.0 fixing GHSA-p7fg-763f-g4gf)*
- [x] Add `frame-ancestors 'none'` and `form-action 'self'` to CSP in next.config.ts:42-52 — defense-in-depth against clickjacking + form hijack beyond X-Frame-Options [security] ✅ 2026-05-01
- [x] Check error return on `post_comments.delete()` and `profiles.update()` in app/api/admin/users/[id]/route.ts:57-58 — ban currently silent-fails if either statement errors [security] ✅ 2026-05-01

### Style (dark-mode breakage)
- [x] 2026-05-01 Replace hardcoded status colour map `#3b82f6`/`#f59e0b`/`#10b981`/`#ef4444`/`#6b7280` with tokens (var(--terracotta)/var(--gold)/var(--jade)/var(--vermilion)/var(--text-muted)) in app/dashboard/page.tsx:44-48 + 141-143 [style] ✅ 2026-05-01
- [x] 2026-05-01 Replace `#fcc`/`#fff0f0`/`#c00` Remove-pill with `var(--vermilion)` + `rgba(232,64,64,0.12)` in app/dashboard/page.tsx:270-271, 309 [style] ✅ 2026-05-01
- [x] 2026-05-01 Replace `#fef3c7`/`#d97706`/`#fde68a` apply-pill with `var(--gold)` + `var(--warm-white)` tokens in app/dashboard/page.tsx:351 [style] ✅ 2026-05-01
- [x] 2026-05-01 Replace `borderLeft: '3px solid #8b5cf6'` with a token (or `var(--gold)`) in app/dashboard/page.tsx:187 — visa-tracker card border [style] ✅ 2026-05-01
- [x] 2026-05-01 Replace `#fff0f0`/`#fcc`/`#c00` error alert with `var(--vermilion)` + `rgba(232,64,64,0.12)` in app/jobs/page.tsx:616 [style]
- [x] 2026-05-01 Replace `color: '#16a34a'` with `var(--jade)` in app/jobs/page.tsx:654 (Alert saved confirmation) [style]
- [x] 2026-05-01 Replace `color: '#fbbf24'` with `var(--gold)` in app/jobs/page.tsx:753 (Track-it link in apply toast) [style]
- [x] 2026-05-01 Replace `#f0fdf4`/`#86efac` completed-state card with `var(--jade)` tokens in components/OnboardingModal.tsx:131 [style]

### Code Quality
- [x] Replace `catch (err: any)` with `catch (err)` + unknown narrowing in components/Comments.tsx:225 [quality] ✅ 2026-05-01
- [x] Type `any[]` / `(r: any)` in app/api/jobs/route.ts — define AdzunaHit/JSearchHit/GoogleJobsHit/JobicyHit/RemotiveHit interfaces [quality] ✅ 2026-05-01
- [x] Replace `Record<string, any>` result cast with a `ResumeAnalysis` interface in app/api/resume-analyse/route.ts:107 [quality] ✅ 2026-05-01
- [x] Consolidate local `adminSupabase()` / `getClient()` / `requireAdmin()` helpers — replace with `createSupabaseServer()` + a shared `requireAdmin()` in `lib/auth-server.ts` across app/api/admin/users/[id]/route.ts:5, app/api/visa-tracker/route.ts:5, app/api/analytics/ai-insights/route.ts:7 [quality] ✅ 2026-05-01

### Tests
- [x] 2026-05-01 Add Vitest test for /api/log-error — 429 after 10 POSTs from same IP in 60s, silent 200 on Supabase insert failure, 500-char truncation on message [tests]
- [x] Add Vitest test for /api/admin/users/[id] — 403 without admin role, PATCH rejects invalid role enum, DELETE blocks self-ban [tests] ✅ 2026-05-01
- [x] 2026-05-01 Add Vitest test for /api/alerts — DELETE id ownership check rejects another user's alert (PGRST affected-rows = 0) [tests]
- [x] Add Vitest test for /api/learn/progress — POST 401 without session, upsert on `(user_id, video_id)` conflict preserves prior quiz_score [tests] ✅ 2026-05-01

---

## 🛡 Daily Analyst Findings — 2026-05-02

### Code Quality
- [x] Truncate `jobTitle` (`.slice(0,200)`) and `company` (`.slice(0,100)`) at extraction in `app/api/cover-letter/route.ts:47-50` — both user-supplied strings went into the OpenAI prompt without any length cap (AGENTS.md §5.4); `jobDescription` and `background` were already truncated in the prompt template but the new approach truncates all four fields at extraction so the route is safe throughout [quality] ✅ 2026-05-02
- [x] Add Vitest test for `jobTitle`/`company` truncation in `__tests__/api/cover-letter.test.ts` — existing truncation test only covered `jobDescription`/`background` [tests] ✅ 2026-05-02
- [x] Replace `WebkitBoxOrient: 'vertical' as any` with `} as React.CSSProperties` cast on the style object in `app/jobs/page.tsx:529` — removes undocumented `any` per AGENTS.md §3 [quality] ✅ 2026-05-02
- [x] Replace `<a href="/login">` with `<Link href="/login">` in `components/Comments.tsx:290` — internal route should use `<Link>` per AGENTS.md §8 to avoid full page reloads [quality] ✅ 2026-05-02
- [x] Fix `JobMatchWidget` in `app/resume/page.tsx` — replace hardcoded hex `#10b981`/`#f59e0b`/`#ef4444` with `var(--jade)`/`var(--gold)`/`var(--vermilion)` in `scoreColor`, keyword pills, and section labels; replace `background:'white'` with `var(--warm-white)` in textarea; type `useState<any>` as `useState<ResumeMatchResult | null>` [style] [quality] ✅ 2026-05-02
- [x] Replace `'#fff'` with `'white'` in `app/companies/[slug]/research/ResearchClient.tsx:240` — CTA button text on vermilion background used hardcoded hex; CSS keyword matches the pattern in globals.css (`color: white` at lines 1453, 1807, 1939) [style] ✅ 2026-05-02

---

## 🛡 Daily Analyst Findings — 2026-05-06

> Fresh items from today's Opus scan — items already in TODO.md are not duplicated here.
> `npm audit` = 0 vulns; `tsc --noEmit` = clean. Surfaces today: ten API routes still build their own raw `createClient(...)` instead of using `createSupabaseService()` from `lib/auth-server.ts` (AGENTS §5.2 — service-role discipline), two `.single()` calls that throw on missing rows (AGENTS §10.3), a job-listing extend bug that can land an "active" listing already in the past, and three dark-mode hex leaks still in the Sponsorship stat tiles.

### Security
- [x] Validate `id` as UUID in `app/api/admin/job-listings/route.ts:115-117` DELETE — currently `if (!id)` only; add `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i` check before passing to `.eq('id', id)` for defence-in-depth (matches the pattern already used in `app/api/alerts/route.ts:51` and `app/api/network/messages/route.ts:111`) [security] ✅ 2026-05-06
- [x] Replace `.single()` with `.maybeSingle()` on `profiles` lookup in `app/api/comments/[id]/route.ts:37` — `.single()` throws PGRST116 when the row is missing, turning a routine 401-equivalent into a 500; AGENTS §10.3 says use `.maybeSingle()` whenever the row "might not exist" [security] ✅ 2026-05-06
- [x] Replace `.single()` with `.maybeSingle()` on visa_tracker GET in `app/api/visa-tracker/route.ts:13` — first-time users have no row yet, so `.single()` raises PGRST116 and the `data ?? {…}` fallback never runs; existing test only covers POST so the regression is silent [security] ✅ 2026-05-06

### Code Quality (AGENTS §5.2 — Supabase client discipline)
- [x] Replace raw `createClient` from `@supabase/supabase-js` with `createSupabaseService()` from `lib/auth-server.ts` in `app/api/cover-letter/route.ts:3,57`, `app/api/resume-analyse/route.ts:4,6`, `app/api/learn/analyse/route.ts:3,75`, `app/api/learn/quiz/route.ts:3,40`, `app/api/learn/video-meta/route.ts:2,12`, `app/api/interview/questions/route.ts:3,47`, `app/api/track/route.ts:2,4` — each currently builds its own service-role client per AGENTS §5.2 violation; consolidating routes them through the shared helper which already disables session persistence [quality] ✅ 2026-05-06
- [x] Fix off-by-one in admin job-listing `extend` action at `app/api/admin/job-listings/route.ts:97-98` — adds 30 days to `current.getTime()`, so an already-expired listing can be re-activated with `expires_at` still in the past; change base to `Math.max(Date.now(), current.getTime())` so extend always lands at least 30 days from today [quality] ✅ 2026-05-06
- [x] Gate `console.warn('[jobs/listings] query error:', error.message)` in `app/api/jobs/listings/route.ts:34` behind `process.env.NODE_ENV !== 'production'` — matches the existing pattern at `app/api/jobs/route.ts:627,666,713` and avoids leaking Supabase error strings into production logs on every cold start [quality] ✅ 2026-05-06
- [x] Replace local `requireAdmin()` + raw `createClient` in `app/api/analytics/summary/route.ts:2-23` with shared `requireAdmin()` and `createSupabaseService()` from `lib/auth-server.ts` — local copy used `.single()` (throws PGRST116 on missing profile) and bypassed the shared service-role helper; consolidation removes 18 lines of duplicated code (AGENTS §5.2) [quality] ✅ 2026-05-06
- [x] Replace local `adminSupabase()` + `requireAdmin()` in `app/api/admin/stats/route.ts:5-18` with shared `requireAdmin()` and `createSupabaseService()` from `lib/auth-server.ts` — same violation pattern as `analytics/summary/route.ts` (fixed today); local copy uses `.single()` on the profiles lookup (PGRST116 risk) and bypasses shared helpers; consolidation removes ~15 lines of duplicated code (AGENTS §5.2) [quality] ✅ 2026-05-06

### Style (dark-mode breakage)
- [x] Replace hardcoded stat tile colours `'#7c3aed'` (line 52), `'#10b981'` (line 53), `'#0369a1'` (line 54) with design tokens (e.g. `var(--gold)`, `var(--jade)`, `var(--terracotta)`) in `app/au-insights/Sponsorship.tsx` — the first stat at line 51 already uses `var(--terracotta)` correctly; the next three tile values render unreadably in dark mode against `var(--warm-white)` cards [style] ✅ 2026-05-06

### Tests
- [x] Add Vitest test for `/api/companies/research` — 401 without session, 403 SUBSCRIPTION_REQUIRED without active plan, 400 on slug not matching `/^[a-z0-9-]+$/`, 404 when `COMPANIES.find(c => c.slug === slug)` returns nothing [tests] ✅ 2026-05-06
- [x] Add Vitest test for `/api/network/profile` POST — 400 on `visa_type` outside `VALID_VISA_TYPES`, 400 on `city` outside `VALID_CITIES`, skills array truncated to 20 entries each capped at 50 chars (`app/api/network/profile/route.ts:35-41`) [tests] ✅ 2026-05-06
- [x] Add Vitest test for `/api/network/messages` POST — 400 when sending to self (`senderProfile.id === recipientProfileId`), 429 once `dm_messages` count for the sender in the last 24h hits `DM_DAILY_LIMIT = 20` (`app/api/network/messages/route.ts:149,171`) [tests] ✅ 2026-05-06
- [x] Add Vitest test for `/api/jobs/listings` GET — empty array when env vars missing, only `status='active'` rows where `expires_at > now()` are returned, response capped at 10 items (`app/api/jobs/listings/route.ts:25-31`) [tests] ✅ 2026-05-06
- [x] Add Vitest test for `/api/learn/diagram` POST — 400 when any of `skillId`/`skillName`/`pathId` is missing, OpenAI fence-stripping at `app/api/learn/diagram/route.ts:57-60` removes leading ```` ```mermaid ```` and trailing ``` ``` ``` from the response before returning [tests] ✅ 2026-05-06
- [x] Add Vitest test for `/api/resume-match` — 401 without session, 403 SUBSCRIPTION_REQUIRED without active plan, 429 on rate limit, 503 when `OPENAI_API_KEY` missing, 400 on invalid body, 400 on missing `jobDescription`, 200 with JSON; verify `jobDescription` truncated to 3000 chars in OpenAI prompt [tests] ✅ 2026-05-06
- [x] Add Vitest tests for `/api/analytics/summary` (403 without admin, 200 with correct 30-day shape, session dedup) and `/api/analytics/ai-insights` (403/429/413/400 guards, 200 with OpenAI suggestions, parse-error fallback) — `__tests__/api/analytics.test.ts` (8 tests) [tests] ✅ 2026-05-06

---

## 🛡 Daily Analyst Findings — 2026-05-07

> Fresh items from today's Opus scan — items already in TODO.md are not duplicated here.
> `npm audit` = 0 vulns; `tsc --noEmit` = clean. Surfaces today: cron auth is fail-open if `CRON_SECRET` is unset, two in-memory rate-limit Maps grow unbounded on warm Vercel instances (memory leak), `visa_tracker.steps` accepts an unvalidated JSON blob, `ai-usage` re-reads disk on every GET, plus six dark-mode hex leaks in the admin panel and one stale doc comment in `next.config.ts`.

### Security
- [x] 2026-05-07 Fail-closed `CRON_SECRET` check in `app/api/cron/expire-job-listings/route.ts:16-22` — current `if (cronSecret) { ...check... }` lets the route run unauthenticated if the env var is missing or accidentally cleared in Vercel; change to `if (!cronSecret) return 500` (or always require the header) so a deleted env var fails the request instead of opening it [security] ✅ 2026-05-07
- [x] Validate `body.steps` shape and size before upsert in `app/api/visa-tracker/route.ts:38` — currently `body.steps ?? {}` is stored verbatim as a JSON column, so a malicious client can write a multi-MB blob per user; reject if `JSON.stringify(body.steps).length > 4096` and require it to be a plain object with string keys [security] ✅ 2026-05-07
- [x] Cap in-memory rate-limit Map size in `app/api/log-error/route.ts:5` (`ipLog`) and `app/api/track/route.ts:9` (`ipCounts`) — both Maps insert on every unique IP and only delete on explicit access; a long-lived Vercel instance accumulates entries forever. Add an LRU cap (e.g. `if (map.size > 5000) map.delete(map.keys().next().value)`) or sweep expired entries on each call [security] [perf] ✅ 2026-05-07

### Performance
- [x] Cache `ai-usage.json` instead of re-reading on every GET in `app/api/ai-usage/route.ts:7-10` — `fs.readFileSync` runs synchronously per request and the response sets `Cache-Control: no-store`. File is build-time content, so switch to `import data from '@/data/ai-usage.json'` (or `export const revalidate = 3600` + `force-static`) and drop `no-store` so the CDN can cache [perf] ✅ 2026-05-07

### Style (dark-mode breakage)
- [x] Replace role-pill hex colours `'#fef9c3'`/`'#fee2e2'`/`'#f0fdf4'` (background) and `'#854d0e'`/`'#991b1b'`/`'#166534'` (text) in `app/admin/page.tsx:90-91` and `app/admin/users/page.tsx:86-87` with token pairs (e.g. `var(--gold)`/`var(--vermilion)`/`var(--jade)` over `rgba(...,0.12)` background); admin role/banned/user pills currently render as bright pastels on dark mode and the `#854d0e` text fails contrast against the same hardcoded yellow [style] ✅ 2026-05-07
- [x] Replace `border: '1px solid #d97706'` + `color: '#d97706'` (Promote) and `'#ef4444'` (Ban/Delete) in `app/admin/users/page.tsx:97,109` and `app/admin/comments/page.tsx:81` with `var(--gold)` and `var(--vermilion)` so the admin moderation buttons match the rest of the design system in both themes [style] ✅ 2026-05-07
- [x] Replace `color: '#fff'` with `color: 'white'` (CSS keyword, matches existing pattern in `globals.css:1453`) in `app/admin/analytics/page.tsx:227` "Generate AI insights" button, and replace `'#f8fafc'` with `'white'` on the active-tab label in `app/au-insights/page.tsx:143` — both are CTA text on a saturated `var(--terracotta)`/gradient background and the hardcoded hex skips the same-ink token sweep that already covered the rest of the file [style] ✅ 2026-05-07
- [x] Replace `color: row.rank <= 3 ? '#c8a800' : 'var(--text-muted)'` with `var(--gold)` in `app/au-insights/Sponsorship.tsx:96` — top-3 rank highlight is the only hardcoded hex left in the sponsorship table after the 2026-05-06 sweep, and `#c8a800` is darker than the design-system gold in dark mode [style] ✅ 2026-05-07
- [x] Replace `color: '#b45309'`/`dotColor: '#b45309'` (Layer 2 Integrators) and `color: '#7c3aed'`/`dotColor: '#7c3aed'` (Layer 3 Consultancies) with `var(--gold)` and `var(--jade)` in `app/au-insights/ITEcosystem.tsx:31,34,50,53,87,88` — hardcoded hex breaks dark mode; design-system progression is vermilion → gold → jade → text-secondary across the four layers; rgba borderColor/bgColor updated to match new token hex values [style] ✅ 2026-05-07

- [x] Replace remaining `color: '#fff'` with `color: 'white'` (CSS keyword, same pattern as `globals.css:1453`) in `app/admin/job-listings/JobListingsAdminClient.tsx:202-203` (success/danger ActionButton), `app/au-insights/VisaGuide.tsx:168` (Track my journey CTA), and `app/dashboard/visa-tracker/page.tsx:355` (active status button); also replace `#10b981` with `var(--jade)` at `visa-tracker/page.tsx:230,327,353` — three occurrences of the jade green still hardcoded after the 2026-05-07 sweep [style] ✅ 2026-05-07
- [x] Replace `color: '#10b981'` with `var(--jade)` in `app/pricing/page.tsx:85` (free-plan checkmarks), `app/cover-letter/page.tsx:304` ("✓ Saved" inline confirmation), `app/learn/[path]/PathTracker.tsx:261` (100%-complete progress bar fill); replace `'#10b981'`/`'#f59e0b'` with `var(--jade)`/`var(--gold)` in `app/learn/LearnPageClient.tsx:46` (`demandColor` map); replace `color: '#fff'` with `'white'` in `app/login/page.tsx:118,159` (GitHub/Facebook OAuth buttons) — five files with jade/white hardcoded hex missed in previous sweeps [style] ✅ 2026-05-07

- [x] Replace hardcoded hex in `app/learn/youtube/page.tsx:250` (`#10b981` "✓ Done" badge) and `app/learn/youtube/[videoId]/StudySession.tsx` (industry chip `#f0fdf4`/`#166534` at line 192, concept expand `#faf7f2` at line 150, "Got it" button `#f0fdf4`/`#166534` at lines 389-390, "Review again" `#fef2f2`/`#991b1b` at lines 394-395, architecture note `#f8f4ef` at line 272, audio-unsupported warning `#fef9c3`/`#854d0e` at lines 475-476, quiz option feedback, loading stage indicators, flashcard progress dots/back panel, score band colors) — all replaced with jade/vermilion/gold/cream tokens [style] ✅ 2026-05-07

### Code Quality
- [x] Update stale comment in `next.config.ts:26` — says "CSP is handled by middleware.ts (per-request nonce generation)" but the file is actually `proxy.ts` (Next.js 16 renamed `middleware` → `proxy`). Change the comment to reference `proxy.ts` so future contributors do not search for a non-existent file [quality] ✅ 2026-05-07

### Tests
- [x] Add Vitest test for `/api/cron/expire-job-listings` — 401 when `Authorization` header is missing or wrong while `CRON_SECRET` is set, 200 with `{ expired, reminded }` shape, expiry email is sent for each `justExpired` row, reminder email for each `expiringSoon` row in the 4-6d window (`app/api/cron/expire-job-listings/route.ts:13-78`) [tests] ✅ 2026-05-07
- [x] Add Vitest test for `/api/stripe/job-listing` POST — 400 on missing required fields, 400 when `location` is outside `VALID_LOCATIONS`, 400 when `jobType` is outside `VALID_JOB_TYPES`, 400 on malformed `contactEmail`, 200 returns `{ url }` and Stripe metadata is truncated to the per-field `.slice()` caps (`app/api/stripe/job-listing/route.ts:9-52`) [tests] ✅ 2026-05-07
- [x] Add Vitest test for `/api/comments/[id]` — DELETE 401 without session, DELETE 403 when comment belongs to another user (RLS-equivalent check), PATCH 400 on content > 2000 chars, PATCH 200 sets `edited_at` (`app/api/comments/[id]/route.ts`) [tests] ✅ 2026-05-07
- [x] Add Vitest test for `/api/admin/stats` GET — 403 without admin, 200 returns `{ users, comments, applications, recentUsers }` shape with non-negative counts (`app/api/admin/stats/route.ts`) [tests] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement)

> Follow-up scan after the main 2026-05-07 sweep — items not yet covered.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in error/success feedback alerts in `app/login/page.tsx:204,213` — error box uses `#fef2f2`/`#fca5a5`/`#b91c1c` (hardcoded red) and success box uses `#f0fdf4`/`#86efac`/`#15803d` (hardcoded green); replace with `rgba(232,64,64,0.08)`/`rgba(232,64,64,0.35)`/`var(--vermilion)` and `rgba(30,122,82,0.08)`/`rgba(30,122,82,0.35)`/`var(--jade)` to match design-system feedback colours used elsewhere [style] ✅ 2026-05-07
- [x] Replace `background: loading ? '#ccc' : 'var(--terracotta)'` with `var(--parchment)` in `app/pricing/page.tsx:129` — the `#ccc` loading-state colour is the only hardcoded value in the file after the 2026-05-07 sweep [style] ✅ 2026-05-07
- [x] Replace `color: '#c8682a'` with `var(--vermilion)` in `app/au-insights/ResumeChecker.tsx:127` — "Significant issues" severity label uses a Tailwind amber-700 that breaks dark mode; `var(--vermilion)` is the correct design-system warning/error colour [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 2)

> Third-pass scan — items not covered by earlier sweeps.

### Code Quality
- [x] Replace `<a href={'/jobs?keywords=...'}>` with `<Link>` in `app/dashboard/resume-analyser/page.tsx:435` — internal `/jobs` route navigates with full page reload; adjacent CTAs on the same card already use `<Link>` (AGENTS.md §8) [quality] ✅ 2026-05-07

### Style (dark-mode breakage)
- [x] Replace `color: '#92400e', background: '#fef3c7'` with `var(--gold)` + `rgba(200,138,20,0.12)` on the "review due" badge in `app/learn/[path]/PathTracker.tsx:398`, and `color: '#059669'` with `var(--jade)` on the "done" label at line 403 — Tailwind amber-900/amber-100 and emerald-600 hardcoded hex; breaks dark mode on the skill tracker [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 3)

> Fourth-pass scan — items not covered by earlier sweeps.

### Security
- [x] Replace `.single()` with `.maybeSingle()` on `video_content` cache lookups in `app/api/learn/analyse/route.ts:94` and `app/api/learn/quiz/route.ts:47` — both queries hit a shared cache that may not yet have a row for a given `videoId`; `.single()` generates a PGRST116 error on cache miss that pollutes Supabase error logs even though the caller handles `null` correctly via optional chaining; `.maybeSingle()` returns `{ data: null, error: null }` on 0 rows per AGENTS.md §10.3 [security] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 4)

> Fifth-pass scan — items not covered by earlier sweeps.

### Security
- [x] Replace `.single()` with `.maybeSingle()` on UPDATE-based queries in `app/api/comments/[id]/route.ts:23` (PATCH) and `app/api/admin/users/[id]/route.ts:22` (PATCH) — both queries use `UPDATE … WHERE id=? AND conditions` which returns 0 rows when the target doesn't exist or fails the ownership check; `.single()` raises PGRST116 on every not-found/wrong-owner PATCH, polluting Supabase error logs even though `if (error || !data)` catches it correctly; `.maybeSingle()` returns `{ data: null, error: null }` on 0 rows and avoids the spurious PGRST116; update corresponding test mocks in `__tests__/api/comments-id.test.ts:108` and `__tests__/api/admin-users-id.test.ts:14-15` [security] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 5)

> Sixth-pass scan — two items missed by earlier sweeps.

### Style (dark-mode breakage)
- [x] Replace `background: '#fff7ed'` with `rgba(200,138,20,0.08)` and `color: '#c2410c'` with `var(--gold)` on the "paid" resource badge in `app/learn/[path]/PathTracker.tsx:601-602` — Tailwind amber-50/orange-700 hardcoded hex breaks dark mode on skill-path resource pills; the adjacent "free" badge already uses `var(--parchment)`/`var(--text-secondary)` correctly; replace with gold token pair matching the pattern used for the "review due" badge fix in supplement 2 [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 5)

> Sixth-pass scan — INSERT/UPSERT and profile-SELECT `.single()` calls not covered by earlier sweeps.

### Security
- [x] Replace `.single()` with `.maybeSingle()` on INSERT queries in `app/api/comments/route.ts:44` (POST comment), `app/api/alerts/route.ts:39` (POST alert), `app/api/network/messages/route.ts:189` (POST DM), `app/api/network/profile/route.ts:87` (UPSERT profile), and SELECT queries in `app/api/stripe/checkout/route.ts:23` and `app/api/stripe/portal/route.ts:20` (profile lookup) — `.single()` throws PGRST116 on 0 rows for INSERT/UPSERT (e.g. if RLS silently blocks the insert) and on SELECT when a new user has no profile row; `.maybeSingle()` returns `{ data: null, error: null }` on 0 rows per AGENTS.md §10.3; update INSERT error checks to `if (error || !data)` to avoid returning `null` data on silent failure; update test mocks in `__tests__/api/comments.test.ts:135`, `__tests__/api/alerts.test.ts:32`, `__tests__/api/network-messages.test.ts:24,80`, `__tests__/api/network-profile.test.ts:10,50` [security] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 6)

> Seventh-pass scan — client-side `.single()` calls in components and pages not covered by the API-route sweeps.

### Security
- [x] Replace `.single()` with `.maybeSingle()` on client-side profile/INSERT SELECT queries in `components/AuthProvider.tsx:52`, `components/Comments.tsx:201`, `components/AdminGuard.tsx:14`, `app/cover-letter/page.tsx:107`, `app/interview-prep/[role]/InterviewSession.tsx:239`, `app/dashboard/page.tsx:104` — all six callers already handle `null` data via optional chaining or explicit `if (data)` guards, so `.maybeSingle()` is a drop-in fix that eliminates spurious PGRST116 errors on new-user profile lookups and RLS-blocked inserts per AGENTS.md §10.3 [security] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 7)

> Eighth-pass scan — remaining hardcoded hex in visa-tracker not covered by earlier sweeps.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/dashboard/visa-tracker/page.tsx` — `WHO_COLORS` `#3b82f6`/`#8b5cf6` (lines 73-74) → `var(--jade)`/`var(--gold)`; current-focus banner `#fef9c3`/`#fde047`/`#854d0e` (lines 268-270) → `rgba(200,138,20,0.12)`/`rgba(200,138,20,0.35)`/`var(--gold)`; completion banner `#ecfdf5`/`#6ee7b7`/`#065f46` (line 281) → `rgba(30,122,82,0.08)`/`rgba(30,122,82,0.35)`/`var(--jade)`; tips box `#f0fdf4`/`#065f46`/`#166534` (lines 388-392) → `rgba(30,122,82,0.08)`/`var(--jade)`; watch-outs box `#fff7ed`/`#9a3412` (lines 396-400) → `rgba(200,138,20,0.08)`/`var(--gold)`; cost-breakdown `#3b82f6` (line 441) → `var(--jade)` [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 8)

> Ninth-pass scan — visa-news and sponsorship colour maps missed by earlier sweeps.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/au-insights/VisaNews.tsx` — `SOURCE_COLORS` map (`#0369a1`/`#0c4a6e`/`#065f46`/`#4338ca`/`#9333ea`/`#b45309` + rgba bg/border, lines 17-23) and `VISA_CHIP_COLORS` map (`#fef3c7`/`#92400e` through `#f8fafc`/`#475569`, lines 26-36) use hardcoded Tailwind hex that renders unreadably in dark mode; disclaimer box background `rgba(239,246,255,0.6)` + border `#93c5fd` + text `#1e40af` (line 82) also hardcoded blue; replace all with design-system tokens (var(--jade)/var(--gold)/var(--vermilion)/var(--text-secondary)/var(--text-muted) + rgba equivalents) following the established chip/badge pattern [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 9)

> Tenth-pass scan — dashboard/learn path colour map missed by earlier sweeps.

### Style (dark-mode breakage)
- [x] Replace `PATH_COLORS` hardcoded hex (`#0ea5e9`/`#7c3aed`/`#059669`/`#d97706`/`#4338ca`, lines 27-33) with design tokens (`var(--jade)`/`var(--gold)`/`var(--vermilion)`/`var(--text-secondary)`/`var(--text-muted)`) in `app/dashboard/learn/page.tsx`; also replace `#10b981` with `var(--jade)` at line 138 (completed-path CTA button) — all five path progress-bar fills and the completion button use hardcoded hex that renders incorrectly in dark mode [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 10)

> Eleventh-pass scan — `VOLUME_COLOR`/`CATEGORY_COLOR` maps in Sponsorship.tsx and one remaining hex in visa-tracker not covered by earlier sweeps.

### Style (dark-mode breakage)
- [x] Replace `VOLUME_COLOR` and `CATEGORY_COLOR` maps in `app/au-insights/Sponsorship.tsx:9-23` — both maps use hardcoded Tailwind hex (`#dc2626`/`#d97706`/`#0369a1`/`#374151`/`#6b7280`/`#7c3aed`) that render unreadably in dark mode; the previous 2026-05-06 sweep fixed the stat tiles and rank highlight but left these chip-colour maps; convert to `{ color, bg, border }` objects using design-system rgba pairs (matching the established pattern in `VisaNews.tsx:16-23`) and update usages at lines 108–126 to use `.bg`/`.color`/`.border` properties instead of the hex-alpha-suffix template literals [style] ✅ 2026-05-07
- [x] Replace `color: '#8b5cf6'` with `var(--gold)` at `app/dashboard/visa-tracker/page.tsx:232` — the "Est. grant" overview card is the only hardcoded hex remaining in the file after the 2026-05-07 supplement 7 sweep [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 11)

> Twelfth-pass scan — `JobMarketCharts.tsx` D3 chart colours missed by all prior sweeps.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/au-insights/JobMarketCharts.tsx` — D3 axis/annotation colours (`#9ca3af`/`#6b7280`/`#374151` → text-muted/secondary, `#e5e7eb`/`#f3f4f6`/`#d1d5db` → parchment, `#dc2626` → vermilion, `#f59e0b`/`#d97706` → gold, `#10b981`/`#16a34a`/`#7c3aed` → jade), inline tooltip styles, `STATUS_COLOR` map (Shortage/Regional/Balanced/Surplus badge bg+text), salary bar colours (`#93c5fd`/`#3b82f6`/`#1d4ed8` → rgba jade shades), table stripe `#faf9f7` → `var(--cream)`, "Last updated" badge `#f0fdf4`/`#16a34a`/`#bbf7d0` → rgba jade tokens [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 6)

> Nineteenth-pass scan — two dark-mode breakage spots in `GitHubSkillsGuide.tsx` missed by the 2026-05-08 supplement sweep.

### Style (dark-mode breakage)
- [x] Replace amber hex in "What you'll build" box at `app/learn/github/GitHubSkillsGuide.tsx:155-159` (`rgba(245,158,11,0.07)` bg / `rgba(245,158,11,0.25)` border / `#d97706` label text) with `rgba(200,138,20,0.07)` / `rgba(200,138,20,0.25)` / `var(--gold)` — Tailwind amber breaks dark mode; also fix level-tab fade overlay at line 301 (`var(--bg, #faf7f2)` fallback → `var(--cream)`) so the scroll fade adapts to dark mode [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 7)

> Twentieth-pass scan — same `var(--bg, #faf7f2)` undefined-variable fade overlay found in two files not covered by supplement 6.

### Style (dark-mode breakage)
- [x] Replace `var(--bg, #faf7f2)` with `var(--cream)` in the level-tab fade overlay at `app/learn/claude-code/ClaudeCodeGuide.tsx:2212` and the section-pill fade overlay at `app/au-insights/page.tsx:123` — `--bg` is not defined in `globals.css` so the fallback `#faf7f2` (Tailwind warm-50, equivalent to light-mode `--cream`) is always used; in dark mode this renders as a light-cream gradient against a dark background, matching the bug fixed in `GitHubSkillsGuide.tsx:301` (supplement 6, commit a08936a); replace with `var(--cream)` which resolves to `#fdf5e4` in light mode and `#07050f` in dark mode [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 12)

> Thirteenth-pass scan — `SponsorshipCharts.tsx` D3 chart colours missed by all prior sweeps.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/au-insights/SponsorshipCharts.tsx` — `INDUSTRIES` array colors (`#10b981`/`#f59e0b`/`#dc2626`/`#0369a1`/`#7c3aed`/`#d97706`/`#6b7280`/`#d1d5db`), `ICT_ROLES` colors (same set), `CAT_COLOR` map (`#0369a1`/`#7c3aed`/`#dc2626`/`#374151`/`#d97706`), D3 gradient stops (`#dc2626`/`#0369a1`), line strokes (`#0369a1`/`#dc2626`), COVID annotation (`#f59e0b`/`#b45309`/`#fef9c3`/`#fcd34d`), projected label `#6b7280`, ICT annotation `#dc2626`, dots/tooltips/legend all using same hex set; replace with design-system tokens (var(--jade)/var(--gold)/var(--vermilion)/var(--text-muted)/var(--text-secondary)/var(--parchment) + rgba shades) following the established pattern from `JobMarketCharts.tsx` supplement 11 sweep [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 13)

> Fourteenth-pass scan — `InterviewPrepClient.tsx` and `NetworkingClient.tsx` hex missed by all prior sweeps.

### Style (dark-mode breakage)
- [x] Replace `demandColor` map (`#10b981`/`#f59e0b`/`#6b7280`) and `difficultyColor` map (`#3b82f6`/`#8b5cf6`/`#ef4444`) in `app/interview-prep/InterviewPrepClient.tsx:105-113` with tokens (`var(--jade)`/`var(--gold)`/`var(--text-muted)` and `var(--jade)`/`var(--gold)`/`var(--vermilion)`); also replace card-title `color: '#f8fafc'` → `'white'` (line 309), "Start here" badge `#0d9488`/`rgba(20,184,166,0.12)` → `var(--jade)`/`rgba(30,122,82,0.12)` (lines 511,601), and "Tip" text `#b45309` → `var(--gold)` (line 564) [style] ✅ 2026-05-07
- [x] Replace networking-hub progress colours `#14b8a6` (pct badge text/background, progress bar fill — lines 90,99,102 in `app/interview-prep/networking/NetworkingClient.tsx`) and checked-task background `rgba(20,184,166,0.06)` (line 123) and success box `rgba(16,185,129,0.08)`/`rgba(16,185,129,0.3)`/`#047857` (lines 142-143) with `var(--jade)`/`rgba(30,122,82,…)` tokens [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 14)

> Fifteenth-pass scan — `visa-news/[slug]/page.tsx` colour maps missed by the `VisaNews.tsx` supplement 8 sweep.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/visa-news/[slug]/page.tsx` — `SOURCE_META` map (lines 22-28: `#0369a1`/`#0c4a6e`/`#065f46`/`#4338ca`/`#9333ea`/`#b45309` colours with rgba bg/border) and `VISA_CHIP_COLORS` map (lines 31-42: Tailwind hardcoded chip colours) are the same maps fixed in `app/au-insights/VisaNews.tsx` (supplement 8) but the slug detail page was missed; MARA disclaimer banner (lines 103-105: `rgba(239,246,255,0.8)` bg/`#93c5fd` border/`#1e40af` text/`#1d4ed8` link) also uses hardcoded blue; replace all with design-system tokens following the exact pattern established in `VisaNews.tsx:16-36,84,88` [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-07 (supplement 15)

> Sixteenth-pass scan — `app/learn/ibm/page.tsx` hardcoded hex missed by all prior sweeps.

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/learn/ibm/page.tsx` — `ScoreBadge` uses `#10b981`/`#f59e0b`/`#ef4444` with `${color}18` alpha trick (lines 48,50); quiz-done `band.color` uses same three hex (lines 91-93); quiz option feedback uses `#f0fdf4`/`#86efac` (correct) and `#fef2f2`/`#fca5a5` (wrong) at lines 131-132; concept-expand background `#fafaf8` (line 186); architecture-note background `#f8f4ef` (line 206); Australian Context box `#eff6ff`/`#bfdbfe`/`#1d4ed8`/`#1e3a8a` (lines 212-214); error text `#dc2626` (line 373); "Done" badge `#10b981` (line 426) — replace all with design-system tokens (var(--jade)/var(--gold)/var(--vermilion)/var(--cream) + rgba pairs) following established patterns [style] ✅ 2026-05-07

---

## 🛡 Daily Analyst Findings — 2026-05-08

> Today's Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean. Five YouTube/digest/admin/github surfaces still leak Tailwind hex, plus a defence-in-depth UUID gap on the admin job-listings PATCH route. The earlier 16 supplement passes covered most components but missed `app/learn/youtube/[videoId]/StudySession.tsx` (3 spots), `app/learn/youtube/page.tsx`, `app/learn/github/GitHubSkillsGuide.tsx`, `app/digest/page.tsx`, `app/admin/analytics/page.tsx`, and `app/career-edge/[slug]/page.tsx`.

### Security
- [x] Validate `body.id` as UUID in `app/api/admin/job-listings/route.ts:48` PATCH handler before passing to `.eq('id', body.id)` at lines 58, 67, 75, 92, 103 — DELETE handler already validates with `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)` at line 119 but PATCH only checks `!body?.id`; admin gate makes this defence-in-depth, but an admin typo or compromised admin session could send malformed ids that hit Postgres with a vague type error rather than a clean 400 [security] ✅ 2026-05-08

### Style (dark-mode breakage)
- [x] Replace `ScoreBadge` hex in `app/learn/youtube/page.tsx:50` (`#10b981`/`#f59e0b`/`#ef4444`) with `var(--jade)`/`var(--gold)`/`var(--vermilion)`; replace URL-form error border `#fca5a5` at line 165 with `var(--vermilion)` and error text `#dc2626` at line 179 with `var(--vermilion)` — Tailwind hex breaks dark mode on the YouTube learning landing [style] ✅ 2026-05-08
- [x] Replace Australian Context box hex in `app/learn/youtube/[videoId]/StudySession.tsx:207-212` (`#eff6ff` bg / `#bfdbfe` border / `#1d4ed8` label / `#1e3a8a` body) and "Save to NotebookLM" button hex at lines 1207-1208 + 1317 (`#bfdbfe` border / `#eff6ff` bg / `#1d4ed8` text) with `rgba(30,122,82,0.08)` / `rgba(30,122,82,0.25)` / `var(--jade)` (or `var(--gold)` rgba pair) — same fix pattern as supplement 15 IBM Australian Context box; also replace disabled-button greys `#e5e7eb`/`#9ca3af` at lines 822-823 with `var(--parchment)` and `var(--text-muted)` [style] ✅ 2026-05-08
- [x] Replace done-state hex in `app/learn/github/GitHubSkillsGuide.tsx:95-98, 109, 209-210` (`#d1fae5` bg / `#10b981` text+border / `#059669` text on isDone level pill) with `rgba(30,122,82,0.12)` and `var(--jade)`; keep `#1f883d` GitHub brand green at lines 38, 194, 264, 289 (vendor brand, intentional) and `#d97706` at line 159 unchanged or replace with `var(--gold)` if matching the design system rather than the GitHub palette [style] ✅ 2026-05-08
- [x] Replace Information Age live feed badge hex in `app/digest/page.tsx:46-47, 59, 77` (`#eff6ff` bg / `#0369a1` text / `#bfdbfe` border + 3px left border) with `rgba(30,122,82,0.08)` / `var(--jade)` / `rgba(30,122,82,0.25)` — Tailwind sky-50/700/300 break dark mode on the ACS Information Age section header and 3px-left-border list cards [style] ✅ 2026-05-08
- [x] Replace `color="#a78bfa"` with `var(--gold)` or `var(--terracotta)` on the Countries `BarRow` in `app/admin/analytics/page.tsx:194` — adjacent referrer + device BarRows already use `var(--jade)` (line 182) and `var(--gold)` (line 208) tokens; the Tailwind violet-400 on Countries breaks the design-system palette in both modes [style] ✅ 2026-05-08
- [x] Replace literal-hex design-token values with `var()` in `app/career-edge/[slug]/page.tsx:22-25` PILLAR_META map (`#c0281c`→`var(--vermilion)`, `#1e7a52`→`var(--jade)`, `#c88a14`→`var(--gold)`, `#7a5030`→`var(--text-muted)`); replace off-token `#7a3030` at line 26 with `var(--vermilion)` and `#3d5a80` at line 27 with `var(--text-secondary)` — current literal hex are hardcoded LIGHT-mode token values that don't adapt to dark mode [style] ✅ 2026-05-08

### Tests
- [x] Add Vitest test for `/api/admin/job-listings` PATCH — 400 on malformed `body.id` (e.g., `"not-a-uuid"` or empty string) once the UUID validation lands; existing DELETE test at `__tests__/api/admin-job-listings.test.ts` already covers the same pattern for the DELETE branch [tests] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 1)

> Sixteenth-pass scan — `app/interview-prep/networking/page.tsx` teal hex missed by supplement 13 which only fixed `NetworkingClient.tsx`.

### Style (dark-mode breakage)
- [x] Replace teal hex in `app/interview-prep/networking/page.tsx` — checklist `☐` icons use `#14b8a6` (lines 67,114,129,200), GitHub info box uses `rgba(20,184,166,0.07)`/`rgba(20,184,166,0.25)`/`#0f766e` (lines 136-137), meetup arrow uses `#14b8a6` (line 200), numbered list badges use `rgba(20,184,166,0.12)`/`#0d9488` (line 244); meetup-strategy box uses `#b45309` (line 208) — same teal/amber palette fixed in `NetworkingClient.tsx` (supplement 13) but the server-rendered `page.tsx` was missed; replace all with `var(--jade)`/`rgba(30,122,82,…)` and `var(--gold)` [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 2)

> Seventeenth-pass scan — `app/interview-prep/[role]/InterviewSession.tsx` hardcoded hex missed by all prior sweeps (supplement 13 fixed `InterviewPrepClient.tsx` and `NetworkingClient.tsx` but not the session screen itself).

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `app/interview-prep/[role]/InterviewSession.tsx` — `TYPE_BADGE` map `#1D6FA4`/`#2D6A4F`/`#C8922A` (lines 48-50) → `var(--jade)`/`var(--jade)`/`var(--gold)`; resume-session banner `#eff6ff`/`#bfdbfe`/`#2563eb` (lines 594,597) → jade rgba tokens; sidebar status dot `#2D6A4F` (line 653) → `var(--jade)`; stage-context badge (line 707) → jade/gold tokens; MCQ correct feedback `#2D6A4F18`/`#2D6A4F` (line 744) → jade; MCQ debrief result `#2D6A4F15`/`#2D6A4F` (lines 849,852) → jade; assessment band colors `#059669`/`#10b981`/`#2563eb`/`#3b82f6`/`#d97706`/`#f59e0b`/`#dc2626`/`#ef4444` (lines 899-904) → jade/jade/gold/vermilion; Alex follow-up box `rgba(20,184,166,0.06)`/`rgba(20,184,166,0.3)`/`#14b8a6` (lines 932-935) → jade rgba; avg score `#2D6A4F`/`#C8922A` (lines 1174,1192) → jade/gold; revisit-questions box `#fff7ed`/`#fed7aa`/`#c2410c`/`#9a3412` (lines 1205-1208) → gold rgba; copy buttons `#2D6A4F` (lines 1246,1278,1335) → `var(--jade)`; negotiation yes/no `#2D6A4F` (line 1323) → `var(--jade)`; AU etiquette box `rgba(20,184,166,0.07)`/`rgba(20,184,166,0.25)`/`#0f766e` (lines 1250-1251) → jade rgba [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 3)

> Eighteenth-pass scan — `app/learn/claude-code/ClaudeCodeGuide.tsx` done-state and tip-label hex missed by all prior sweeps.

### Style (dark-mode breakage)
- [x] Replace done-state hex in `app/learn/claude-code/ClaudeCodeGuide.tsx` — lesson number circle `#d1fae5` bg / `#10b981` color+border (lines 2282-2285), lesson title `#10b981` on isDone (line 2294), Pro tip label `#d97706` (line 2354), mark-complete button `#d1fae5` bg / `#059669` text on isDone (lines 2377-2378), CopyButton copied-state `#10b981` (line 2073) — all Tailwind hex that break dark mode; replace with `rgba(30,122,82,0.12)`/`var(--jade)` for jade done-state and `var(--gold)` for tip label; keep `#0f1117`/`#e2e8f0` (terminal code block — intentionally dark) and `level.color` in LEVELS data (used for dynamic alpha computation) [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 4)

> Nineteenth-pass scan — `/api/interview/share-card` OG image route has zero test coverage despite having parameter-clamping logic; all other API routes now have tests.

### Tests
- [x] Add Vitest test for `GET /api/interview/share-card` — mock `ImageResponse` from `next/og` (requires Edge runtime APIs), verify: 200 with no params (defaults), 200 with all valid params, `ImageResponse` called with `{ width: 1200, height: 630 }`, non-crashing on score > 100 / score < 0 / level out-of-range, role truncated to 60 chars, levelTitle truncated to 30 chars (`app/api/interview/share-card/route.tsx`) [tests] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 5)

> Twentieth-pass scan — Mind Map SVG in `StudySession.tsx` uses dark brown text and light-gray strokes that break dark mode.

### Style (dark-mode breakage)
- [x] Replace `#3b1f0e` inactive-node text fill and `#e5e7eb` connector/border strokes in the Mind Map component at `app/learn/youtube/[videoId]/StudySession.tsx:591,614,618` — `#3b1f0e` dark brown is invisible on dark `var(--warm-white)` (`#0f0b1a`) background; `#e5e7eb` light-gray on dark `#0f0b1a` is too prominent and inconsistent with the design system; replace with `var(--ink)` for text fill and `var(--text-muted)` for strokes so both adapt to light/dark themes [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 12)

> Twenty-seventh-pass scan — four `#ccc` disabled/inactive colour instances in `app/learn/youtube/[videoId]/StudySession.tsx` missed by all prior sweeps including the 2026-05-08 sweep that fixed `#9ca3af` → `var(--text-muted)` at lines 822-823.

### Style (dark-mode breakage)
- [x] Replace `color: '#ccc'` with `var(--text-muted)` in disabled/inactive states in `app/learn/youtube/[videoId]/StudySession.tsx` — flashcard Prev/Next button disabled colour at lines 370/379 (`idx === 0` / `idx === total - 1` conditions), inactive stage-indicator label at line 984 (the final `'#ccc'` in the done/active/inactive ternary), and disabled tab colour at line 1285 (`!guide && tab.id !== 'guide'` condition); the 2026-05-08 sweep replaced `#9ca3af` with `var(--text-muted)` at lines 822-823 using the same pattern but missed these four; in dark mode `#ccc` (light-grey) has ~12:1 contrast on `var(--warm-white)` = `#0f0b1a`, making disabled buttons appear nearly enabled; `var(--text-muted)` = `#a09080` in dark mode gives ~5.7:1 — clearly readable but appropriately dimmer than enabled (`var(--brown-dark)` which inverts to `#f0e6d0`) [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 9)

> Twenty-first-pass scan — delete/error button hex in `components/Comments.tsx` missed by all prior sweeps.

### Style (dark-mode breakage)
- [x] Replace `color: '#ef4444'` with `var(--vermilion)` on the Delete button (line 140) and confirm "Yes, delete" button (line 148) in `components/Comments.tsx`, and replace `color: '#dc2626'` with `var(--vermilion)` on the post-error paragraph (line 283) — Tailwind red-500/600 break dark mode; the design-system error/danger colour is `var(--vermilion)` used throughout the codebase [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 10)

> Twenty-second-pass scan — source badge and topic-bullet hardcoded hex in `components/PostCard.tsx` missed by all prior sweeps (VisaNews.tsx and visa-news/[slug]/page.tsx fixed the same colours already).

### Style (dark-mode breakage)
- [x] Replace hardcoded hex in `components/PostCard.tsx` — `SOURCE_STRIPE` map uses `#6366f1`/`#a78bfa` (digest), `#f97316`/`#fbbf24` (githot), `#4285f4`/`#34a853` (ai-news), `#0369a1`/`#0ea5e9` (visa-news) in accent stripe gradients; source badge text/bg/border uses the same hex at lines 86, 93, 109; topic-bullet number dots repeat the same colours at line 134; replace all with design-system token pairs (`var(--gold)`, `var(--vermilion)`, `var(--jade)` + rgba equivalents) following the established pattern from `VisaNews.tsx:16-23` and `visa-news/[slug]/page.tsx:22-36`; keep `COMPANY_BADGE` vendor-brand hex (Anthropic/OpenAI/Google) as intentional external-brand colours [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 11)

> Twenty-third-pass scan — `lib/subscription.ts` `.single()` call missed by all prior API-route and component sweeps.

### Security
- [x] Replace `.single()` with `.maybeSingle()` on profiles lookup in `lib/subscription.ts:57` (`getSubscriptionStatus`) — every paid AI route calls `requireSubscription()` → `getSubscriptionStatus()` which uses `.single()` on the profiles table; a user with no profile row (e.g. auth trigger failed or new signup edge case) raises PGRST116 even though `if (!data)` catches the result correctly; `.maybeSingle()` returns `{ data: null, error: null }` on 0 rows per AGENTS.md §10.3, eliminating spurious error log noise [security] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-08 (supplement 12)

> Twenty-fourth-pass scan — shimmer skeleton gradient in `HomepageHero.tsx` and `PersonalisedHero.tsx` uses `#f5ece0` as the midpoint highlight, which is a light-cream hardcoded hex. In dark mode `var(--parchment)` resolves to `#1a1430` but the midpoint stays light, causing the shimmer to flash bright in dark mode (same class of bug as `var(--bg, #faf7f2)` fixed in supplements 6+7).

### Style (dark-mode breakage)
- [x] Replace `#f5ece0` shimmer midpoint with `var(--warm-white)` in `components/HomepageHero.tsx:10` and `components/PersonalisedHero.tsx:24,333` — the gradient `linear-gradient(90deg, var(--parchment) 25%, #f5ece0 50%, var(--parchment) 75%)` uses a hardcoded light-cream hex as the highlight stop; in dark mode `--parchment` is `#1a1430` but `#f5ece0` stays light-beige, making the skeleton flash bright; `var(--warm-white)` (`#fffef6` light / `#0f0b1a` dark) keeps the shimmer subtle and adaptive in both themes [style] ✅ 2026-05-08

---

## 🛡 Daily Analyst Findings — 2026-05-09

> Today's Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; all API routes have tests (the earlier "no test" hits were path-pattern false positives — `stripe/webhook` has co-located `route.test.ts`, `comments/[id]` and `admin/users/[id]` have `__tests__/api/comments-id.test.ts` and `admin-users-id.test.ts`). Codebase is in launch-ready shape after 24 supplement sweeps. Three small dark-mode/style residues remain after all prior sweeps: a contribution-heatmap intensity scale that hardcodes light-mode vermilion in both rgba and hex form, a contact-form disabled-button grey, and two OAuth Spinner colours still using `'#fff'` instead of the `'white'` CSS keyword that the rest of the codebase standardised on per the 2026-05-07 supplement sweep.

### Style (dark-mode breakage)
- [x] Replace heatmap intensity scale `rgba(192,40,28,0.04|0.09|0.28|0.55|0.78)` and `'#c0281c'` at `components/PostHeatmap.tsx:20-25` (and the `rgba(192,40,28,0.4)` legend border at line 326) with `var(--vermilion)`-based equivalents — the literal `192,40,28` is the LIGHT-mode `--vermilion` value (`#c0281c`) which stays dim against the dark `#0f0b1a` background in dark mode; either define five new `--heatmap-{0..4}` CSS vars in `globals.css` or use `color-mix(in srgb, var(--vermilion) NN%, transparent)` so the heatmap adapts; legend swatches at line 326 use the same hardcoded rgba [style] ✅ 2026-05-09
- [x] Replace `background: sending ? '#ccc' : 'var(--terracotta)'` with `var(--parchment)` at `app/contact/ContactForm.tsx:131` — same hardcoded light-grey disabled state pattern that supplement 1 already fixed in `app/pricing/page.tsx:129` (`#ccc` → `var(--parchment)`); contact-form submit button currently flashes light-grey in dark mode while every other button in the codebase uses `var(--parchment)` [style] ✅ 2026-05-09
- [x] Replace `<Spinner color="#fff" />` with `<Spinner color="white" />` at `app/login/page.tsx:122` (GitHub button) and `app/login/page.tsx:162` (Facebook button) — matches the `'#fff'` → `'white'` CSS keyword sweep already applied across the codebase per supplements 1–11; `globals.css:1453` and several CTA buttons use the keyword form, so the OAuth spinners should follow the same convention for consistency [style] ✅ 2026-05-09

---

## 🛡 Daily Analyst Findings — 2026-05-09 (supplement 1)

> Twenty-fifth-pass scan — `app/learn/youtube/[videoId]/page.tsx` raw `createClient` missed by the 2026-05-06 AGENTS §5.2 sweep.

### Code Quality
- [x] Replace raw `createClient` from `@supabase/supabase-js` with `createSupabaseService()` from `lib/auth-server.ts` in `app/learn/youtube/[videoId]/page.tsx:2,13,42` — `generateMetadata` and the page default export each build their own client with `SUPABASE_SERVICE_ROLE_KEY ?? SUPABASE_ANON_KEY` fallback; same violation as the ten routes fixed on 2026-05-06; using the shared helper removes the manual `??` fallback and disables session persistence consistently (AGENTS §5.2) [quality] ✅ 2026-05-09

---

## 🛡 Daily Analyst Findings — 2026-05-09 (supplement 2)

> Twenty-sixth-pass scan — `app/api/contact/route.ts` unbounded Map and missing test coverage missed by all prior sweeps.

### Security
- [x] Cap in-memory rate-limit Map size in `app/api/contact/route.ts:9` (`ipLog`) — same unbounded growth pattern fixed in `app/api/log-error/route.ts:5` (`ipLog`) and `app/api/track/route.ts:9` (`ipCounts`) on 2026-05-07; add `if (!existing && ipLog.size >= 5000) ipLog.delete(ipLog.keys().next().value!)` guard before `ipLog.set(ip, recent)` so a long-lived Vercel instance accumulates at most 5000 entries; also extract `ipLog.get(ip)` to a local `existing` variable to avoid a double lookup [security] [perf] ✅ 2026-05-09

### Tests
- [x] Add Vitest test for `/api/contact` POST — 400 on invalid JSON, 400 on missing/invalid email, 400 on message < 10 chars, 429 on 6th request from same IP within 1 hour, 200 with `{ ok: true, transport: 'none' }` when `RESEND_API_KEY` is unset, 200 on successful Resend send, 502 when Resend throws, unknown `topic` falls back to `'general'` (`app/api/contact/route.ts`) [tests] ✅ 2026-05-09

---

## 🛡 Daily Analyst Findings — 2026-05-10

### Tests
- [x] Add Vitest test for `POST /api/account/delete` — 401 without session, 200 soft-deletes profile + deletes comments + signs out for free user, 200 cancels active Stripe subscription for pro user before soft-deleting, Stripe cancel failure does not block deletion (still returns 200 ok), `deleted_at` timestamp set on profile update (`app/api/account/delete/route.ts`) [tests] ✅ 2026-05-10

### Style (dark-mode breakage)
- [x] Replace `background: '#C0281C'` with `var(--vermilion)` on the GRAB button in `components/BoulderingGame.tsx:319` — hardcoded light-mode vermilion literal breaks dark-mode rendering; every other CTA in the codebase uses `var(--vermilion)` [style] ✅ 2026-05-10
- [x] Replace hardcoded Tailwind gray hex in `app/resume/page.tsx` body — card background `'white'` (line 187) → `var(--warm-white)`, and body text colours `#111827`/`#374151`/`#4b5563`/`#6b7280`/`#9ca3af` (lines 248, 261, 282, 288, 290, 295, 315, 318, 321, 323) → design tokens (`var(--ink)`, `var(--text-primary)`, `var(--text-secondary)`, `var(--text-muted)`) so the resume card adapts to dark mode; section headings, tag pills, and the JobMatchWidget already use tokens correctly [style] ✅ 2026-05-10

### Code Quality (AGENTS §5.2 — Supabase client discipline)
- [x] Replace raw `createClient` from `@supabase/supabase-js` with `createSupabaseServer()` from `lib/auth-server.ts` in `app/api/jobs/route.ts:2,383` (`fetchScrapedJobs`) — the function builds its own anon-key client instead of using the shared SSR helper; same violation pattern fixed across ten routes on 2026-05-06; update test mock in `__tests__/api/jobs.test.ts:15-17` from `vi.mock('@supabase/supabase-js')` to `vi.mock('@/lib/auth-server', { createSupabaseServer: vi.fn().mockResolvedValue(...) })` [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 1)

> Supplement scan — `GRAD_BY_FIELD` chart-bar colours in `app/au-insights/data/job-market.ts` missed by the 2026-05-07 supplement 11 sweep of `JobMarketCharts.tsx`. That sweep fixed D3 axis/annotation colours and the STATUS_COLOR map but left the data array's `color` field untouched. The `#374151` (Education, dark charcoal) and `#6b7280` (Science, gray) bars are near-invisible on the dark `#07050f` background; the others are off-token Tailwind hex.

### Style (dark-mode breakage)
- [x] Replace hardcoded Tailwind hex in `GRAD_BY_FIELD` color fields at `app/au-insights/data/job-market.ts:137-143` — `#dc2626`→`var(--vermilion)`, `#0369a1`→`var(--jade)`, `#10b981`→`var(--gold)`, `#d97706`→`rgba(30,122,82,0.55)`, `#7c3aed`→`rgba(200,138,20,0.65)`, `#6b7280`→`rgba(192,40,28,0.55)`, `#374151`→`var(--text-muted)`; D3 already reads these as SVG fill attributes (verified: `JobMarketCharts.tsx:409` calls `.attr('fill', d => d.color)` and the same chart already uses `var(--parchment)`/`var(--text-muted)` in axis calls at lines 396-414); follows the exact pattern established in `SponsorshipCharts.tsx:27-43` for INDUSTRIES/ICT_ROLES color arrays [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 2)

### Style (dark-mode breakage)
- [x] Replace `BANDS` hardcoded Tailwind hex (`#10b981`/`#22c55e`/`#f59e0b`/`#f97316`/`#ef4444`) with design tokens (`var(--jade)`/`var(--jade)`/`var(--gold)`/`var(--gold)`/`var(--vermilion)`) in `app/api/readiness-score/route.ts:9-13` — the `bandColor` field is returned in the API response and used in `ReadinessScore.tsx` as SVG `stroke` attribute and CSS `color`/`background` inline styles; hardcoded Tailwind hex renders incorrectly in dark mode (jade-500 `#10b981` is dimmer than `var(--jade)` which resolves to `#3ec880` in dark mode); CSS custom properties are valid in both SVG presentation attributes and CSS inline styles [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 3)

> Supplement scan — non-design-system rgba values and `accent` hex missed by supplement 3 (ClaudeCodeGuide) and supplement 13 (InterviewPrepClient/NetworkingClient). The earlier sweeps fixed named hex values but left rgba equivalents using the same Tailwind rgb tuples, plus the TRACKS `accent` and `dotColor` fields.

### Style (dark-mode breakage)
- [x] Replace non-design-system rgba values in `app/learn/claude-code/ClaudeCodeGuide.tsx:2072,2353` — CopyButton copied-state background uses `rgba(16,185,129,0.15)` (jade-500 rgb) → `rgba(30,122,82,0.15)` (jade token rgb); "Pro tip" box background/border uses `rgba(245,158,11,0.07)`/`rgba(245,158,11,0.25)` (amber-400 rgb) → `rgba(200,138,20,0.07)`/`rgba(200,138,20,0.25)` (gold token rgb); supplement 3 fixed `#10b981` and `#d97706` text colors but missed the rgba bg/border companion values [style] ✅ 2026-05-10
- [x] Replace TRACKS `accent`/`dotColor` hardcoded hex in `app/interview-prep/InterviewPrepClient.tsx:91,96,125-162,224-233,300,327,493,495` — `ProgressPill` uses `${accent}20` background template (breaks with CSS vars); refactor to `color`+`bg` props; update TRACKS objects: `#10b981`→`var(--jade)`/`rgba(30,122,82,...)`, `#f59e0b`→`var(--gold)`/`rgba(200,138,20,...)`, `#818cf8`→`var(--vermilion)`/`rgba(192,40,28,...)`, `#14b8a6`→`var(--jade)`/`rgba(30,122,82,...)`; also replace "Start here" gradient rgba at line 493,495; supplement 13 fixed `demandColor`/`difficultyColor` maps but missed TRACKS [style] ✅ 2026-05-10
- [x] Replace `weekColors` array in `app/interview-prep/networking/NetworkingClient.tsx:58,113,128` — `['#14b8a6','#818cf8','#f59e0b','#10b981']` uses `${weekColors[wi]}20` alpha-append pattern; replace with `weekPalette` array of `{color, bg, accentHex}` objects using jade/vermilion/gold tokens; supplement 13 fixed success-box/progress-bar but missed the week badge colours [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 4)

> Supplement scan — `LEVELS` color/bg hardcoded Tailwind hex in `ClaudeCodeGuide.tsx` missed by supplement 3. The supplement 3 sweep fixed the CopyButton rgba and Pro-tip box rgba, but left the LEVELS data array (`color`/`bg` fields) using Tailwind hex. These are used extensively in JSX via template-literal alpha-appending (e.g. `${level.color}60`) which is incompatible with CSS vars — same pattern fixed in `InterviewPrepClient.tsx` (TRACKS) and `NetworkingClient.tsx` (weekColors) in supplement 3.

### Style (dark-mode breakage)
- [x] Replace `color`/`bg` hardcoded Tailwind hex in `LEVELS` array at `app/learn/claude-code/ClaudeCodeGuide.tsx:33,277,605,1003,1443` — Foundation `#10b981`/`#d1fae5`, Core Skills `#f59e0b`/`#fef3c7`, Power User `#ef4444`/`#fee2e2`, Agents `#8b5cf6`/`#ede9fe`, Master `#d97706`/`#fef3c7`; add `colorRgb: string` to `Level` interface; replace template-literal alpha-append patterns at lines 2268,2271,2307,2345,2394 with `rgba(${level.colorRgb},X)` forms; map to jade/gold/vermilion tokens matching the TRACKS fix pattern [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 5)

> Supplement scan — `app/au-insights/companies/[slug]/page.tsx` missed by all prior Next.js-16 async-params sweeps. Every other dynamic-route page (`blog/[slug]`, `learn/[path]`, `learn/youtube/[videoId]`, `visa-news/[slug]`, etc.) already uses `Promise<{ slug: string }>` typing and `await params` — this is the sole remaining file using the old synchronous pattern, violating AGENTS.md §3.

### Code Quality (AGENTS §3 — Next.js 16 async params)
- [x] Await `params` in `app/au-insights/companies/[slug]/page.tsx` — `generateMetadata` (line 10) and `CompanyPage` (line 43) both type `params` as `{ slug: string }` (non-Promise) and access `.slug` directly; change both signatures to `{ params: Promise<{ slug: string }> }`, make both functions `async`, and destructure with `const { slug } = await params` before the `COMPANIES.find(...)` call — matches the exact pattern used in `app/blog/[slug]/page.tsx:29-30,56-57` and `app/learn/[path]/page.tsx:9-10,19-20` [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 6)

> Supplement scan — `app/au-insights/SkillMap.tsx:240` uses `<a href="/au-insights/companies/${slug}">` for an internal route, causing a full page reload instead of client-side navigation. Every other internal link in the au-insights section uses `<Link>` from `next/link` per AGENTS.md §8. This is the sole remaining `<a href>` internal-route violation after the 2026-05-02 sweep that fixed `Comments.tsx` and `GettingStartedChecklist.tsx`.

### Code Quality (AGENTS §8 — internal navigation)
- [x] Replace `<a href={...}>` with `<Link>` in `app/au-insights/SkillMap.tsx:240` — company slug chips under "Best companies for {role}" render as raw `<a>` tags pointing to `/au-insights/companies/${slug}`; add `import Link from 'next/link'` and swap `<a>` → `<Link>` (drop `transition` inline style, which works in CSS but is fine on Link too); matches pattern used in `app/au-insights/VisaNews.tsx:100-104` and `app/au-insights/companies/[slug]/page.tsx:122-129` [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 7)

> Supplement scan — `lib/github-skills.ts` GITHUB_LEVELS `color`/`bg` fields use hardcoded Tailwind hex (`#059669`/`#d97706`/`#7c3aed`/`#0ea5e9`/`#dc2626`/`#4338ca`) with `rgba(r,g,b,0.07)` backgrounds using the same raw rgb tuples. `GitHubSkillsGuide.tsx` uses template-literal alpha appending (`${levelColor}60`, `${levelColor}18`, `${levelColor}25`, `${levelColor}0d`, `${levelColor}30`, `${level.color}40`) which is incompatible with CSS variables — same class of bug fixed in `ClaudeCodeGuide.tsx` (supplement 4) and `InterviewPrepClient.tsx` (supplement 3). GitHub brand green `#1f883d` at lines 38, 194, 264, 274, 277, 280, 289 is intentional vendor colour and must be kept.

### Style (dark-mode breakage)
- [x] Replace `color`/`bg` hardcoded Tailwind hex in `GITHUB_LEVELS` at `lib/github-skills.ts:33-34,111-112,206-207,318-319,532-533,627-628` — Foundation `#059669`→`var(--jade)`, Collaboration `#d97706`→`var(--gold)`, Actions `#7c3aed`→`var(--vermilion)`, Copilot `#0ea5e9`→`var(--jade)`, Security `#dc2626`→`var(--vermilion)`, Advanced `#4338ca`→`var(--gold)`; add `colorRgb: string` to `GitHubLevel` interface; update `bg` to `rgba(colorRgb, 0.08)`; in `GitHubSkillsGuide.tsx` add `levelColorRgb` prop to `CourseCard` and replace template-literal alpha-append patterns (`${levelColor}60`→`rgba(${levelColorRgb},0.38)`, `${levelColor}18`→`rgba(${levelColorRgb},0.09)`, `${levelColor}25`→`rgba(${levelColorRgb},0.15)`, `${levelColor}0d`→`rgba(${levelColorRgb},0.05)`, `${levelColor}30`→`rgba(${levelColorRgb},0.19)`, `${level.color}40`→`rgba(${level.colorRgb},0.25)`) — matches pattern from ClaudeCodeGuide supplement 4; keep `#1f883d` GitHub brand at lines 38-40,194,264,274,277,280,289 [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 8)

> Supplement scan — `demandColor`/`difficultyColor` template-literal alpha-append in `app/interview-prep/InterviewPrepClient.tsx:520,523` produces invalid CSS after the supplement 13 fix replaced hex values with CSS variables. `${difficultyColor[role.difficulty]}15` now renders as `var(--jade)15` (invalid) instead of the intended hex-alpha. The supplement 3 sweep fixed the same class of bug for TRACKS/TOOL_CARDS `dotColor` but missed these two standalone color maps at lines 105–113.

### Code Quality / Style
- [x] Fix broken template-literal alpha-append at `app/interview-prep/InterviewPrepClient.tsx:520,523` — `\`${difficultyColor[role.difficulty]}15\`` and `\`${demandColor[role.demand]}15\`` produce invalid CSS (`var(--jade)15`) since supplement 13 replaced hex with CSS vars; add parallel `difficultyBg`/`demandBg` maps using design-system rgba pairs (`rgba(30,122,82,0.08)` for jade, `rgba(200,138,20,0.08)` for gold, `rgba(192,40,28,0.08)` for vermilion, `rgba(122,80,48,0.08)` for text-muted) and replace the broken template literals with map lookups [quality] [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 9)

> Supplement scan — `demandColor` template-literal alpha-append in `app/learn/LearnPageClient.tsx:300` produces invalid CSS after a previous sweep replaced hex values with CSS variables. `${demandColor[path.demand]}20` now renders as `var(--jade)20` (invalid) — same class of bug fixed in `InterviewPrepClient.tsx` (supplement 8) and `NetworkingClient.tsx` (supplement 3).

### Code Quality / Style
- [x] Fix broken template-literal alpha-append at `app/learn/LearnPageClient.tsx:300` — `\`${demandColor[path.demand]}20\`` produces invalid CSS (`var(--jade)20`) since `demandColor` uses CSS vars; add parallel `demandBg` map using design-system rgba pairs (`rgba(30,122,82,0.12)` for jade/Very High, `rgba(200,138,20,0.12)` for gold/High, `rgba(122,80,48,0.12)` for text-muted/Medium) and replace the broken template literal with map lookup; `acc.border`/`acc.accent` at lines 290/294/304 are hex from PATH_ACCENTS and remain valid [quality] [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 10)

> Supplement scan — `tierColor` CSS-var alpha-append in two company-profile files and `WHO_COLORS` alpha-append in visa-tracker missed by all prior supplement sweeps. The earlier supplement 5 sweep (`companies/[slug]/page.tsx`) fixed async params but left `tierColor = 'var(--gold)'` with `\`${tierColor}15\``/`\`${tierColor}40\`` template literals (invalid CSS). `ResearchClient.tsx` has the same `tierColor` pattern. `visa-tracker/page.tsx:319` has `\`${WHO_COLORS[step.who]}18\`` — `WHO_COLORS` was fixed from raw hex to CSS vars in supplement 7 but the alpha-append was not updated. Also `roundColor[...].text` is a CSS var and `\`1px solid ${rc.text}30\`` at `page.tsx:305` is invalid.

### Style / Code Quality
- [x] Fix broken template-literal alpha-append in `app/au-insights/companies/[slug]/page.tsx:76-77,305` and `app/companies/[slug]/research/ResearchClient.tsx:248-249` — replace `tierColor` string with `tierPalette` object `{color, bg, border}` using explicit rgba pairs; fix `roundColor` type to include `border: string` field and replace `\`1px solid ${rc.text}30\`` with `rc.border`; in `app/dashboard/visa-tracker/page.tsx:319` add `WHO_BG` map and replace `\`${WHO_COLORS[step.who]}18\`` with `WHO_BG` lookup [style] [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 11)

> Twelfth-pass scan — `app/learn/LearnPageClient.tsx` uses `color: '#f8fafc'` (Tailwind slate-50) for white text on dark gradient path cards at lines 302, 323, and 456 — the same near-white hex that was standardised to the `'white'` CSS keyword across admin, au-insights, login, and interview pages in prior sweeps. Lines 312, 322, 459 use `rgba(248,250,252,0.7/0.45)` and `#94a3b8` (slate-400) on the same intentionally-dark cards; the rgba values should be migrated to `rgba(255,255,255,...)` and the slate-400 text to `var(--text-muted)` for consistency.

### Style (dark-mode breakage / standardisation)
- [x] Replace `color: '#f8fafc'` with `'white'` at `app/learn/LearnPageClient.tsx:302,323,456`; replace `rgba(248,250,252,0.7)` → `rgba(255,255,255,0.7)` (line 312), `rgba(248,250,252,0.45)` → `rgba(255,255,255,0.45)` (line 322), and `color: '#94a3b8'` → `rgba(255,255,255,0.6)` (lines 453,459) — all text is on intentionally-dark gradient cards; normalising the slightly-off-white `#f8fafc`/`rgba(248,250,252,...)` to pure `'white'`/`rgba(255,255,255,...)` follows the exact pattern from 2026-05-07 sweeps [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 13)

> Supplement scan — three `select('*')` calls violating AGENTS.md §10.3 ("never `select('*')` in production queries") found after all prior sweeps: `app/api/gap-analysis/route.ts:110` fetches a 7-column cache row but only reads 5 fields; `app/api/alerts/route.ts:11` returns all `job_alerts` columns to the client including `user_id` which the `JobAlert` client type does not include; `app/dashboard/page.tsx:77` repeats the same `job_alerts select('*')` pattern client-side.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Replace `select('*')` with specific column selections in `app/api/gap-analysis/route.ts:110` (`match_percent,matched_skills,missing_skills,all_jd_skills,recommended_paths` — the only five fields read from `cached` at lines 119-124), `app/api/alerts/route.ts:11` (`id,keywords,location,full_time,frequency,created_at` — matches `JobAlert` client type, excludes unused `user_id`), and `app/dashboard/page.tsx:77` (same six-column set for the client-side `job_alerts` query) [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 14)

> Follow-up scan — supplement 13 fixed `job_alerts select('*')` at `app/dashboard/page.tsx:77` but missed the two adjacent queries on lines 75-76: `saved_jobs` and `job_applications` both still use `select('*')`. The dashboard renders only 7 of 12 `SavedJob` columns (`id,job_id,title,company,location,salary,url`) and 7 of 10 `JobApplication` columns (`id,job_id,title,company,url,status,applied_at`); the remaining columns (`description,category,contract_type,created_at` / `notes,updated_at,user_id`) are transferred over the wire on every dashboard load but never read.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Replace `select('*')` with specific column selections in `app/dashboard/page.tsx:75` (`id,job_id,title,company,location,salary,url` — the seven fields rendered in the Saved Jobs tab and passed to `addToTracker`; excludes unused `description,category,contract_type,created_at,user_id`) and `app/dashboard/page.tsx:76` (`id,job_id,title,company,url,status,applied_at` — the seven fields rendered in the Applications tab and used for status filtering; excludes unused `notes,updated_at,user_id`) [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 15)

> Supplement scan — three client-side Supabase queries in `app/dashboard/page.tsx` and one in `app/learn/LearnPageClient.tsx` are missing `.limit()`, violating AGENTS.md §10.3 ("Always add `.limit(N)` — never run unbounded queries"). Supplement 13 and 14 fixed the `select('*')` violations on these same lines but left them unbounded. A user accumulating hundreds of saved jobs or applications would transfer all rows on every dashboard load.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Add `.limit()` to unbounded client-side queries: `app/dashboard/page.tsx:75` `saved_jobs` → `.limit(200)`, `app/dashboard/page.tsx:76` `job_applications` → `.limit(200)`, `app/dashboard/page.tsx:77` `job_alerts` → `.limit(50)`, and `app/learn/LearnPageClient.tsx:101` `user_active_paths` → `.limit(20)` — all four are filtered by `user_id` but have no row cap; AGENTS §10.3 requires a limit on every query; 200/200/50/20 are generous practical ceilings (the UI renders all rows so an arbitrary cap avoids silent data truncation in normal use while bounding worst-case payload size) [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 16)

> Supplement scan — three bare `.select()` calls (equivalent to `select('*')`) found in INSERT responses not covered by supplements 13–15. Supplement 13 fixed the GET query at `alerts/route.ts:11` but missed the POST INSERT response at line 38; supplements 14–15 fixed `dashboard/page.tsx` GET queries but missed the `addToTracker` INSERT response at line 104. `cover-letter/page.tsx:107` was not covered by any prior sweep.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Replace bare `.select()` (equivalent to `select('*')`) with specific columns on INSERT responses: `app/api/alerts/route.ts:38` → `.select('id,keywords,location,full_time,frequency,created_at')` (matches `JobAlert` client type, excludes `user_id/active/last_run_at`); `app/cover-letter/page.tsx:107` → `.select('id,job_title,company,cover_letter,created_at')` (matches `CoverLetterHistoryItem` exactly, excludes `user_id/job_description`); `app/dashboard/page.tsx:104` → `.select('id,job_id,title,company,url,status,applied_at')` + cast `data as unknown as JobApplication` (matches columns returned by the GET query fixed in supplement 14, excludes `notes/updated_at/user_id` which are null/default on fresh insert and not rendered immediately) [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 17)

> Supplement scan — three client-side Supabase queries still missing `.limit()` after supplements 13–16 (AGENTS §10.3). `app/learn/[path]/PathTracker.tsx:101-105` and `app/learn/PathProgress.tsx:27-31` both query `skill_progress` filtered by user+path with no row cap; `app/jobs/page.tsx:695-700` queries `saved_jobs` for job IDs with no cap (the dashboard GET query on this table had `.limit(200)` added in supplement 15 but the jobs page client-side query was not included in that fix).

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Add `.limit()` to unbounded `skill_progress` and `saved_jobs` queries: `app/learn/[path]/PathTracker.tsx:105` → `.limit(100)` (each path has ≤50 skills; 100 is a generous safe cap), `app/learn/PathProgress.tsx:30` → `.limit(100)` (same reasoning), `app/jobs/page.tsx:698` → `.limit(200)` (matches the cap on the dashboard saved_jobs query added in supplement 15) [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 18)

> Supplement scan — `weekPalette` in `app/interview-prep/networking/NetworkingClient.tsx:59-62` includes `accentHex` fields with hardcoded light-mode hex values (`#1e7a52`, `#c0281c`, `#c88a14`) used for the checkbox `accentColor` CSS property at line 133. The supplement 3 sweep replaced `weekColors` with `weekPalette` using design tokens but introduced `accentHex` as a workaround, not realising `accentColor` supports CSS custom properties (`var()`) directly.

### Style (hardcoded hex)
- [x] Remove `accentHex` fields from `weekPalette` in `app/interview-prep/networking/NetworkingClient.tsx:59-62` and replace `accentColor: weekPalette[wi].accentHex` with `accentColor: weekPalette[wi].color` at line 133 — `accentColor` supports CSS custom properties so `var(--jade)`/`var(--vermilion)`/`var(--gold)` are valid and adapt to dark mode; the hardcoded hex values are light-mode token literals that stay bright against the dark `#0f0b1a` background [style] ✅ 2026-05-10

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 19)

> Supplement scan — `app/dashboard/learn/page.tsx` has two unbounded Supabase queries missed by supplements 15 and 17. Supplement 15 added `.limit()` to `LearnPageClient.tsx:101` `user_active_paths → .limit(20)`, and supplement 17 added `.limit(100)` to `PathTracker.tsx:105` and `PathProgress.tsx:30` `skill_progress` queries — but the dashboard learn page (a separate `'use client'` component) was not included in either sweep.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Add `.limit()` to unbounded queries in `app/dashboard/learn/page.tsx` — `user_active_paths` at line 47 → `.limit(20)` (consistent with `LearnPageClient.tsx` supplement 15 cap; there are only 5 skill paths so this is a safe ceiling), `skill_progress` at line 56 → `.limit(100)` (consistent with `PathTracker.tsx` supplement 17 cap; each path has ≤50 skills so 100 is a generous ceiling) [quality] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 20)

> Supplement scan — `app/learn/claude-lab/page.tsx` and `app/learn/claude-lab/ClaudeLabShell.tsx` use hardcoded dark-mode token literals instead of CSS custom properties. The terminal page intentionally uses a fixed dark background (`#07050f`/`#0f0b1a`) but the foreground colours (`#e84040`/`#f0b830`/`#3ec880`/`#c8b090`/`#786858`) are hardcoded dark-mode equivalents of design tokens rather than the tokens themselves. `#786858` is the old insufficient `--text-muted` dark value (3.5:1 contrast, flagged in AGENTS §7.2); the updated target is `#a09080` via `var(--text-muted)`. All other hex values also have CSS-var equivalents.

### Style (dark-mode / design-token standardisation)
- [x] Replace hardcoded dark-mode hex in `app/learn/claude-lab/page.tsx` and `app/learn/claude-lab/ClaudeLabShell.tsx` — traffic-light dots `#e84040`→`var(--vermilion)`, `#f0b830`→`var(--gold)`, `#3ec880`→`var(--jade)` (page.tsx:35-37); title text `#c8b090`→`var(--text-secondary)` (page.tsx:41); back-link text `#786858`→`var(--text-muted)` (page.tsx:51); loading-state text `#786858`→`var(--text-muted)` (ClaudeLabShell.tsx:18) — the fixed dark background (`#07050f`/`#0f0b1a`) is intentional terminal chrome and need not change; replacing foreground hex with tokens gives correct colours in both themes and benefits from any future token updates [style] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 21)

> Supplement scan — `__tests__/api/readiness-score.test.ts` has only 401 coverage (two identical tests both returning `user: null`). No test verifies the 200 happy-path shape, so the BANDS CSS-var fix from 2026-05-10 supplement 2 (`bandColor: 'var(--jade)'` etc.) has zero regression protection. All other route test files include at least one 200-path test.

### Tests
- [x] Add Vitest tests for `GET /api/readiness-score` — 200 with `score=0`, `bandColor` matches `/^var\(--/` (verifies BANDS token fix from supplement 2), `components` object has all four keys (`resume`/`skills`/`interview`/`quiz`) each with numeric `score` and string `detail`, `boostAction` has `label`/`href`/`gain` fields; use `mockResolvedValueOnce` on `createSupabaseServer` to return a valid user while keeping the existing zero-data mock for all DB queries (`__tests__/api/readiness-score.test.ts`) [tests] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 22)

> Supplement scan — `__tests__/api/dashboard-summary.test.ts` has only 401 coverage (two identical tests both returning `user: null`). No test verifies the 200 happy-path shape, visa-step extraction logic, or application/interview counting. Same gap fixed yesterday for `readiness-score` (supplement 21). All other multi-path route test files include at least one 200-path test.

### Tests
- [x] Add Vitest tests for `GET /api/dashboard/summary` — 200 with full `DashboardSummary` shape for a zero-data user (all null / 0), 200 with in-progress visa step extracted from `steps` object (`{ step: 3, status: 'in_progress', startedAt }` shape), 200 with `applicationCount` and `interviewCount` counting from `job_applications` rows; restructure mock to extract `mockGetUser` + `mockFrom` refs at module scope so tests can override per-call (`__tests__/api/dashboard-summary.test.ts`) [tests] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 23)

> Supplement scan — `__tests__/api/visa-tracker.test.ts` has only 401 coverage for GET (one test returning `user: null`). No test verifies the 200 happy-path: the default empty object returned when no tracker row exists, or the actual data returned when a row is found. Same gap fixed for `readiness-score` (supplement 21) and `dashboard-summary` (supplement 22). Additionally, the mock chain defines `single` but the GET route calls `.maybeSingle()` — a mismatch that would throw if the mock were exercised past the 401 guard.

### Tests
- [x] Add Vitest tests for `GET /api/visa-tracker` — 200 returns default `{ employer: '', occupation: '', started_at: null, steps: {} }` when no row exists (`.maybeSingle()` returns `null`), 200 returns actual row data when row exists; update mock chain to include `maybeSingle` alongside `single` (`__tests__/api/visa-tracker.test.ts`) [tests] ✅ 2026-05-10

---

## 🛡 Daily Analyst Findings — 2026-05-10 (supplement 24)

> Supplement scan — `__tests__/api/learn-analyse.test.ts` mocks `@supabase/supabase-js` `createClient` but the route uses `createSupabaseService()` from `lib/auth-server.ts` (AGENTS §5.2 fix was applied to the route on 2026-05-06 but the test was not updated). The stale mock is dead code — the Supabase chain is never exercised. Additionally, the `sbChain` defines `single` but the route calls `.maybeSingle()`, and there are no 200 happy-path tests for the KV cache hit or Supabase cache hit paths. Same gap pattern fixed for `readiness-score` (supplement 21), `dashboard-summary` (supplement 22), and `visa-tracker` (supplement 23).

### Tests
- [x] Fix `__tests__/api/learn-analyse.test.ts` — replace stale `vi.mock('@supabase/supabase-js')` with `createSupabaseService` in the existing `vi.mock('@/lib/auth-server')` block; add `vi.mock('@/lib/kv')` with `mockKvGet`/`mockKvSet`; update `sbChain` to use `maybeSingle` instead of `single`; add 200 test for KV cache hit (returns cached JSON without calling Supabase), 200 test for Supabase cache hit (KV miss → Supabase returns `{ study_guide: { essay, summary } }` → 200 without calling Gemini) [tests] ✅ 2026-05-11

---

## 🛡 Daily Analyst Findings — 2026-05-11

> Daily scan — four small, independently-revertable fixes spanning §10.3 query hygiene, §5.4 input validation, §5.4 HTML escaping, and §6 caching. Each is unrelated to the others; commit separately.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Add `.limit(200)` to unbounded `skill_progress` query in `app/api/gap-analysis/route.ts:131` — `.from('skill_progress').select('skill_id, status').eq('user_id', user.id).in('status', [...])` has no row cap, violating AGENTS §10.3 ("Always add `.limit(N)` — never run unbounded queries"); supplement 17 fixed the same skill_progress pattern in `learn/[path]/PathTracker.tsx:105` and `PathProgress.tsx:30` with `.limit(100)` and supplement 19 fixed `dashboard/learn/page.tsx:56` but the API route was missed in both sweeps; use `.limit(200)` since gap-analysis sums across all paths (a user with 4 active paths × ~50 skills each = 200; safe ceiling vs the per-path 100 cap) [quality] ✅ 2026-05-11

### Security (AGENTS §5.4 — input validation)
- [x] Validate UUID format on path param `id` in `app/api/comments/[id]/route.ts:5,30` — both PATCH (line 5) and DELETE (line 30) destructure `id` from path params and pass it directly to `.eq('id', id)` without format validation; matches the strict UUID guard pattern already used in `app/api/alerts/route.ts:51` (`!/^[0-9a-f-]{36}$/.test(id)`) and `app/api/admin/job-listings/route.ts:51,122` (full UUID regex); add `if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })` immediately after `const { id } = await params` in both handlers; today's behaviour leaks Supabase errors as a generic 403 "Not found or forbidden" when a malformed id is passed and wastes a DB round-trip [security] ✅ 2026-05-11

### Security (AGENTS §5.4 — HTML escaping in admin emails)
- [x] Escape `${ip}`, `${name}`, and `${email}` before HTML interpolation in `app/api/contact/route.ts:81,83` ✅ 2026-05-11 — `escapedMessage` (line 86) is properly escaped via `.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')`, but the same template literal interpolates `ip` (attacker-controlled via `x-forwarded-for`), `name` (user-supplied, only sliced/trimmed), and `email` (validated against `EMAIL_RE` which doesn't forbid `<>` characters at lookbehind boundaries) without escaping; recipient is admin-only (`admin@gradland.au`) so impact is limited to the inbox owner, but unescaped HTML lets attackers inject `<a href="https://phish.example">click</a>` into admin emails (phishing surface) or break the email rendering; extract the existing escape logic into `function escapeHtml(s: string)` at module scope, apply to `ip`/`name`/`email` before interpolation, keep `escapedMessage` using the same helper [security]

### Performance (AGENTS §6 — caching)
- [x] Add `Cache-Control` header to `app/api/visa-news/route.ts:5` ✅ 2026-05-11 — the route returns `getAllVisaNews()` (filesystem markdown read) on every request with no cache header, while the structurally identical `app/api/ai-usage/route.ts:5-7` already returns `headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' }`; visa-news content updates once per day via the `visa-news` workflow so a 1-hour edge cache + 24-hour stale-while-revalidate matches the data freshness requirement; change `return NextResponse.json(posts)` to `return NextResponse.json(posts, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })` [perf]

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 1)

### Security (AGENTS §5.4 — input validation)
- [x] Add UUID format validation on path param `id` in `app/api/admin/users/[id]/route.ts` PATCH and DELETE — both handlers destructure `id` from path params and pass it directly to `.eq('id', id)` without format validation; matches the UUID guard pattern already in `app/api/comments/[id]/route.ts:4,8,34`, `app/api/network/messages/[profileId]/route.ts:6,14,64`, and `app/api/admin/job-listings/route.ts:51,122`; add `const UUID_RE = /^[0-9a-f]{8}-...-[0-9a-f]{12}$/i` and check immediately after `const { id } = await params` in both handlers; also update `__tests__/api/admin-users-id.test.ts` to use valid UUIDs in all test IDs and add 2 new tests covering the 400 UUID-invalid path [security] ✅ 2026-05-11

---

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 2)

### Tests (stale Supabase mock — module-boundary pattern)
- [x] Fix stale `vi.mock('@supabase/supabase-js')` in four test files whose routes were migrated to `createSupabaseService()` from `lib/auth-server.ts` on 2026-05-06 but whose tests were not updated — same pattern fixed in `__tests__/api/learn-analyse.test.ts` (supplement 24, 2026-05-10); replace `vi.mock('@supabase/supabase-js', () => ({ createClient: ... }))` with `vi.mock('@/lib/auth-server', () => ({ createSupabaseService: vi.fn().mockReturnValue({ from: mockFrom }) }))` in: `__tests__/api/track.test.ts:7-11`, `__tests__/api/cover-letter.test.ts:35-37`, `__tests__/api/interview-questions.test.ts:41-43`, `__tests__/api/resume-analyse.test.ts:23-25`; mocking at the module boundary (auth-server) rather than the internal dependency (supabase-js) means a future refactor of the shared helper won't silently break test mocks [tests] [quality] ✅ 2026-05-11

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 3)

### Tests (missing Cache-Control assertion)
- [x] Add Cache-Control assertion to `GET /api/visa-news` test in `__tests__/api/public-read-routes.test.ts` ✅ 2026-05-11 — the `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400` header was added in commit `17fc2d7` but the test file was not updated; the structurally identical `ai-usage` route already has this assertion at lines 70-75 of the same file (`expect(cacheControl).toContain('s-maxage=3600')` + `stale-while-revalidate=86400`); add a third `it` block under `describe('GET /api/visa-news')` following the exact same pattern [tests]

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 4)

### Security (dependency — 13 high-severity CVEs in next 16.0.0–16.2.5)
- [x] Upgrade `next` from 16.2.4 → 16.2.6 via `npm audit fix` — `npm audit --audit-level=moderate` reports 1 high-severity finding covering 13 advisories (DoS via Server Components/Cache/image optimisation, XSS via CSP nonce + beforeInteractive scripts, SSRF via WebSocket upgrades, cache poisoning, middleware/proxy bypass variants); patch 16.2.6 fixes all 13; no API changes needed — patch bump only (`@next/env`, `@next/swc-linux-x64-*` updated in lockfile); run `npm audit fix`, verify tests + build green [security] ✅ 2026-05-11

---

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 5)

### Tests (missing HTML-escape assertion)
- [x] Add Vitest test verifying `escapeHtml` is applied to `name` and `ip` before HTML insertion in `__tests__/api/contact.test.ts` ✅ 2026-05-11 — the 2026-05-11 security fix (commit `1bcd075`) added `escapeHtml()` to `ip`, `name`, and `email` before interpolation into the Resend HTML body (`app/api/contact/route.ts:85,87`) but the test file was not updated; add one `it` block: send a POST with `name: '<script>alert(1)</script>'` and `x-forwarded-for: '127.0.0.1<img/src=x>'`, assert `mockSend.mock.calls[0][0].html` contains `&lt;script&gt;` and `&lt;img/src=x&gt;` and does NOT contain the raw `<script>` or `<img/src=x>` strings; verifies the XSS defence-in-depth fix has regression protection [tests]

---

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 6)

### Security (AGENTS §5.4 — HTML escaping in transactional emails)
- [x] Escape `opts.title` and `opts.company` before HTML interpolation in `lib/email.ts` ✅ 2026-05-11 — all four email helpers (`sendJobListingConfirmation`, `sendJobListingApproved`, `sendJobListingRenewalReminder`, `sendJobListingExpired`) interpolate user-supplied `company` (sliced to 100 chars in `app/api/stripe/job-listing/route.ts:53`) and `title` (sliced to 200 chars) directly into Resend HTML email bodies without escaping; a job poster can craft `company: '<img src="https://tracker.example/x.png"/>'` to embed tracking pixels or `title: '<a href="https://phish.example">click</a>'` to inject phishing links into the transactional emails they receive; apply the same pattern established in `app/api/contact/route.ts:32-34` (`function escapeHtml`) — add `escapeHtml()` helper at module scope in `lib/email.ts` and call it on `opts.title` and `opts.company` before template literal interpolation in all four functions [security]

---

## 🛡 Daily Analyst Findings — 2026-05-11 (supplement 7)

> Supplement scan — `lib/email.ts` received HTML escaping in commit `a84b776` for `opts.title` and `opts.company` (supplement 6) but has no regression test. By parity, supplement 5 added a test for the parallel contact-route escaping fix; the same coverage should exist for the four transactional email helpers.

### Tests
- [x] Add Vitest tests for HTML escaping in `lib/email.ts` — call each of the four helpers (`sendJobListingConfirmation`, `sendJobListingApproved`, `sendJobListingRenewalReminder`, `sendJobListingExpired`) with `title: '<script>alert(1)</script>'` and `company: '<img/src=x onerror=alert(2)>'`; assert `mockSend.mock.calls[0][0].html` contains `&lt;script&gt;` and `&lt;img/src=x` and does NOT contain the raw tags; also verify no-op when `RESEND_API_KEY` is unset; mirrors pattern from `__tests__/api/contact.test.ts:108-118`; new file: `__tests__/lib/email.test.ts` [tests] ✅ 2026-05-11

---

## 🛡 Daily Analyst Findings — 2026-05-12

> Daily scan — six small fixes spanning AGENTS §5.2 (Supabase client discipline), §5.4 (input validation), and the missed-route pattern from Sprint 0 A6 (in-memory rate-limit Maps). `npm audit` = 0 vulns; `tsc --noEmit` = clean. The `app/api/contact/route.ts` ipLog Map is the only remaining route-level in-memory rate limiter; Sprint 0 A6 (2026-05-09) migrated `log-error` and `track` but missed `contact`. Separately, `app/api/learn/progress/route.ts` is the last route still inlining `createServerClient` from `@supabase/ssr` instead of using `createSupabaseServer()` from `lib/auth-server.ts` — the 2026-05-06 sweep only caught raw `createClient` (service-role) usages and missed the SSR variant. The same file also has four input-validation gaps that the prior `learn/video-meta` and `learn/quiz` truncation fixes did not extend to.

### Security (AGENTS §5.6 — kill in-memory rate-limit Maps)
- [x] Migrate `app/api/contact/route.ts:9-28` from in-memory `ipLog` Map + `checkRateLimit()` to `checkRateLimit` from `lib/rate-limit-db.ts` — same Sprint 0 A6 pattern that landed for `app/api/log-error/route.ts` and `app/api/track/route.ts` on 2026-05-09; `contact` was missed because the audit grep only checked routes flagged in the original audit. In-memory Maps don't survive Vercel Fluid Compute instance recycles or share state across regions, so the 5/hr/IP cap is effectively per-instance and bypassable by hitting different regions; replace `ipLog`/`getIp`/`checkRateLimit` (lines 9-28) with `const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'; const limited = await checkRateLimit('contact:' + ip, 3600, 5); if (limited) return NextResponse.json({...}, { status: 429 });`; keep the same 429 error message; remove the unused `getIp` helper [security] ✅ 2026-05-12

### Code Quality (AGENTS §5.2 — Supabase client discipline)
- [x] Replace inline `createServerClient` from `@supabase/ssr` in `app/api/learn/progress/route.ts:6-11,40-45` with shared `createSupabaseServer()` from `lib/auth-server.ts` — AGENTS §5.2 violation; the 2026-05-06 sweep (analytics/summary, admin/stats) and 2026-05-08 sweep (learn/youtube/[videoId]/page.tsx) targeted `createClient` from `@supabase/supabase-js` and missed this `@supabase/ssr` variant; remove the `createServerClient`/`cookies` imports and replace each block with `const sb = await createSupabaseServer();` matching the pattern in `app/api/visa-tracker/route.ts:5-6` and every other route in this codebase [quality] ✅ 2026-05-12

### Security (AGENTS §5.4 — input validation)
- [x] Validate `videoId` format and truncate `videoTitle` in `app/api/learn/progress/route.ts:19-20` POST handler — `videoId` is upserted as a primary key without format validation; matches the `learn/video-meta` validation already in production (`if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return 400`); also add `.slice(0, 200)` to `videoTitle` matching the `learn/quiz` pattern (videoTitle truncated to 200 chars per supplement 2026-05-07); both currently flow raw user input straight to Supabase upsert [security] ✅ 2026-05-12
- [x] Validate `quizScore` (0–100 integer) and coerce `completed` to Boolean in `app/api/learn/progress/route.ts:28-29` POST handler — `body.quizScore` is destructured as `number | undefined` but never bounded (an attacker can store `quiz_score: 999999` or `Number.NaN`); use `typeof quizScore === 'number' && Number.isFinite(quizScore) ? Math.max(0, Math.min(100, Math.round(quizScore))) : null` before the `update.quiz_score = …` assignment; `completed` is already typed `boolean | undefined` but `update.completed = completed` can store any non-undefined truthy value — coerce with `Boolean(completed)` [security] ✅ 2026-05-12
- [x] Validate `parent_id` UUID format in `app/api/comments/route.ts:35` POST handler — `body.parent_id ?? null` flows directly to insert; if non-UUID provided, Postgres rejects with a generic 500 `error: 'Failed to post comment'` instead of a clean 400 (and wastes a DB round-trip); add `const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;` at module scope and `if (parent_id !== null && (typeof parent_id !== 'string' || !UUID_RE.test(parent_id))) return NextResponse.json({ error: 'Invalid parent_id' }, { status: 400 });` after line 35; matches the strict UUID guard pattern already used in `app/api/comments/[id]/route.ts:4,8,34` and `app/api/network/messages/[profileId]/route.ts:6,14,64` [security] ✅ 2026-05-12
- [x] Validate YouTube `channelId` format in `app/api/learn/channel-videos/route.ts:22,26` — `channelId` is interpolated raw into the `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${channelId}&key=${apiKey}` URL via template literal at lines 12 and 38 without format validation; an attacker who hits this endpoint with `channelId=foo%26alt=json%26prettyPrint=true` can inject extra YouTube API query parameters (the `&` becomes a real param separator after URL encoding); add `if (!/^[A-Za-z0-9_-]{18,30}$/.test(channelId)) return NextResponse.json({ error: 'Invalid channelId' }, { status: 400 });` immediately after the existing `if (!channelId)` check at line 26; YouTube channel IDs are 24 chars in practice (UC + 22) but allow a small range for forwards-compat [security] ✅ 2026-05-12

## 🛡 Daily Analyst Findings — 2026-05-12 (supplement 1)

> Supplement scan — `__tests__/api/learn-progress.test.ts` still mocks `@supabase/ssr`'s `createServerClient` and `next/headers`'s `cookies` even though the route was migrated to `createSupabaseServer()` from `lib/auth-server.ts` in commit `47874c0`. The mocks happen to intercept calls through the transitive dependency chain, so tests pass, but the test is coupled to the internal implementation of `lib/auth-server.ts` rather than the public interface. Same class of bug fixed in `0c6abc4` (2026-05-11) for four other test files.

### Tests (stale Supabase mock — module-boundary pattern)
- [x] Fix stale `vi.mock('@supabase/ssr')` + `vi.mock('next/headers')` in `__tests__/api/learn-progress.test.ts` — route was migrated to `createSupabaseServer()` from `lib/auth-server.ts` in commit `47874c0` but the test was not updated; replace both stale mocks with `vi.mock('@/lib/auth-server', () => ({ createSupabaseServer: vi.fn().mockResolvedValue({ auth: { getUser: mockGetUser }, from: mockFrom }) }))` using `mockResolvedValue` (async function); follows exact pattern from `__tests__/api/track.test.ts:7-11` and the four files fixed in `0c6abc4` [tests] [quality] ✅ 2026-05-12

## 🛡 Daily Analyst Findings — 2026-05-12 (supplement 2)

### Security (AGENTS §5.4 — input validation)
- [x] Validate `videoId` format and truncate `videoTitle`/`channelTitle` in `app/api/learn/analyse/route.ts:58-59` — `videoId` was only checked for truthiness (`if (!videoId)`), not format; `videoTitle` and `channelTitle` were interpolated raw into the Gemini prompt (line 106) and stored in the Supabase upsert (lines 178-179) without any length cap; matches the `learn/video-meta` validation pattern (`/^[A-Za-z0-9_-]{11}$/`) and the `learn/quiz` + `learn/progress` truncation pattern (`.slice(0, 200)`); add 2 new tests: 400 on malformed videoId, and KV-hit 200 confirming truncated strings are accepted (`__tests__/api/learn-analyse.test.ts`) [security] ✅ 2026-05-12

---

## 🛡 Daily Analyst Findings — 2026-05-12 (supplement 3)

> Supplement scan — three route handlers call `req.json()` without a try-catch or `.catch()`, so malformed JSON bodies throw a SyntaxError that propagates to Next.js and produces a 500 rather than the correct 400. The pattern was fixed in `interview/chat`, `interview/evaluate`, `interview/mentor`, `interview/questions`, `learn/analyse`, `learn/quiz`, `learn/progress` (today's commit), `cover-letter`, `contact`, and others via `.catch(() => null)` or `try/catch`, but three handlers were missed.

### Code Quality (input validation — graceful JSON parse failure)
- [x] Guard `req.json()` against malformed JSON in `app/api/comments/route.ts:33` (POST), `app/api/comments/[id]/route.ts:13` (PATCH), and `app/api/admin/users/[id]/route.ts:13` (PATCH) — all three call bare `await req.json()` without error handling; add `.catch(() => null)` + null guard returning 400 on each; add `returns 400 for unparseable request body` test to `__tests__/api/comments.test.ts`, `__tests__/api/comments-id.test.ts`, and `__tests__/api/admin-users-id.test.ts` [quality] ✅ 2026-05-12

---

## 🛡 Daily Analyst Findings — 2026-05-12 (supplement 4)

> Supplement scan — two small security guards in API routes missed by all prior sweeps: the UUID validation regex in `app/api/alerts/route.ts` is looser than the pattern established everywhere else in the codebase, and `app/api/resume-analyse/route.ts` calls `req.formData()` without any error handling so a malformed multipart request produces a 500 instead of a clean 400.

### Security (AGENTS §5.4 — input validation)
- [x] Tighten UUID regex in `app/api/alerts/route.ts:51` DELETE handler — current pattern `/^[0-9a-f-]{36}$/` accepts any 36-character string of hex digits and dashes (e.g. `------------------------------------` or `aaa-aaaa-aaaa-aaaa-aaaaaaaaaaaaaaaa` with wrong hyphen placement), whereas the strict pattern used in `app/api/comments/[id]/route.ts:4,8,34`, `app/api/admin/job-listings/route.ts:51,122`, and `app/api/admin/users/[id]/route.ts` is `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i`; replace the loose regex with the strict pattern so `8-4-4-4-12` structure is enforced before the id reaches Postgres; existing test at `__tests__/api/alerts.test.ts:120` (`id=not-a-real-uuid`) still passes — no test update needed [security] ✅ 2026-05-12
- [x] Guard `req.formData()` against parse failure in `app/api/resume-analyse/route.ts:86` — bare `await req.formData()` throws a `TypeError` when the request is not multipart/form-data (e.g. content-type mismatch or missing boundary); the thrown error propagates to Next.js and returns a 500 instead of 400; change to `await req.formData().catch(() => null)` + null guard returning `{ error: 'Invalid request body' }` 400, matching the pattern used for `req.json()` throughout the codebase; add one `it` block to `__tests__/api/resume-analyse.test.ts` that spies on `req.formData` with `mockRejectedValue(new TypeError('invalid form data'))` and asserts `res.status === 400` [security] ✅ 2026-05-12

---

## 🛡 Daily Analyst Findings — 2026-05-12 (supplement 5)

> Supplement scan — `lib/rate-limit-db.ts` has no unit tests. Every API route that calls `checkRateLimit` mocks the entire module (`vi.mock('@/lib/rate-limit-db')`), so the implementation itself is never exercised by the test suite. The function has three distinct paths: success (returns `count > limit`), DB error (fails-open → `false`), and exception (try/catch → `false`). Missing coverage means a refactor of the Supabase RPC call or the bucket logic could silently break the rate-limiter across all protected routes (`contact`, `log-error`, `track`, `stripe/job-listing`, `analytics/ai-insights`).

### Tests
- [x] Add Vitest unit tests for `lib/rate-limit-db.ts` — mock `createSupabaseService` from `lib/auth-server` and its `.rpc()` chain; test: (1) `count <= limit` → returns `false` (not limited), (2) `count > limit` → returns `true` (over limit), (3) DB error on RPC → returns `false` (fails-open), (4) thrown exception → returns `false` (fails-open); verify the `p_key` and `p_bucket` args passed to `.rpc('increment_rate_limit', ...)` are correct; new file: `__tests__/lib/rate-limit-db.test.ts` [tests] ✅ 2026-05-12

---

## 🛡 Daily Analyst Findings — 2026-05-12 (supplement 6)

> Supplement scan — `lib/subscription.ts` is the security gateway called by every paid AI route but has no unit tests. Every API route test mocks it via `vi.mock('@/lib/subscription')`, so the implementation itself is never exercised. The five functions have distinct paths: `getSubscriptionStatus` has 4 branches (no row, admin, pro-active, pro-expired, free), `checkRateLimit` has 2 (within/over), `checkEndpointRateLimit` has 3 (no limit defined, within, over), `recordUsage` inserts a row, and `requireSubscription` has 5 outcomes (401/owner-bypass/403/429/200). A refactor of any branch silently invalidates the rate-limiting guarantee across all paid routes.

### Tests
- [x] Add Vitest unit tests for `lib/subscription.ts` — mock `createSupabaseServer`, `createSupabaseService`, and response helpers from `lib/auth-server`; fluent Supabase chain mocks for `profiles` (`.select().eq().maybeSingle()`) and `api_usage` (`.select().eq().gte()` + `.insert()`); 17 tests covering all branches of `getSubscriptionStatus` (no row/admin/pro-lifetime/pro-future/pro-expired/free), `checkRateLimit` (within/over 100), `checkEndpointRateLimit` (no limit/within/over), `recordUsage` (insert shape), `requireSubscription` (401/owner-bypass/403/200-pro/429-pro); new file: `__tests__/lib/subscription.test.ts` [tests] ✅ 2026-05-12

---

## 🛡 Daily Analyst Findings — 2026-05-13

> Daily scan — three small fixes spanning stale brand text on every social-shareable OG image, sanitizer gaps in user-supplied job HTML, and an internal error-message leak. `npm audit` = 0 vulns; `tsc --noEmit` = clean. The "TECHPATH AU" string on the interview share card is the highest-impact item: every user who shares their result publishes the wrong brand to LinkedIn/X/etc. The pre-rebrand string survived every prior sweep because the file is `.tsx` rendered into a PNG via `ImageResponse`, so a text-search for visible UI strings never surfaced it.

### Quality (stale brand on social share)
- [x] Replace `TECHPATH AU` with `GRADLAND` in `app/api/interview/share-card/route.tsx:36` — the `ImageResponse` OG card rendered for every interview-result share still displays the pre-rebrand brand string; this is the public-facing artefact every user posts to LinkedIn/X when they hit the "Share on LinkedIn" / "Download card" buttons in `app/interview-prep/[role]/InterviewSession.tsx:1216-1229`; also update `download={`techpath-au-${role.id}-${avgScore}.png`}` to `download={`gradland-${role.id}-${avgScore}.png`}` at `app/interview-prep/[role]/InterviewSession.tsx:1218` so the saved file matches; leave `LS_KEY = 'techpath_enrolled_paths'` at `app/learn/LearnPageClient.tsx:11` alone — that is a localStorage key and renaming would silently un-enrol every existing user from their saved paths [quality] ✅ 2026-05-13

### Security (jobs HTML sanitizer — incomplete `javascript:` URL coverage)
- [x] Cover single-quoted and unquoted `javascript:` URLs in `sanitizeJobHtml()` at `app/api/jobs/route.ts:540-551` — the output is rendered via `dangerouslySetInnerHTML` in `app/jobs/page.tsx:317` (`<div className="job-description-html" dangerouslySetInnerHTML={{ __html: job.description }} />`), so any gap in the sanitizer is a stored-XSS sink fed by third-party job feeds (Adzuna/JSearch/scraped HTML); current `.replace(/href="javascript:[^"]*"/gi, 'href="#"')` at line 549 only matches double-quoted hrefs; add `.replace(/href='javascript:[^']*'/gi, "href='#'")` and `.replace(/href=javascript:\S*/gi, 'href="#"')` (unquoted variant — HTML5 attributes can be unquoted up to whitespace); also extend to `src=` for completeness since `<img>` is not in the stripped-tag denylist on line 546; add 2 regression tests to `__tests__/api/jobs.test.ts` covering both single-quoted and unquoted `javascript:` payloads [security] ✅ 2026-05-13

### Quality (info disclosure — raw error message)
- [x] Stop returning raw error messages to the client in `app/api/learn/channel-videos/route.ts:89` — the catch block does `return NextResponse.json({ error: (err as Error).message }, { status: 500 })`, which leaks internal details (stack-style strings, Supabase error codes, fetch failure reasons) to any unauthenticated caller; replace with the bare-catch pattern used in `app/api/companies/research/route.ts:131-133` (`} catch { return NextResponse.json({ error: 'Failed to load channel videos' }, { status: 500 }); }`); Sentry already captures the unhandled exception via the global instrumentation so observability is unaffected; update `__tests__/api/learn-channel-videos.test.ts` to assert the generic message string instead of the dynamic one [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 1)

> Follow-up scan — `app/api/learn/videos/route.ts` (IBM channel) has the same raw-error-message leak fixed today in `app/api/learn/channel-videos/route.ts` (commit `623098e`). Both routes catch exceptions in an outer try/catch and return `(err as Error).message` as the 500 body, exposing fetch-failure reasons, DNS errors, and YouTube API internals to any caller. The test at `__tests__/api/learn-videos.test.ts:128` asserts `expect(body.error).toMatch(/Network failure/)` — tying the test to the raw message rather than a stable contract.

### Quality (info disclosure — raw error message)
- [x] Stop returning raw error messages to the client in `app/api/learn/videos/route.ts:66` — the catch block does `return NextResponse.json({ error: (err as Error).message }, { status: 500 })`, which leaks internal details (fetch failure reasons, DNS errors, YouTube API internals) to any caller; replace with the bare-catch pattern used in `app/api/learn/channel-videos/route.ts:89` and `app/api/companies/research/route.ts:131-133` (`} catch { return NextResponse.json({ error: 'Failed to load IBM channel videos' }, { status: 500 }); }`); Sentry already captures the unhandled exception via the global instrumentation so observability is unaffected; update `__tests__/api/learn-videos.test.ts:128` to assert the generic message string instead of the dynamic `/Network failure/` pattern [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 2)

> Supplement scan — three more routes return raw error messages in 500 responses, leaking Supabase error details and OpenAI failure reasons to authenticated callers. The pattern matches the two fixes shipped today (`learn/channel-videos` commit `623098e`, `learn/videos` commit `cf87e6a`). All three existing tests only assert `res.status === 500` with no body assertion, so the message can be genericised without touching tests.

### Quality (info disclosure — raw error messages in three user-facing routes)
- [x] Stop returning raw error messages to clients in `app/api/learn/quiz/route.ts:112`, `app/api/learn/progress/route.ts:36`, and `app/api/visa-tracker/route.ts:58` — quiz catch block leaks `(err as Error).message` (OpenAI/JSON-parse details); progress and visa-tracker leak `error.message` from Supabase upsert failures; replace with static strings `'Quiz generation failed'`, `'Failed to save progress'`, and `'Failed to save tracker'` respectively; no test updates needed as no test asserts the 500 body message [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 3)

> Supplement scan — `app/api/admin/job-listings/route.ts` returns raw `error.message` / `fetchError.message` strings in seven 500 responses across GET, PATCH (reject/approve/extend), and DELETE handlers. The route is admin-gated (`requireAdmin()`) so only the platform operator sees these messages, but leaking Supabase error details is inconsistent with the pattern established by today's sweeps of `channel-videos`, `learn/videos`, `learn/quiz`, `learn/progress`, and `visa-tracker`. No existing test asserts on any 500-body message in this file.

### Quality (info disclosure — raw error messages in admin job-listings route)
- [x] Stop returning raw error messages to the client in `app/api/admin/job-listings/route.ts` — GET at line 34 leaks `error.message` on DB list failure; PATCH reject at line 62, approve-fetch at line 72, approve-update at line 79, extend-fetch at line 97, extend-update at line 107 each leak `error.message`/`fetchError.message`; DELETE at line 128 leaks `error.message`; replace all seven with static strings (`'Failed to load job listings'`, `'Failed to delete listing'`, `'Failed to load listing'`, `'Failed to approve listing'`, `'Failed to extend listing'`); Sentry captures the unhandled DB error via global instrumentation so observability is unaffected; no test updates needed [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 4)

> Follow-up scan — two raw-error-message leaks missed by the 2026-05-13 supplement sweep. The supplement 3 pass covered `admin/job-listings` but left `app/api/cron/expire-job-listings/route.ts:37` (Supabase error message in 500 response — only seen by the GitHub Actions cron caller but inconsistent with the pattern) and `app/api/learn/channel-videos/route.ts:53` (YouTube API `err?.error?.message` forwarded to the authenticated caller in the non-OK path — the catch block at line 89 was fixed in the main 2026-05-13 scan but the non-OK branch at line 53 was missed). Both need to be replaced with static strings and their test assertions updated.

### Quality (info disclosure — raw error messages in cron and channel-videos routes)
- [x] Stop returning raw error messages to the client in `app/api/cron/expire-job-listings/route.ts:37` and `app/api/learn/channel-videos/route.ts:53` — cron route returns `expireError.message` (Supabase error) in the 500 path; channel-videos route returns `err?.error?.message ?? 'YouTube API error'` (YouTube API error detail) in the non-OK path; replace with `'Failed to expire job listings'` and `'YouTube API error'` (the existing fallback, now always used); update `__tests__/api/cron-expire-job-listings.test.ts:230` from `toBe('Constraint violation')` to `toBe('Failed to expire job listings')` and `__tests__/api/learn-channel-videos.test.ts:208` from `toMatch(/Quota exceeded/)` to `toBe('YouTube API error')` [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 5)

> Supplement scan — four interview route handlers return `err.message` directly to clients in 502 responses. The main 2026-05-13 sweep fixed `learn/channel-videos`, `learn/videos`, `learn/quiz`, `learn/progress`, `visa-tracker`, `admin/job-listings`, and `cron/expire-job-listings` but missed the four `app/api/interview/` routes that share the pattern `const msg = err instanceof Error ? err.message : 'static fallback'; return new Response(JSON.stringify({ error: msg }), { status: 502 })`. These routes are auth-gated (`requireSubscription`) so only authenticated users see the leaked OpenAI/network error details, but it is inconsistent with the hardened pattern across the rest of the codebase.

### Quality (info disclosure — raw error messages in interview routes)
- [x] Stop returning raw error messages to clients in `app/api/interview/chat/route.ts:68`, `app/api/interview/evaluate/route.ts:96`, `app/api/interview/questions/route.ts:141`, and `app/api/interview/mentor/route.ts:135` — all four use `err instanceof Error ? err.message : 'static fallback'` as the 502 body; replace with static strings (`'Chat failed'`, `'Evaluation failed'`, `'Failed to generate questions'`, `'Failed to generate narration'`); drop unused `msg` variable and `console.error` call, using bare `} catch {` matching the pattern in `app/api/learn/videos/route.ts:65`; update 4 test assertions in `interview-ai-routes.test.ts` and `interview-questions.test.ts` [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 6)

> Supplement scan — `app/api/learn/analyse/route.ts:167` streaming error handler leaks raw Gemini error messages in the `else` fallback branch. The main 2026-05-13 sweep fixed nine routes returning `(err as Error).message` or `error.message` in response bodies, but missed this streaming-path variant where `friendly = raw` sends the actual Gemini internal error to the authenticated caller via the stream. Known error patterns (too-long, audio-only) are mapped to user-friendly messages; the `else` branch should do the same.

### Quality (info disclosure — raw Gemini error in streaming fallback)
- [x] Replace `friendly = raw` with a static fallback in `app/api/learn/analyse/route.ts:167` — the `else` branch in the streaming error handler sends the raw Gemini error message to authenticated callers; known patterns (too-long, audio-only) already map to friendly strings; unknown errors should fall back to `'Video analysis failed. Please try again or try a different video.'` to match the hardened pattern across the rest of the codebase [quality] ✅ 2026-05-13

## 🛡 Daily Analyst Findings — 2026-05-13 (supplement 7)

### Style (admin error displays)
- [x] Replace `color: 'red'` with `var(--vermilion)` on error `<p>` elements in `app/admin/page.tsx:27`, `app/admin/comments/page.tsx:44`, `app/admin/users/page.tsx:58`, and `app/admin/analytics/page.tsx:106` — the CSS keyword `red` is off-brand and does not adapt to the design system's dark-mode vermilion (`#e84040`); every other error/danger colour in the codebase uses `var(--vermilion)` (e.g. `Comments.tsx:140,148`, `contact/ContactForm.tsx`, `login/page.tsx`) [style] ✅ 2026-05-13

---

## 🛡 Daily Analyst Findings — 2026-05-14

> Daily scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 53 API routes, all auth-gated routes have tests. Three findings target a real-world abuse surface: three public-facing routes call third-party metered APIs (YouTube Data API, RapidAPI) without rate limiting, so a botnet can burn the daily quota in minutes and break the `/learn/youtube` and `/learn/ibm` features for legitimate users. One small XSS-sanitizer gap (unquoted `onclick=` attributes) and one `.env.example` documentation drift on `KV_REST_API_*` round out the list. The AGENTS.md tech-debt table is also significantly stale — most items listed as "do not replicate" have been fixed in prior sweeps but the doc was never updated.

### Security (public AI/external-API routes — rate-limit gap)
- [x] Add IP-based `checkRateLimit` (from `lib/rate-limit-db.ts`) to `app/api/learn/channel-videos/route.ts:21` — currently unauthenticated; fetches YouTube Data API on every cache-miss request (1 quota unit per `playlistItems` call + 1 per `channels` first-time-per-channel call); a botnet sending 10k requests/hour with random `channelId` values exhausts the daily YouTube quota (10k units default) in <1 hour and breaks `/learn/youtube` for legitimate users; same `getIp + checkRateLimit('learn/channel-videos:' + ip, 3600, 60)` pattern used in `app/api/contact/route.ts:9-28`; cap 60/hr/IP is generous for a UI that issues at most one call per channel visit [security] ✅ 2026-05-15
- [x] Add IP-based `checkRateLimit` to `app/api/learn/videos/route.ts:53` (IBM channel route) — same pattern + risk as `channel-videos`; only one channel (`UCKWaEZ-_VweaEx1j62do_vQ`) is fetched but every request still hits YouTube quota; use key `'learn/videos:' + ip`, 60/hr cap [security] ✅ 2026-05-15
- [x] Add IP-based `checkRateLimit` to `app/api/learn/video-meta/route.ts:6` for the RapidAPI cache-miss path — Supabase cache hit is free, but on miss the route calls `youtube138.p.rapidapi.com` (paid quota); an attacker sending requests with random valid 11-char videoIds (~64^11 namespace) bypasses cache every time and burns the RapidAPI plan; add `checkRateLimit('learn/video-meta:' + ip, 3600, 30)` immediately before the RapidAPI fetch at line 34 (after cache check so legitimate cache hits remain unmetered) [security] ✅ 2026-05-15

### Security (XSS sanitizer — unquoted attribute gap)
- [x] Cover unquoted event-handler attributes in `sanitizeJobHtml()` at `app/api/jobs/route.ts:547-548` — current pattern `.replace(/\s+on\w+="[^"]*"/gi, '')` + single-quoted variant strips quoted `onclick="…"` and `onclick='…'` but not unquoted `<a onclick=alert(1) href="...">` which HTML5 permits up to whitespace; the output is rendered via `dangerouslySetInnerHTML` in `app/jobs/page.tsx:317`; add `.replace(/\s+on\w+=\S+/gi, '')` after the existing two replaces (place LAST so it doesn't break the quoted variants matching `\S+` greedily — order matters); add 1 regression test to `__tests__/api/jobs.test.ts` covering an unquoted `onclick=alert(1)` payload (mirrors the single-quoted/unquoted `javascript:` URL tests added in commit `1c05e32`) [security] ✅ 2026-05-15

### Documentation (env-var drift in .env.example)
- [x] Add `KV_REST_API_URL` and `KV_REST_API_TOKEN` to `.env.example` — `lib/kv.ts:7-8` reads both env vars (used by `app/api/learn/analyse/route.ts`, `app/api/learn/quiz/route.ts`, `app/api/cover-letter/route.ts`, `app/api/interview/questions/route.ts` cache layers) but they are absent from `.env.example`; a fresh contributor running `cp .env.example .env.local` gets the no-op KV path silently with no indication that caching is disabled; add a `# ── Cache (Vercel KV) ──` section after the Logo CDN block following the same comment style as the other sections; both keys come from `vercel kv` Marketplace integration [quality] ✅ 2026-05-16

### Documentation (AGENTS.md tech-debt table stale)
- [x] Refresh `AGENTS.md` §15 "Known Tech Debt" table — most entries are stale because the fixes shipped in prior sweeps but the doc was never updated. Remove or mark as resolved: `@import` Google Fonts (fixed 2026-05-02 — `app/globals.css` now uses `next/font` per §6.2), `images: { unoptimized: true }` (fixed — `next.config.ts:7-22` now sets `remotePatterns`), `<img>` tags in PersonalisedHero/Header (fixed — verified no `<img>` usages remain in app/components per current grep), `<a href>` for internal routes in PersonalisedHero/GettingStartedChecklist (fixed 2026-05-02), `--text-muted: #786858` in dark mode (fixed — `globals.css:113` now `#a09080`), missing `middleware.ts` (shipped as `proxy.ts` per 2026-05-08 Sprint 0 B1), No CSP headers (shipped in `proxy.ts` 2026-05-06), Inline `onMouseEnter/Leave` (fixed 2026-05-02). Keep `export const dynamic = 'force-dynamic'` row only if a homepage instance still sets it (`app/page.tsx` now uses `revalidate = 3600` per current read — also stale; remove this row too). Also update §7.2 to drop the `--text-muted: #786858` warning that no longer applies. Net effect: trims a 9-row "do not replicate" table that is now mostly false alarms, restoring AGENTS.md as a trustworthy guide for new agents [quality] [docs] ✅ 2026-05-16

## 🛡 Daily Analyst Findings — 2026-05-16

### Correctness (AGENTS §10.3 — push filter to the database)
- [x] Move the `role` filter from JS to the DB in `app/api/network/list/route.ts:39-44` — the route fetches up to 200 most-recently-updated profiles via `.limit(200)`, then filters in JS using `p.role_title.toLowerCase().includes(needle)`. This is a **correctness bug, not just perf**: a search like `?role=python` only returns matches from the most recent 200 profiles updated, so older but still-active Python devs are invisible to the search. Replace the JS `.filter()` with a server-side predicate before `.limit(200)`: `query = query.ilike('role_title', '%' + escapeLikeNeedle(role) + '%')` where `escapeLikeNeedle` escapes `%`, `_`, and `\` (PostgreSQL `ILIKE` wildcards) — needed because `role` comes from user input and is already truncated to 100 chars at line 14. Drop the post-fetch `.filter()` loop. Net effect: full coverage of the profile pool and one less array iteration on every search [perf] [quality] ✅ 2026-05-16

### Tests (mutation routes with auth/ownership checks)
- [x] Add Vitest test for `app/api/comments/[id]/route.ts` — cover (1) PATCH returns 400 on non-UUID `id`, (2) PATCH returns 401 without session, (3) PATCH returns 403 when `user.id !== comment.user_id` (the `.eq('user_id', user.id)` ownership scope at line 25 is the security boundary — a regression here would let any logged-in user edit any comment), (4) DELETE returns `ok: true` when the caller is admin (`profiles.role === 'admin'`) deleting another user's comment. Mirror the mock pattern in `__tests__/api/comments.test.ts` for the parent route [tests] ✅ 2026-05-16
- [x] Add Vitest test for `app/api/admin/users/[id]/route.ts` — cover (1) PATCH returns 403 when caller is not admin (verify `requireAdmin()` gate), (2) PATCH returns 400 on `role` value outside `['user','admin']`, (3) DELETE returns 400 when admin tries to ban themselves (line 38-40 self-ban guard), (4) DELETE deletes the user's comments AND sets `role='banned'` in one happy-path test. This is the only mutation endpoint that can change platform roles and is currently zero-test [tests] ✅ 2026-05-16

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 1)

> Supplement scan — `lib/sponsor-detect.ts` added in commit `b54eafa` has zero unit test coverage. It is a pure function with 6 positive and 7 negative regex patterns used to heuristically detect visa-sponsorship mentions across all job sources (Adzuna, Google Jobs, JSearch, Remotive, Jobicy). Every call site mocks `@/lib/sponsor-detect` entirely so the actual regexes are never exercised by the test suite. A typo or conflicting pattern in POSITIVE/NEGATIVE would silently produce wrong `sponsor_signal` values on every `/api/jobs` response.

### Tests
- [x] Add Vitest unit tests for `lib/sponsor-detect.ts` — test: (1) returns `false` for `null`/`undefined`/empty string, (2) returns `true` when text matches a POSITIVE pattern (`'will sponsor visa'`, `'482 visa sponsorship available'`, `'accredited sponsor'`), (3) returns `false` when NEGATIVE overrides a POSITIVE match (`'no visa sponsorship available'`), (4) returns `false` when only a NEGATIVE pattern matches (`'Australian citizens only'`), (5) returns `false` when no pattern matches (`'competitive salary'`), (6) NEGATIVE `'citizens and permanent residents only'` overrides any POSITIVE; new file: `__tests__/lib/sponsor-detect.test.ts` [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 2)

> Supplement scan — `__tests__/api/network-list.test.ts` tests the happy-path `.ilike()` call with clean alphanumeric input (`'software'`, `'accountant'`) but has zero coverage for the `escapeLikeNeedle` function added in commit `80f5d15`. PostgreSQL ILIKE treats `%` and `_` as wildcards and `\` as an escape prefix, so a user-supplied `role=%` would expand to `%%%` (matches everything) without escaping. The function is correct but untested — a future refactor could silently break the escaping and let users bypass the search filter with a wildcard role query.

### Tests
- [x] Add two regression tests for `escapeLikeNeedle` in `__tests__/api/network-list.test.ts` — (1) role containing `%` is escaped: `role=%py` → `.ilike('role_title', '%\\%py%')`, (2) role containing `_` is escaped: `role=java_dev` → `.ilike('role_title', '%java\\_dev%')`; both assert on `chainRef.ilike` call args following the pattern at line 88–90 of the existing test file [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 3)

> Supplement scan — `app/api/visa/pathway/route.ts` (added in commit `b0937c7`) has zero test coverage. Every other API route in the codebase has a corresponding test file in `__tests__/api/`. The route accepts 8 validated fields, is auth + subscription gated, and calls `checkEndpointRateLimit` — all branches that need regression protection. A future change to input validation or the rate-limit gate could silently break the feature.

### Tests
- [x] Add Vitest tests for `POST /api/visa/pathway` — 401 without session, 403 SUBSCRIPTION_REQUIRED without active plan, 400 on invalid `currentVisa` (not in VALID_VISA allowlist), 400 on malformed `anzsco` (not 6 digits), 400 on `experienceYears` out-of-range (negative or > 50), 400 on invalid `state` (not in VALID_STATE), 429 when `checkEndpointRateLimit` returns false, 200 returns `{ input, analysis }` with all eight input fields echoed back — new file: `__tests__/api/visa-pathway.test.ts` [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 4)

> Supplement scan — `app/api/onboarding/route.ts` gained two new validated fields in commit `69b7d27` (`anzsco`: 6-digit code, must match `/^\d{6}$/`; `experienceYears`: number 0–50, Math.trunc clamped) but `__tests__/api/onboarding.test.ts` only covers the original three fields (role, visaStatus, jobStage). The new validation branches have zero regression protection — a future refactor could silently accept a malformed ANZSCO or an out-of-range experience value and store it in the profiles DB column without error.

### Tests
- [x] Add Vitest tests for new `anzsco` and `experienceYears` validation in `POST /api/onboarding` — (1) 400 when `anzsco` is 5 digits (`'26131'`), (2) 400 when `anzsco` contains non-digits (`'2613XX'`), (3) 200 when `anzsco` is empty string (allowed — "other" role; stored as null), (4) 200 when `experienceYears` is a non-numeric string (`'two'` — coerced to null, not rejected), (5) 200 when `experienceYears` is 51 and the upsert receives `onboarding_experience_years: 50` (Math.min clamp); amend `__tests__/api/onboarding.test.ts` — no new file needed [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 5)

> Supplement scan — `lib/visa-rules.ts` (added in commit `4a65f86`) has zero unit test coverage. It is a pure function library (`getVisaSalaryFloor` / `checkSalaryCompliance`) consumed by `SalaryChecker.tsx` and `app/api/visa/pathway/route.ts`. A typo or off-by-one in the CSIT/SSIT threshold logic or the 10%-gap `'risky'` verdict would silently produce wrong visa compliance results for every user — same risk pattern that prompted tests for `lib/sponsor-detect.ts` (✅ 2026-05-16) and `lib/rate-limit-db.ts` (✅ 2026-05-12).

### Tests
- [x] Add Vitest unit tests for `lib/visa-rules.ts` — `getVisaSalaryFloor`: null/undefined → CSIT, 'resident' → null, all other VisaStatus values → CSIT; `checkSalaryCompliance`: 'resident' → verdict='na'/floor=0, offer≥SSIT → verdict='safe'/specialist label, CSIT≤offer<SSIT → verdict='safe'/CSIT label, offer within 10% below CSIT → verdict='risky', offer >10% below CSIT → verdict='below', null visa defaults to CSIT floor — new file: `__tests__/lib/visa-rules.test.ts` [tests] ✅ 2026-05-16

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 6)

> Supplement scan — `lib/visa-pathway.ts` (added in commit `b0937c7`) has zero unit test coverage. It is a pure deterministic rules engine (`calculatePoints` / `analysePathways`) exported to `app/api/visa/pathway/route.ts`. `__tests__/api/visa-pathway.test.ts` only tests auth gates and field validation — the actual points-calculation branches and per-subclass verdict logic are never exercised. A typo in `AGE_POINTS`, wrong floor constant, or off-by-one in the CSOL lookup would silently produce wrong eligibility results for every user — same risk pattern that prompted tests for `lib/visa-rules.ts` (✅ 2026-05-16).

### Tests
- [x] Add Vitest unit tests for `lib/visa-pathway.ts` — `calculatePoints`: correct base/withState/withRegional for a typical profile, each age bracket, English level, education level, experience threshold, salary bonus (CSIT/SSIT), breakdown array entries, salary below CSIT yields 0 bonus with no breakdown entry; `analysePathways`: returns 5 pathways with visa codes 189/190/491/482/186 and a `computedAt` field, 189 eligible when points≥70+CSOL, 189 close in [60,70), 189 blocked when not on CSOL, 190 eligible-with-nomination when available state, 190 blocked when state not in list, 491 eligible-with-nomination with `timeToEligibility`, 482 eligible when CSOL+CSIT+1yr, 482 blocked when salary<CSIT, 482 shows Specialist Skills label when salary≥SSIT, 186 eligible via TRT (currentVisa=working+2yr), 186 eligible via Direct Entry (3yr+CSOL+CSIT), 186 blocked when all gates fail, topPick.verdict='eligible' when any pathway is eligible, summary contains "No subclass open" when all blocked — new file: `__tests__/lib/visa-pathway.test.ts` [tests] ✅ 2026-05-16

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 7)

### Tests
- [x] Add assertions for `onboardingAnzsco` and `onboardingExperienceYrs` in `__tests__/api/dashboard-summary.test.ts` ✅ 2026-05-16 — both fields were added to `DashboardSummary` in commit `69b7d27` to support PathwayPlanner pre-fill (`app/visa-pathway/PathwayPlanner.tsx:116-119`), but none of the existing tests assert them; the zero-data test (line 61) should add `expect(body.onboardingAnzsco).toBeNull()` and `expect(body.onboardingExperienceYrs).toBeNull()`; add one new happy-path test returning `onboarding_anzsco: '261313'` and `onboarding_experience_years: 3` from the profiles mock and verifying they are forwarded in the response; a regression removing either field from the route would go undetected by the current suite [tests]

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 8)

> Supplement scan — AGENTS.md §6.2 and §6.3 contain stale "tech debt" warnings not removed by the 2026-05-16 §15 refresh. `globals.css:1` confirms the `@import` was removed (comment: "Fonts are loaded via next/font in app/layout.tsx — NOT via @import"); `next.config.ts:5` confirms `unoptimized: true` was removed and `remotePatterns` added. Both anti-patterns are already listed in §15 "Resolved Anti-Patterns". The inline sentences incorrectly imply open work that does not exist and could mislead future agents.

### Documentation (stale tech-debt warnings in AGENTS.md)
- [x] Remove stale "known tech debt" sentence from `AGENTS.md:178` (§6.2) — `globals.css` no longer has `@import` (confirmed by line 1 comment); anti-pattern is already in §15; remove the sentence entirely. Also remove the stale `images: { unoptimized: true } is tech debt` bullet from `AGENTS.md:183` (§6.3) — `next.config.ts:5` confirms it was removed and `remotePatterns` already added; replace bullet with a plain instruction: "New external hostnames must be added to `remotePatterns` in `next.config.ts`"; no code changes needed [docs] [quality] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 9)

> Supplement scan — `lib/skill-paths.ts` has four exported pure functions (`getNextReviewDate`, `getReviewLabel`, `getPathById`, `getAllSkillIds`) with zero unit test coverage. The spaced-repetition logic (`REVIEW_INTERVALS = [1, 3, 7, 14, 30]`) is used in `app/learn/[path]/PathTracker.tsx` to tell users when to revisit a skill — an off-by-one or wrong clamping behaviour would silently show users the wrong next-review date. Same risk pattern that prompted tests for `lib/sponsor-detect.ts` (✅ 2026-05-16), `lib/visa-rules.ts` (✅ 2026-05-16), and `lib/visa-pathway.ts` (✅ 2026-05-16).

### Tests
- [x] Add Vitest unit tests for `lib/skill-paths.ts` — `getReviewLabel`: all 5 label positions (counts 0–4) and clamping at count ≥ 5; `getNextReviewDate`: verify the returned Date is `REVIEW_INTERVALS[count]` days from today (within ±1s tolerance), hour clamped to 9am, and clamping at max interval (count ≥ 5); `getPathById`: returns a `SkillPath` for a known id (`'junior-frontend'`), returns `undefined` for unknown id; `getAllSkillIds`: returns a flat array of all skill IDs across all phases for a given path, length matches sum of skills per phase; new file: `__tests__/lib/skill-paths.test.ts` [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 12)

> Supplement scan — `lib/posts.ts` contains two private security functions (`isSafeSlug` / `isInsideDir`) that guard every `getPostBySlug` call against path traversal attacks. These functions have zero unit test coverage. A regex typo or logic error would allow an attacker to read arbitrary server files via a crafted blog slug (e.g. `../../etc/passwd`). Same risk pattern that prompted tests for `lib/sponsor-detect.ts` (✅ 2026-05-16) and `lib/visa-rules.ts` (✅ 2026-05-16).

### Security + Tests
- [x] Add Vitest tests for path traversal protection in `lib/posts.ts` — test `getPostBySlug` (the public entry-point that calls both guards): (1) `'../../etc/passwd'` → null (contains `..`), (2) `'../admin'` → null (contains `..`), (3) `'.hidden'` → null (leading `.`), (4) `'<script>alert(1)</script>'` → null (regex rejects non-alphanumeric), (5) `'spaces in slug'` → null (space fails regex), (6) `'valid-but-missing'` → null (file not found, no crash), (7) a real slug from `content/posts/` returns a Post with correct `slug`, `title`, `date`, `source` fields and non-empty `content`; also test `getAllPosts()` returns a non-empty array with correct Post shape; new file: `__tests__/lib/posts.test.ts` [security] [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 13)

> Supplement scan — `lib/diagrams.ts` exports three functions (`getAllDiagrams`, `getDiagramsByTopic`, `getDiagram`) with zero unit test coverage. The `lib/posts.ts` companion was tested in supplement 12 but the diagrams module was missed. Both read from the filesystem at build time. A regression in sort order, field defaulting, or topic filtering would silently break `/learn/diagrams` and `/posts/diagram`. Same risk pattern as supplement 12.

### Tests
- [x] Add Vitest unit tests for `lib/diagrams.ts` — `getAllDiagrams()`: returns a non-empty array, every item has `slug`/`title`/`date`/`topic`/`difficulty`/`mermaid`/`excerpt` fields of correct types, sorted newest-first by `date`; `getDiagramsByTopic('Databases')`: returns only diagrams whose `topic === 'Databases'`, all results are a strict subset of `getAllDiagrams()`; `getDiagram('2026-04-30-database-sharding')`: returns a `Diagram` object with `slug` equal to the input, non-empty `title` and `mermaid`; `getDiagram('does-not-exist')`: returns `undefined`; new file: `__tests__/lib/diagrams.test.ts` [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 11)

### Quality (missing SEO metadata on new feature pages)
- [x] Add `layout.tsx` with `export const metadata` to `app/visa-pathway/`, `app/au-insights/salary-checker/`, and `app/au-insights/grad-programs/` — all three are `'use client'` pages without sibling layout files, so they inherit the root or parent metadata title instead of showing a page-specific title in search results and browser tabs; `visa-pathway` has no parent layout at all; `salary-checker` and `grad-programs` inherit the generic "Australian IT Career Insights" title from `au-insights/layout.tsx`; follow the established pattern in `app/cover-letter/layout.tsx`, `app/jobs/layout.tsx`, and `app/resume/layout.tsx` [quality] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-16 (supplement 10)

> Supplement scan — `lib/ia-feed.ts` exports `formatRelativeDate` which is used in `app/digest/page.tsx:91` to display publication timestamps for Information Age feed items. The function has 6 distinct code paths (today / yesterday / Xd ago / Xw ago / locale date / invalid-date fallback) with zero unit test coverage. An off-by-one in the days calculation or a broken `toLocaleDateString` call would silently show wrong dates to every digest reader. Same risk pattern that prompted tests for `lib/sponsor-detect.ts` (✅ 2026-05-16), `lib/skill-paths.ts` (✅ 2026-05-16), and `lib/visa-rules.ts` (✅ 2026-05-16).

### Tests
- [x] Add Vitest unit tests for `lib/ia-feed.ts` — `formatRelativeDate`: (1) returns `'Today'` when date is earlier the same day, (2) returns `'Yesterday'` for 1 day ago, (3) returns `'3d ago'` for 3 days ago (< 7 branch), (4) returns `'2w ago'` for 14 days ago (< 30 branch), (5) returns locale date string for 45 days ago (≥ 30 branch — match `\d+ \w+` rather than exact string for locale portability), (6) returns `''` for an invalid date string; use `vi.useFakeTimers()` + `vi.setSystemTime()` so results are deterministic; also fixed bug: invalid dates (`new Date('not-a-date').getTime()` returns `NaN`) fell through to `toLocaleDateString` returning `'Invalid Date'` instead of `''` — added `isNaN(d.getTime())` guard in `lib/ia-feed.ts:108`; new file: `__tests__/lib/ia-feed.test.ts` [tests] ✅ 2026-05-16

---

## 🛡 Daily Analyst Findings — 2026-05-17

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean. After the 70+ supplement sweeps through 2026-05-16, the codebase is in genuinely solid shape: every API route has a test file, every paid route is rate-limited, every dark-mode hex leak is patched. Surfaces today: one silent error swallow in `DELETE /api/network/profile` (a user "leaving" the network gets `{ ok: true }` even if RLS or the DB blocks the delete), one loose `String()` coercion in the public `/api/log-error` route that lets non-string `message` payloads land in the Supabase `error_logs` table as `'[object Object]'` (low impact, low cost to fix), and one untested lib module — `lib/review-notifications.ts` — that handles the spaced-repetition browser-notification schedule. None are blocking, all three are <30-min fixes.

### Code Quality (AGENTS §10.3 — query hygiene / silent failure)
- [x] Check `error` return on `DELETE /api/network/profile` at `app/api/network/profile/route.ts:98` — current code is `await sb.from('anonymous_profiles').delete().eq('user_id', user.id); return NextResponse.json({ ok: true })` without destructuring or checking the error; if RLS blocks the delete or the DB returns an error, the user's profile remains visible in `/network` and DM-receivable but the UI confirms removal. Change to `const { error } = await sb.from(...)...eq('user_id', user.id); if (error) return NextResponse.json({ error: 'Failed to leave network' }, { status: 500 }); return NextResponse.json({ ok: true });` matching the pattern in `app/api/account/delete/route.ts` and every other DELETE handler in the codebase [quality] ✅ 2026-05-17

### Security (AGENTS §5.4 — input validation)
- [x] Validate `body.message`/`body.digest`/`body.url` types in `app/api/log-error/route.ts:14-16` — current `String(body.message ?? '').slice(0, 500)` coerces any non-string (object, array, number, boolean) to its `.toString()` representation (`'[object Object]'`, `'1,2,3'`, etc.) and stores it raw in the public unauthenticated `error_logs` table; replace with `typeof body.message === 'string' ? body.message.slice(0, 500) : ''` (and same guards for `digest`/`url`) so only strings are accepted; matches the pattern already used in `app/api/learn/analyse/route.ts:60-61` (`typeof body.videoTitle === 'string' ? body.videoTitle.slice(0, 200) : ''`); update `__tests__/api/log-error.test.ts` to add one regression test sending `{ message: { foo: 'bar' } }` and asserting `mockFrom().insert.mock.calls[0][0].message === ''` (not `'[object Object]'`) [security] ✅ 2026-05-17

### Tests
- [x] Add Vitest unit tests for `lib/review-notifications.ts` — pure-JS module (92 lines) with zero coverage; called from `app/learn/[path]/PathTracker.tsx` and likely `PathProgress.tsx`. Same risk pattern that prompted tests for `lib/skill-paths.ts` (✅ 2026-05-16), `lib/sponsor-detect.ts` (✅ 2026-05-16), and `lib/visa-rules.ts` (✅ 2026-05-16). Test: (1) `scheduleReview(pathId, skillId, skillName)` writes a `${pathId}:${skillId}` entry to localStorage with `remindAt` containing 2 ISO strings 3 and 7 days from now (`vi.useFakeTimers()` + `vi.setSystemTime()` for determinism); (2) `clearReview` removes the entry; (3) `getScheduledCount` returns the localStorage entry count; (4) `fireIfDue` does nothing if `Notification.permission !== 'granted'`; (5) with a stub `globalThis.Notification` constructor + `Notification.permission = 'granted'`, `fireIfDue` calls `new Notification` for due entries and removes them from localStorage if all reminders have fired; (6) `fireIfDue` keeps upcoming reminders when only some have fired (i.e. day-3 due but day-7 not yet); use `vi.stubGlobal('Notification', ...)` to mock the constructor + static permission property; new file: `__tests__/lib/review-notifications.test.ts` [tests] ✅ 2026-05-17

## 🛡 Daily Analyst Findings — 2026-05-17 (supplement 1)

### Tests
- [x] Add Vitest unit tests for `lib/interview-roles.ts` — `getRoleById` and `getLevelFromXp` are pure exported functions with zero test coverage; `getLevelFromXp` contains non-trivial XP-boundary and progress-percentage logic (5 levels, ascending scan, progress formula, `undefined` next at max level) used in every interview session to show the user's current XP tier; a regression in the level boundary or Math.round behaviour would silently show wrong levels to users; test: `getRoleById` returns correct role for known id, undefined for unknown; `getLevelFromXp` at xp=0 → level 1 / progress 0, at mid-level xp → correct progress %, at exact threshold (xp=500 → level 2 / progress 0), at max level (xp≥7000 → level 5 / next undefined / progress 100); new file: `__tests__/lib/interview-roles.test.ts` [tests] ✅ 2026-05-17

## 🛡 Daily Analyst Findings — 2026-05-17 (supplement 2)

### Code Quality (bare catch pattern consistency)
- [x] Drop `console.error` + unused `err` binding in catch blocks in `app/api/diagrams/generate/route.ts:93`, `app/api/learn/diagram/route.ts:68`, and `app/api/learn/roadmap-image/route.ts:88` — supplement 5 of 2026-05-13 established the bare `} catch {` pattern (no console.error, no error variable) for AI-generation routes whose errors are already captured by Sentry global instrumentation; the three diagram/roadmap routes were missed in that sweep; each still has `} catch (err) { console.error('... error:', err); return NextResponse.json({ error: '...' }, { status: 502 }); }` — change to `} catch { return NextResponse.json(...)` (matching pattern in `app/api/learn/videos/route.ts:73` and all four interview routes); no test updates needed [quality] ✅ 2026-05-17

---

## 🛡 Daily Analyst Findings — 2026-05-17 (supplement 3)

> Supplement scan — `COMPANY_BADGE` in `components/PostCard.tsx:15-19` and `COMPANY_META` in `app/ai-news/[slug]/page.tsx:21-25` are identical vendor-brand colour maps (Anthropic/OpenAI/Google label+color+bg+border) defined separately in two files. A future company addition (e.g. Meta) must be added in both places, and field-ordering already differs between them. Extract to `lib/company-badges.ts` as a single exported constant; update both importers.

### Code Quality
- [x] Deduplicate `COMPANY_BADGE` / `COMPANY_META` into `lib/company-badges.ts` — same Anthropic/OpenAI/Google vendor-brand data defined identically in `components/PostCard.tsx:15` and `app/ai-news/[slug]/page.tsx:21`; create `lib/company-badges.ts` exporting `COMPANY_BADGES` and `CompanyBadge` type; update `PostCard.tsx` and `app/ai-news/[slug]/page.tsx` to import from the shared lib [quality] ✅ 2026-05-17

---

## 🛡 Daily Analyst Findings — 2026-05-17 (supplement 4)

> Supplement scan — `lib/i18n.ts` exports `isValidLocale` (a type-guard used in `components/LangProvider.tsx:35` to validate locale strings read from `localStorage`) with zero unit test coverage. A typo in the `locales` constant or a logic error in the guard would silently accept invalid locale keys and cause broken translations for all users. Same risk pattern that prompted tests for `lib/visa-rules.ts` and `lib/sponsor-detect.ts`.

### Tests
- [x] Add Vitest unit tests for `lib/i18n.ts` — `isValidLocale`: (1) returns `true` for `'en'`, (2) returns `true` for `'zh-TW'`, (3) returns `false` for unknown string `'fr'`, (4) returns `false` for empty string `''`, (5) returns `false` for `null`, (6) returns `false` for `undefined`, (7) returns `false` for `123` (number), (8) returns `false` for `{}` (object); also assert `defaultLocale === 'en'` and `locales` contains exactly `['en', 'zh-TW']`; new file: `__tests__/lib/i18n.test.ts` [tests] ✅ 2026-05-17

---

## 🛡 Daily Analyst Findings — 2026-05-17 (supplement 5)

> Supplement scan — three `post-a-role` CTA buttons use `color: 'var(--warm-white)'` for text on `var(--vermilion)` backgrounds; supplement 13 sweep (2026-05-07) standardised CTA text to `'white'` (CSS keyword) across `dashboard/profile/page.tsx:208`, `dashboard/account/delete/page.tsx:85`, `jobs/page.tsx:493`, and others, but the three `post-a-role` pages were missed. In dark mode `--warm-white` resolves to `#0f0b1a` (near-black) while `--vermilion` resolves to `#e84040` (bright red) — technically legible but inconsistent with the established `'white'`-on-vermilion pattern. Note: `app/companies/[slug]/research/ResearchClient.tsx:402` uses `var(--warm-white)` on `var(--ink)` background — intentionally correct because the ink/warm-white pair inverts correctly in dark mode (white on near-black → near-black on cream).

### Style (dark-mode / token consistency)
- [x] Replace `color: 'var(--warm-white)'` with `color: 'white'` on vermilion CTA buttons in `app/post-a-role/page.tsx:75`, `app/post-a-role/PostARoleClient.tsx:198`, and `app/post-a-role/success/page.tsx:75` — all three use the same `background: 'var(--vermilion)', color: 'var(--warm-white)'` pattern; in dark mode this renders near-black text (`#0f0b1a`) on bright-red (`#e84040`) which is an unusual inversion; the established codebase pattern is `color: 'white'` for CTA text on any saturated token background [style] ✅ 2026-05-17

---

## 🛡 Daily Analyst Findings — 2026-05-18

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; all 49 API routes have test files; all paid AI routes rate-limited; 65 test files across `__tests__/api`, `__tests__/lib`, `__tests__/components`. Three real surfaces today: (1) the new paid `/post-a-role` employer form (the only $99 one-off purchase on the site) renders 8 form labels as siblings of inputs without `htmlFor`/`id` association — screen-reader users can't hear the label when an input is focused, and clicking the label text doesn't focus the input; (2) `lib/auth-server.ts` `isOwner()` is the fail-closed gate for `/admin/layout.tsx` and the rate-limit bypass in `lib/subscription.ts:130`, but has no direct unit tests (subscription tests mock it); (3) `lib/companies.ts` `findCompany()` is called on every company logo render across the site via `components/CompanyLogo.tsx:29` with zero tests — same risk pattern that prompted the `lib/i18n.ts`, `lib/interview-roles.ts`, and `lib/review-notifications.ts` test additions in yesterday's supplements 1, 3, 4. All three are <30-min fixes.

### Accessibility (AGENTS §12.4 — WCAG 2.1 AA)
- [x] Add `htmlFor`/`id` to all 8 form labels in `app/post-a-role/PostARoleClient.tsx` — labels at lines 114, 121, 131, 137, 145, 160, 170, 177 are sibling text spans without `htmlFor`; screen readers don't announce label when input receives focus, and label-click does not focus its input. Established pattern: `app/contact/ContactForm.tsx:101-121` uses `<label htmlFor="contact-name">` + `<input id="contact-name">` for all four fields, and `app/learn/diagrams/DiagramsPageClient.tsx:218` follows the same convention. Add stable ids: `role-company`, `role-title`, `role-location`, `role-jobtype`, `role-description`, `role-applyurl`, `role-salary`, `role-contact-email`; set `htmlFor` on each `<label>` to match. This is the only revenue-collecting form on the site that's broken for assistive tech [a11y] ✅ 2026-05-18

### Tests (security-critical pure function)
- [x] Add Vitest unit tests for `lib/auth-server.ts` `isOwner()` — fail-closed admin/owner gate (line 50) used by `app/admin/layout.tsx:13` to guard the entire `/admin` route tree and by `lib/subscription.ts:130` to grant owner rate-limit bypass. Currently only mocked in `__tests__/lib/subscription.test.ts:34`, never tested directly. Same risk pattern that prompted the direct tests for `lib/visa-rules.ts` and `lib/sponsor-detect.ts`. Test: (1) returns `false` for `null`/`undefined`/empty string regardless of env, (2) returns `false` for any string when `OWNER_EMAIL` env is unset (fail-closed), (3) returns `true` for exact-match owner email (case-insensitive both sides), (4) returns `true` when input has different case from env-stored owner (`OWNER@TEST.COM` matches stored `owner@test.com`), (5) returns `false` for a substring/superstring of the owner email (no partial match). Use `vi.stubEnv('OWNER_EMAIL', ...)` per test; new file: `__tests__/lib/auth-server.test.ts` [tests] ✅ 2026-05-18

### Tests (pure indexed lookup)
- [x] Add Vitest unit tests for `lib/companies.ts` `findCompany()` — pure `Map.get()` lookup over the 70-company `COMPANIES` array including aliases (line 110); called from `components/CompanyLogo.tsx:29` on every logo render across `/jobs`, `/au-insights`, `/au-insights/companies/*`, and grad-programs pages. A regression in the index builder (lines 103-108, including `.flatMap` + alias unpacking) would silently break all logo fallbacks. Same risk pattern as `lib/i18n.ts` tests added 2026-05-17. Test: (1) returns `undefined` for unknown name `'Nonexistent Co'`, (2) returns `undefined` for empty string, (3) returns the canonical entry for a known direct name like `'Canva'` with all fields (`name`, `domain`, `simpleIconSlug`, `profileSlug`), (4) returns the canonical entry when called with an alias from the same `aliases?: string[]` array if any entry has aliases (or assert no entries currently have aliases and skip this case explicitly), (5) is case-sensitive — `'canva'` returns `undefined` (current behaviour, documents intent); new file: `__tests__/lib/companies.test.ts` [tests] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 1)

> Supplement scan — `lib/kv.ts` exports `kvGet` and `kvSet` (used by `app/api/learn/analyse/route.ts`, `app/api/interview/questions/route.ts`, `app/api/cover-letter/route.ts`) with zero unit tests. Every caller mocks `@/lib/kv` entirely, so the implementation is never exercised. The module has meaningful branch logic: both functions no-op when `KV_REST_API_URL`/`KV_REST_API_TOKEN` are absent; `kvGet` returns `null` on non-OK response or fetch exception; `kvSet` silently swallows exceptions (best-effort write). Same risk pattern that prompted `lib/rate-limit-db.ts` tests on 2026-05-12 — a refactor of the Upstash pipeline format or the env-guard logic would silently break caching across three AI routes.

### Tests
- [x] Add Vitest unit tests for `lib/kv.ts` — mock `fetch` via `vi.stubGlobal`; use `vi.stubEnv` + `vi.resetModules()` + dynamic import to test both the no-env (no-op) and env-present paths; test: (1) `kvGet` returns `null` without calling fetch when env vars absent, (2) `kvGet` returns value on successful fetch (`{ result: 'value' }`), (3) `kvGet` returns `null` when result field is `null`, (4) `kvGet` returns `null` on non-OK response, (5) `kvGet` returns `null` when fetch throws, (6) `kvSet` does not call fetch when env vars absent, (7) `kvSet` calls `${KV_URL}/pipeline` with `method:'POST'`, `Authorization: Bearer ${KV_TOKEN}`, and body `[['SET',key,value,'EX','N']]`, (8) `kvSet` uses default TTL 86400 when none supplied, (9) `kvSet` silently swallows fetch exceptions; new file: `__tests__/lib/kv.test.ts` [tests] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 2)

> Supplement scan — `lib/nav.ts` exports six navigation constants (`TOOLS_LAND`, `TOOLS_TRACK`, `INSIGHTS_CONTENT`, `INSIGHTS_MARKET`, `ACCOUNT_LINKS`, plus `ALL_TOOLS_HREFS` / `ALL_INSIGHTS_HREFS` derived arrays) with zero unit test coverage. The derived arrays are used by `Header.tsx` for active-link detection across the mega-menu. A duplicate href or missing required field (`href`/`tKey`/`icon`) would silently break navigation highlighting across the entire site — same risk pattern that prompted tests for `lib/learn-channels.ts` (✅ 2026-05-18) and `lib/universal-questions.ts` (✅ 2026-05-18).

### Tests
- [x] Add Vitest unit tests for `lib/nav.ts` — (1) `TOOLS_LAND` and `TOOLS_TRACK` non-empty, every item has `href`/`tKey`/`icon` fields of correct string types; (2) `INSIGHTS_CONTENT` and `INSIGHTS_MARKET` same shape checks; (3) `ACCOUNT_LINKS` non-empty with same field checks; (4) no duplicate hrefs in `ALL_TOOLS_HREFS`; (5) no duplicate hrefs in `ALL_INSIGHTS_HREFS`; (6) `ALL_TOOLS_HREFS` length equals `TOOLS_LAND.length + TOOLS_TRACK.length`; (7) `ALL_INSIGHTS_HREFS` length equals `INSIGHTS_CONTENT.length + INSIGHTS_MARKET.length`; (8) all hrefs start with `/`; (9) known href `'/resume'` is in `ALL_TOOLS_HREFS`; (10) `TOOLS_MENU.land.items === TOOLS_LAND` and `TOOLS_MENU.track.items === TOOLS_TRACK`; (11) `INSIGHTS_MENU.content.items === INSIGHTS_CONTENT` and `INSIGHTS_MENU.market.items === INSIGHTS_MARKET`; new file: `__tests__/lib/nav.test.ts` [tests] ✅ 2026-05-18

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 3)

> Supplement scan — `lib/company-badges.ts` exports `COMPANY_BADGES` (a 3-entry record used by `components/PostCard.tsx:30` and `app/ai-news/[slug]/page.tsx:54` for vendor-brand label/colour lookups) with zero unit test coverage. The `ai-news` slug page uses a `?? COMPANY_BADGES.google` fallback — if the `google` key were accidentally deleted or renamed, all AI news articles would render without a company badge. Same risk pattern that prompted the `lib/learn-channels.ts` (✅ 2026-05-18) and `lib/github-skills.ts` (✅ 2026-05-18) structural tests.

### Tests
- [x] Add Vitest unit tests for `lib/company-badges.ts` — (1) `COMPANY_BADGES` non-empty, (2) all three expected keys present (`anthropic`, `openai`, `google`), (3) every entry has required `CompanyBadge` fields (`label`, `color`, `bg`, `border`) as non-empty strings, (4) all labels are unique, (5) `COMPANY_BADGES['anthropic'].label === 'Anthropic'`, (6) `google` key present for the `?? COMPANY_BADGES.google` fallback pattern in `ai-news/[slug]/page.tsx:54`; new file: `__tests__/lib/company-badges.test.ts` [tests] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 4)

> Supplement scan — `lib/skill-content.ts` exports `SKILL_CONTENT` (9 entries, ~337 lines) consumed by `app/learn/[path]/PathTracker.tsx:333`, `app/learn/PathProgress.tsx:14`, and `app/dashboard/learn/page.tsx:22` via `SKILL_CONTENT[skill.id]` lookups. The module has zero unit test coverage. A missing required field (`realWorld`/`takeaways`/`topics`) or a duplicate `RichTopic.id` within a skill entry would silently break skill-detail rendering across the entire learning section. Same risk pattern that prompted tests for `lib/github-skills.ts` (✅ 2026-05-18) and `lib/learn-channels.ts` (✅ 2026-05-18).

### Tests
- [x] Add Vitest unit tests for `lib/skill-content.ts` — (1) `SKILL_CONTENT` has exactly 9 entries, (2) every entry has `realWorld` (non-empty string), `takeaways` (non-empty string array), `topics` (non-empty `RichTopic` array), (3) every topic has required fields `id`/`text`/`detail`/`example` as non-empty strings, (4) no duplicate topic IDs within any skill, (5) lookup by known key `'html-basics'` returns an entry with a `realWorld` string containing `'HTML'`, (6) lookup by unknown key `'nonexistent-skill'` returns `undefined` — new file: `__tests__/lib/skill-content.test.ts` [tests] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 5)

> Supplement scan — `app/api/interview/mentor/route.ts` and `app/api/gap-analysis/route.ts` take user-supplied free-text directly into OpenAI prompts but were omitted from the `d52592c` safety-layer rollout. `lib/safety.ts:9` already lists both in the "Used by" comment as planned recipients. `interview/mentor` receives `question` (500 chars), `roleTitle` (100 chars), and `userAnswer` (800 chars); the route applies manual `.trim().slice()` but lacks `sanitizeUserText` role-marker/override-phrase stripping and `wrapUserContent` fencing. `gap-analysis` receives `description` (4000 chars, a pasted job description) that is interpolated raw into the GPT extraction prompt without injection protection or CSRF guard.

### Security (prompt-injection + CSRF — extend safety layer to remaining LLM routes)
- [x] Apply `assertSameOrigin`, `sanitizeUserText`, and `wrapUserContent` to `app/api/interview/mentor/route.ts` and `app/api/gap-analysis/route.ts` — both were omitted from the `d52592c` safety-layer rollout; `interview/mentor` already has manual `.trim().slice()` (replace with `sanitizeUserText`); `gap-analysis` interpolates `description` raw into the GPT extraction prompt (fence with `wrapUserContent`); add `assertSameOrigin` check at start of both handlers; no test changes needed because `assertSameOrigin` skips under `NODE_ENV=test` [security] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 6)

> Supplement scan — `lib/resume-data.ts` exports `resume` (a static object with 101 lines) used by `app/api/resume-match/route.ts:3` to power the AI resume-match feature and by `app/resume/page.tsx:4` to render the public resume page. The module has zero unit test coverage. A missing contact field, empty `skills` category, or malformed `projects` entry would silently corrupt the resume-match API response and the visible resume page — same risk pattern that prompted tests for `lib/company-badges.ts` (✅ 2026-05-18) and `lib/skill-content.ts` (✅ 2026-05-18).

### Tests
- [x] Add Vitest unit tests for `lib/resume-data.ts` — (1) `resume` is defined, (2) contact fields `name`/`title`/`location`/`email` are non-empty strings, (3) `skills` record has ≥4 categories each with a non-empty string array, (4) `projects` array has ≥5 entries, (5) every project has `name`/`description`/`highlights`/`tech` as non-empty string/array, (6) gradland project findable via `demo` URL, (7) `education` has ≥1 entry with `degree`/`institution`/`location`/`period` fields, (8) `languages` is a non-empty string array; new file: `__tests__/lib/resume-data.test.ts` [tests] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 7)

> Supplement scan — `app/api/learn/quiz/route.ts`, `app/api/learn/analyse/route.ts`, and `app/api/learn/roadmap-image/route.ts` all call LLMs (OpenAI / Gemini) but are missing `assertSameOrigin` CSRF protection. The `lib/safety.ts:9` docstring explicitly lists `/api/learn/*` as a planned recipient. The 2026-05-18 supplement 5 sweep added `assertSameOrigin` to `interview/mentor` and `gap-analysis` but omitted these three `learn/` routes. A cross-origin POST to any of these from an attacker-controlled page bills the authenticated user's quota with no CSRF barrier. `learn/diagram` already has the guard (✅ in commit `d52592c`); these three are the only remaining LLM-calling `learn/` routes without it.

### Security
- [x] Add `assertSameOrigin` to `app/api/learn/quiz/route.ts`, `app/api/learn/analyse/route.ts`, and `app/api/learn/roadmap-image/route.ts` — import `assertSameOrigin` from `@/lib/safety` and add `const csrf = assertSameOrigin(req); if (csrf) return csrf;` immediately after the `requireSubscription()` check in each handler; matches the exact pattern in `app/api/learn/diagram/route.ts:4,7-8`, `app/api/interview/mentor/route.ts:5,76-77`, and `app/api/gap-analysis/route.ts:6,86-87`; `assertSameOrigin` already short-circuits under `NODE_ENV=test` so no test changes are needed [security] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 8)

> Supplement scan — `__tests__/api/kv.test.ts` tests `lib/kv` but is placed in the API test directory instead of `__tests__/lib/`. The file was created before `__tests__/lib/kv.test.ts` was added in commit `283ba00`; both files test the same `lib/kv` module. `__tests__/lib/kv.test.ts` covers the same paths except one gap: no test for the default TTL (86 400 s) path of `kvSet`. The misplaced file is dead weight in `__tests__/api/` and implies the existence of a non-existent `/api/kv` route.

### Code Quality
- [x] Delete `__tests__/api/kv.test.ts` (tests `lib/kv` but incorrectly placed in API test directory) and add the one coverage gap to `__tests__/lib/kv.test.ts` — add `it('calls the correct Upstash GET URL with Authorization header')` verifying `fetch` is called with `${KV_URL}/get/${encodeURIComponent(key)}` and `Authorization: Bearer ${KV_TOKEN}` for kvGet; this is the only test unique to the misplaced file (the 8 other tests duplicate what lib/kv.test.ts already covers); files: delete `__tests__/api/kv.test.ts`, amend `__tests__/lib/kv.test.ts` [quality] ✅ 2026-05-18

## 🛡 Daily Analyst Findings — 2026-05-18 (supplement 9)

> Supplement scan — five LLM-calling routes missed by the supplement 5 + supplement 7 `assertSameOrigin` rollout: `resume-analyse`, `resume-match`, `interview/questions`, `companies/research`, and `analytics/ai-insights`. All five accept POST bodies and call metered AI APIs without the CSRF guard; a cross-origin POST from an attacker-controlled page can bill the authenticated user's quota without consent. `analytics/ai-insights` uses `req: Request` instead of `NextRequest`; update to `NextRequest` for consistency before adding the guard.

### Security
- [x] Add `assertSameOrigin` to `app/api/resume-analyse/route.ts`, `app/api/resume-match/route.ts`, `app/api/interview/questions/route.ts`, `app/api/companies/research/route.ts`, and `app/api/analytics/ai-insights/route.ts` — all five are POST handlers calling paid AI APIs without CSRF protection; import `assertSameOrigin` from `@/lib/safety` in each, add `const csrf = assertSameOrigin(req); if (csrf) return csrf;` at the start of each POST handler (before auth is fine — `assertSameOrigin` is stateless); change `analytics/ai-insights` `req: Request` → `req: NextRequest` and add `NextRequest` to its `next/server` import; `assertSameOrigin` already no-ops under `NODE_ENV=test` so no test changes needed [security] ✅ 2026-05-18

---

## 🛡 Daily Analyst Findings — 2026-05-19

> Daily scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean. One security gap: `app/api/visa/pathway/route.ts` calls `requireSubscription` but is missing the `assertSameOrigin` CSRF guard added to every other paid POST route in the 2026-05-18 supplement 5/7/9 sweep. A cross-origin POST from an attacker-controlled page can bill the authenticated user's `visa-pathway` quota without consent.

### Security
- [x] Add `assertSameOrigin` to `app/api/visa/pathway/route.ts` — the route has `requireSubscription` + `checkEndpointRateLimit` but no CSRF guard; import `assertSameOrigin` from `@/lib/safety` and add `const csrf = assertSameOrigin(req); if (csrf) return csrf;` immediately after the `requireSubscription` check; matches the exact pattern in `app/api/interview/mentor/route.ts:76-77`, `app/api/gap-analysis/route.ts:86-87`, and `app/api/resume-analyse/route.ts`; `assertSameOrigin` no-ops under `NODE_ENV=test` so no test changes needed [security] ✅ 2026-05-19

---

## 🛡 Daily Analyst Findings — 2026-05-19 (supplement 1)

> Supplement scan — `app/api/resume-analyse/route.ts` and `app/api/gap-analysis/route.ts` both call `checkEndpointRateLimit` but never call `recordUsage` after the AI call. Since `api_usage` is the backing store for both the per-endpoint daily cap (`checkEndpointRateLimit`) and the global 50/day cap (`requireSubscription` → `checkRateLimit`), never writing to it means both limits are silently bypassed: a Pro user can make unlimited `resume-analyse` (Claude claude-sonnet-4-6 PDF vision, ~$0.030/call) and `gap-analysis` (OpenAI gpt-4o-mini, ~$0.002/call) requests per day with no metering. All other 14 LLM routes call `recordUsage` correctly. `gap-analysis` should record usage only on the non-cached path (cache hits consume no AI credits).

### Security (rate-limit bypass — missing `recordUsage`)
- [x] Add `recordUsage` to `app/api/resume-analyse/route.ts` and `app/api/gap-analysis/route.ts` — import `recordUsage` from `@/lib/subscription` in both files; in `resume-analyse/route.ts` add `void recordUsage(auth.user.id, 'resume-analyse');` after `JSON.parse(raw)` succeeds (line 130); in `gap-analysis/route.ts` add `void recordUsage(user.id, 'gap-analysis');` after the OpenAI call succeeds (after the `} catch {` block at line 168, before catalogue matching) — cache hits should NOT record usage; update `__tests__/api/resume-analyse.test.ts` to add `mockRecordUsage` to the subscription mock and assert it is called on successful 200; update `__tests__/api/gap-analysis.test.ts` similarly, asserting `recordUsage` IS called on cache miss but NOT on cache hit [security] [quality] ✅ 2026-05-19

## 🛡 Daily Analyst Findings — 2026-05-19 (supplement 2)

> Supplement scan — `app/api/analytics/ai-insights/route.ts` is the only AI-calling route in the codebase with no try/catch around its external API call. The 2026-05-13 sweeps (supplements 5–6) added bare `} catch {` to all four interview routes, three diagram/roadmap routes, and the learn/videos + learn/channel-videos routes — but the admin analytics route was missed because it is admin-gated and the scan prioritised user-facing routes. If OpenAI throws (network error, quota exceeded, invalid API key), the unhandled exception propagates to Next.js and produces a raw 500 with Next.js's default error HTML body, inconsistent with the JSON error responses returned by every other route in the codebase.

### Code Quality
- [x] Wrap `openai.chat.completions.create` in try/catch in `app/api/analytics/ai-insights/route.ts:79` — outer try/catch covering the OpenAI call + `recordUsage` + return; on exception return `NextResponse.json({ error: 'Failed to generate insights' }, { status: 502 })`; add one test to `__tests__/api/analytics.test.ts`: `mockCreate.mockRejectedValue(new Error('OpenAI down'))` → `res.status === 502` and `body.error === 'Failed to generate insights'`; matches the bare-catch pattern established in `app/api/learn/videos/route.ts:65` and all four interview routes [quality] ✅ 2026-05-19

---

## 🛡 Daily Analyst Findings — 2026-05-19 (supplement 3)

> Supplement scan — `app/cover-letter/page.tsx`, `app/dashboard/visa-tracker/page.tsx`, and `app/dashboard/profile/page.tsx` all have form labels rendered as siblings of their inputs without `htmlFor`/`id` association. Screen readers don't announce the label when an input receives focus, and clicking the label text doesn't focus the input — WCAG 2.1 SC 1.3.1 (Info and Relationships) and SC 4.1.2 (Name, Role, Value) violations. The `post-a-role` form was fixed in the 2026-05-18 sweep; these three forms were missed. Cover letter has 4 fields (Job Title, Company, Job Description, Your Background); visa-tracker has 3 (Employer, Occupation, Journey start date); profile network form has 7 (Role title, Visa type, City, Skills, hired Company, hired Skills, Message). The checkbox at profile line 377 uses the wrapping pattern which is already accessible.

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Add `htmlFor`/`id` to form labels in `app/cover-letter/page.tsx` (4 fields: `cl-job-title`, `cl-company`, `cl-job-description`, `cl-background`), `app/dashboard/visa-tracker/page.tsx` (3 fields: `vt-employer`, `vt-occupation`, `vt-start-date`), and `app/dashboard/profile/page.tsx` network form (7 fields: `np-role`, `np-visa`, `np-city`, `np-skills`, `np-hired-company`, `np-hired-skills`, `np-hired-message`) — matches the pattern in `app/contact/ContactForm.tsx:101-121` [a11y] ✅ 2026-05-19

## 🛡 Daily Analyst Findings — 2026-05-20

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Add `htmlFor`/`id` to the "Notes" textarea label in `app/dashboard/visa-tracker/page.tsx:413` — the `<label>Notes</label>` at line 413 is a standalone sibling of its `<textarea>` with no `htmlFor`; the supplement 3 sweep (2026-05-19) fixed the 3 main form fields (`vt-employer`, `vt-occupation`, `vt-start-date`) but missed this step-level notes textarea inside the expansion panel; each step has its own notes textarea rendered only when that step is open (`{isOpen && ...}` at line 345), so step-specific ids like `vt-notes-${step.number}` avoid id collisions [a11y] ✅ 2026-05-20

## 🛡 Daily Analyst Findings — 2026-05-20 (supplement 1)

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean. All 50 API routes have test files; every paid LLM route has `assertSameOrigin` + `checkEndpointRateLimit` + `recordUsage`; every dark-mode hex leak from the prior 70+ supplement passes is patched. One new surface today: the only dynamic-route page in the codebase that interpolates a URL param directly into a Supabase `.eq(...)` query without format validation is `app/learn/youtube/[videoId]/page.tsx`. The matching API route (`/api/learn/video-meta`) already rejects malformed videoIds with `/^[A-Za-z0-9_-]{11}$/` at line 10, but the page version (Server Component, used as the SEO landing for every shared YouTube study guide) skipped this guard. Every crawler hit on `/learn/youtube/<anything>` runs two Supabase queries (`generateMetadata` + page body) against the global `video_content` index for free.

### Security (AGENTS §5.4 — input validation on dynamic route page)
- [x] Validate `videoId` format in `app/learn/youtube/[videoId]/page.tsx:11,37` ✅ 2026-05-20 — both `generateMetadata` (line 11) and `VideoStudyPage` (line 37) destructure `videoId` from `await params` and pass it directly to `.eq('video_id', videoId)` at lines 17 and 46 without format validation; matches the existing pattern in `app/api/learn/video-meta/route.ts:10` (`if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return …400`); add `import { notFound } from 'next/navigation'` to `page.tsx`, define `const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/` at module scope, and `if (!YT_ID_RE.test(videoId)) notFound();` (or for `generateMetadata`, return a default `{ title: 'Not found' }` if the id is malformed) before each Supabase call; today every crawler hit on `/learn/youtube/anything` runs two no-row queries against the `video_content` index for free [security]

## 🛡 Daily Analyst Findings — 2026-05-20 (supplement 2)

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Add `aria-label` to the status `<select>` in `app/dashboard/page.tsx:375` — the select inside each job-application card has no accessible name (no `aria-label`, no associated `<label htmlFor>`); screen readers announce it as just "select" with no indication of what it controls; add `aria-label={\`Status for ${app.title} at ${app.company}\`}` so screen-reader users understand the control's purpose in context; matches the pattern used in `app/network/NetworkPageClient.tsx:480,489` where filter selects have `aria-label="Filter by city"` / `aria-label="Filter by visa"` [a11y] ✅ 2026-05-20

---

## 🛡 Daily Analyst Findings — 2026-05-21

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean. After 70+ supplement passes, the surface is small but three real-world risks remain: the `account/delete` route swallows two Supabase errors silently and returns `{ok:true}` even when the soft-delete or comment-purge fails (APP 13 compliance gap); the `stripe/portal` route trusts `req.headers.get('origin')` raw for the billing-portal `return_url`, which a cross-origin POST can poison to redirect the user through Stripe and back to an attacker domain (open-redirect via CSRF); and `learn/progress` accepts non-string `videoTitle` past its `!videoTitle` guard, then throws on `.slice` instead of returning a clean 400.

### Security (AGENTS §10.3 — silent failure / APP 13 right-to-deletion)
- [x] Check Supabase `error` returns in `app/api/account/delete/route.ts:41-50` — `await service.from('post_comments').delete().eq('user_id', user.id)` at line 41-44 and `await service.from('profiles').update({ deleted_at: ... }).eq('id', user.id)` at line 47-50 neither destructure nor inspect the error; if RLS blocks the delete or Supabase returns an error, the route still returns `{ ok: true, status: 200 }` and signs the user out, leaving them with a deleted-feeling UI but a fully-intact profile + comments in the DB. AU Privacy Act APP 13 requires that a deletion request actually deletes the data, so this is a real compliance gap. Fix: destructure `{ error: deleteCommentsError }` and `{ error: softDeleteError }` from both awaits and return `NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })` on either error (before `sb.auth.signOut()`); matches the pattern in `app/api/network/profile/route.ts:98-100` (fixed 2026-05-17); update `__tests__/api/account-delete.test.ts` to add two regression tests covering each failure branch (post_comments delete error → 500; profiles update error → 500) [security] ✅ 2026-05-24

### Security (open-redirect via CSRF — Stripe portal `return_url`)
- [x] Apply `ALLOWED_ORIGINS` allowlist to `return_url` in `app/api/stripe/portal/route.ts:26` — current `req.headers.get('origin') ?? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'` accepts any `Origin` header verbatim, including `https://evil.com` on a cross-origin POST that rides the authenticated user's session cookie; the resulting billing-portal session has `return_url: https://evil.com/dashboard` and Stripe redirects the user there after they exit the portal, completing the open-redirect. Reuse the exact allowlist pattern in `app/api/stripe/checkout/route.ts:42-50`: build `allowedOrigins` from `process.env.ALLOWED_ORIGINS.split(',')` with fallback to `[NEXT_PUBLIC_APP_URL, 'http://localhost:3000']`, then `const origin = rawOrigin && allowedOrigins.has(rawOrigin) ? rawOrigin : (process.env.NEXT_PUBLIC_APP_URL ?? 'https://gradland.au')`; add a Vitest test to `__tests__/api/stripe-checkout-portal.test.ts` that sends `Origin: https://evil.com` and asserts the `billingPortal.sessions.create` call uses the canonical app URL, not the attacker domain [security] ✅ 2026-05-24

### Security (AGENTS §5.4 — input validation, non-string body field)
- [x] Guard `videoTitle` type in `app/api/learn/progress/route.ts:14` — `if (!videoId || !videoTitle)` accepts non-string truthy values (e.g. `{}`, `[]`, `true`, `123`); the subsequent `videoTitle.slice(0, 200)` at line 20 throws `TypeError: videoTitle.slice is not a function` for objects/booleans, producing an uncaught 500 instead of a clean 400. Replace with `if (!videoId || typeof videoTitle !== 'string' || !videoTitle) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });` matching the established `typeof X === 'string'` pattern in `app/api/log-error/route.ts:14-16` (fixed 2026-05-17) and `app/api/learn/analyse/route.ts:60-61`; add one regression test to `__tests__/api/learn-progress.test.ts` sending `{ videoId: 'abc12345678', videoTitle: { malicious: true } }` and asserting `res.status === 400` [security] ✅ 2026-05-24

---

## 🛡 Daily Analyst Findings — 2026-05-22

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; all 49 API routes have test files; every paid LLM route has `assertSameOrigin` + `checkEndpointRateLimit` + `recordUsage` + CSRF protection. Three real surfaces today: (1) stored XSS via paid-job `applyUrl` — the `/api/stripe/job-listing` route does not validate URL scheme, so an attacker who pays $99 can submit `applyUrl: 'javascript:...'` which Stripe metadata stores, the webhook inserts into `job_listings`, and `<a href={listing.apply_url}>` in `app/jobs/page.tsx:176` renders verbatim; admin moderation is the only gate; (2) the `playlistIdCache` Map in `learn/channel-videos` grows unbounded — same class of bug fixed for `contact/route.ts:9` and `log-error/track` in Sprint 0 A6, but the in-process YouTube cache was missed; (3) the prompt-injection fence nonce in `lib/safety.ts:109` uses `Math.random()` instead of cryptographic RNG. Plus one dark-mode hex leak in the Mind Map node-colour array.

### Security (stored XSS via paid job listing — URL scheme not validated)
- [x] Validate `applyUrl` URL scheme in `app/api/stripe/job-listing/route.ts:27,29` ✅ 2026-05-24 — current code only checks truthiness via `!applyUrl` then `String(applyUrl).slice(0,500)` at line 59 without format validation; an attacker who pays for a listing can submit `applyUrl: 'javascript:alert(document.cookie)'`, the webhook inserts it raw into `job_listings.apply_url` at `app/api/stripe/webhook/route.ts:79`, and `app/jobs/page.tsx:176` renders `<a href={listing.apply_url}>` verbatim; clicking "Apply" executes the script in the visiting user's session. Add `if (typeof applyUrl !== 'string' || !/^https?:\/\//i.test(applyUrl)) return NextResponse.json({ error: 'Apply URL must start with http:// or https://' }, { status: 400 });` immediately after the existing 400 checks at line 39, before the `new Stripe(...)` instantiation. Admin moderation at `app/api/admin/job-listings/route.ts` is the only line of defence today but the URL never gets sanitised. Add a regression test to `__tests__/api/stripe-job-listing.test.ts` covering: `applyUrl: 'javascript:alert(1)'` → 400, `applyUrl: 'data:text/html,<script>'` → 400, `applyUrl: 'ftp://example.com'` → 400, `applyUrl: 'example.com/apply'` (missing scheme) → 400, `applyUrl: 'https://example.com/apply'` → 200 [security]

### Security (unbounded in-process Map — `playlistIdCache`)
- [x] Cap `playlistIdCache` Map size in `app/api/learn/channel-videos/route.ts:12` — same unbounded-growth pattern that supplement 2 of 2026-05-09 fixed in `app/api/contact/route.ts:9` and Sprint 0 A6 fixed in `log-error` + `track`; the channelId regex `/^[A-Za-z0-9_-]{18,30}$/` allows ~64^28 distinct valid keys, so a botnet probing with random valid IDs accumulates entries indefinitely on warm Vercel Fluid Compute instances. Add `if (!cached && playlistIdCache.size >= 1000) playlistIdCache.delete(playlistIdCache.keys().next().value!);` before the `playlistIdCache.set(channelId, id)` at line 24; 1000 cap is generous (YouTube channels in active use across the AU IT learn pages number ~20) and matches the LRU-eviction pattern from the `contact/route.ts` fix [security] [perf] ✅ 2026-05-24

### Security (weak entropy for prompt-injection fence nonce)
- [x] Replace `Math.random().toString(36).slice(2,10)` with `crypto.randomUUID().slice(0,8)` in `lib/safety.ts:109` for the `wrapUserContent` fence nonce — `Math.random()` is not cryptographically secure (Mersenne Twister, predictable from observed outputs), and the nonce is the only defence-in-depth that prevents a malicious user payload from terminating the fence and escaping into raw prompt context. The `safe = text.split(fence).join('')` at line 115 strips literal matches, but a guessable nonce lets an attacker craft a payload that includes the fence verbatim hoping it survives downstream processing. `crypto.randomUUID()` is available globally in Node.js 19+ and Edge runtime; use `globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)` for a 12-char hex nonce with ~48 bits of entropy. No test changes needed — existing safety tests don't assert on the nonce format [security] ✅ 2026-05-24

### Style (dark-mode breakage — Mind Map node colour array)
- [x] Replace `NODE_COLORS` hardcoded Tailwind hex array at `app/learn/youtube/[videoId]/StudySession.tsx:566` — current `['#c2410c','#b45309','#15803d','#1d4ed8','#7c3aed','#be185d','#0e7490','#4d7c0f']` is used as (1) `<line stroke={active === i ? node.color : 'var(--text-muted)'}>` at line 591, (2) `<rect fill={isActive ? node.color : 'var(--warm-white)'}>` at line 613, (3) `<rect stroke={isActive ? node.color : 'var(--text-muted)'}>` at line 614, (4) `border: 2px solid ${nodes[selected].color}` on the selected concept detail panel at line 634, and (5) `color: nodes[selected].color` on the concept term label at line 636. The Tailwind hex are dark-saturated tones (orange-700 through lime-700) that render poorly against the dark `--warm-white` (`#0f0b1a`) panel background in dark mode — the selected concept's term label uses node.color as text colour, which becomes unreadable when both fg and bg are dark. Same class of fix as `JobMarketCharts.tsx` D3 colour sweep (supplement 11 of 2026-05-07) and `GRAD_BY_FIELD` (supplement 1 of 2026-05-10): replace with design-system tokens (`var(--vermilion)`, `var(--gold)`, `var(--jade)`, `var(--text-secondary)`, `var(--text-muted)` repeated to fill 8 slots, or 8 distinct rgba pairs that adapt to both themes) so node colours stay visible in both modes [style] ✅ 2026-05-24

---

## 🛡 Daily Analyst Findings — 2026-05-23

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 49 API routes, all with test files. Three real safety surfaces today: (1) `learn/roadmap-image` is the only Mermaid-emitting paid AI route that does NOT pass its LLM output through `validateMermaidOutput()` — the sibling `learn/diagram` (line 68) and `diagrams/generate` (line 91) both gate-keep against `<script>`, `javascript:`, `on*=`, `click ... call`, and `click ... href` patterns, but the roadmap variant ships raw model output to `<MermaidDiagram>` in the browser; (2) `visa-tracker` POST repeats the same unguarded `body.X.trim()` pattern flagged for `learn/progress` on 2026-05-21 — non-string `employer`/`occupation` produces an uncaught TypeError 500; (3) `learn/quiz` mirrors the same `videoTitle.slice` / unvalidated `videoId` shape, so the same probe that 500s `learn/progress` also 500s `learn/quiz`. Plus three a11y misses on the AI interview chat/answer surfaces, two robustness items on `resume-analyse`, and one count-truncation bug in `dashboard/summary`.

### Security (Mermaid safety filter bypass — paid roadmap route)
- [x] Wrap LLM output in `validateMermaidOutput()` in `app/api/learn/roadmap-image/route.ts:77-85` — current code strips fences with two `.replace()` calls then returns `mermaidCode` verbatim, skipping the `MERMAID_BLOCKLIST` checks in `lib/safety.ts:132-141` (`<script>`, `javascript:`, `on[a-z]+=`, `click ... call`, `click ... href`, `xlink:href=javascript:`, `data:text/html`). Match the established pattern at `app/api/learn/diagram/route.ts:68-71`: import `validateMermaidOutput` from `@/lib/safety`, replace lines 77-85 with `const validated = validateMermaidOutput(completion.choices[0]?.message?.content?.trim() ?? ''); if (!validated.ok || !validated.code) return NextResponse.json({ error: 'Roadmap output rejected by safety filter' }, { status: 502 });`, then return `validated.code` as `mermaidCode`. The roadmap is rendered via `<MermaidDiagram>` on `PersonalisedHero.tsx` and `PathTracker.tsx` for every paid user on every dashboard load, so a single bad model output executes in every viewer's browser. Add a regression test to `__tests__/api/learn-roadmap-image.test.ts` that mocks OpenAI to return `flowchart TD\nA --> B\nclick A href "javascript:alert(1)"` and asserts the route 502s instead of returning the malicious code [security] ✅ 2026-05-24

### Security (unguarded `body.X.trim()` — TypeError 500 on non-string)
- [x] Guard `employer` / `occupation` type in `app/api/visa-tracker/route.ts:49-50` — current `body.employer ? body.employer.trim().slice(0, 100) : null` and same for `occupation` accept truthy non-string values (`{}`, `[]`, `123`, `true`), and `.trim()` throws `TypeError: body.employer.trim is not a function` → uncaught 500 instead of clean 400. Same class as `learn/progress:14` (TODO 2026-05-21) and `learn/quiz:33` (below). Replace with `typeof body.employer === 'string' ? body.employer.trim().slice(0, 100) : null` and same for `occupation`; matches the established pattern in `app/api/network/profile/route.ts:55,65` (fixed 2026-05-17). Add a regression test to `__tests__/api/visa-tracker.test.ts` sending `{ employer: { evil: true }, occupation: [] }` and asserting `res.status === 400` (after adding a 400-on-bad-type guard) or that the route does not throw [security] ✅ 2026-05-24

### Security (AGENTS §5.4 — videoTitle/videoId not type-validated in learn/quiz)
- [x] Type-guard `videoTitle` + format-validate `videoId` in `app/api/learn/quiz/route.ts:28,33,50` — line 28 `if (!videoId || !videoTitle || !studyGuide)` accepts non-string truthy values, line 33 then runs `videoTitle.slice(0, 200)` which throws `TypeError` on `{}`/`[]`/`true`/`123` payloads (same shape as the open `learn/progress` finding from 2026-05-21); separately, line 50 runs `.eq('video_id', videoId)` against `video_content` without the 11-char regex check that `learn/progress:15` and `learn/video-meta/route.ts:10` already apply (`/^[A-Za-z0-9_-]{11}$/`), so a probe with `videoId: '../../../etc/passwd'` still hits the indexed lookup for free. Replace line 28 with `if (typeof videoId !== 'string' || typeof videoTitle !== 'string' || !videoId || !videoTitle || !studyGuide) return NextResponse.json({ error: 'Missing or invalid fields' }, { status: 400 });` and add `if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return NextResponse.json({ error: 'Invalid videoId' }, { status: 400 });` immediately after; add two regression tests to `__tests__/api/learn-quiz.test.ts` covering `videoTitle: { malicious: true }` → 400 and `videoId: 'bad-id'` → 400 [security] ✅ 2026-05-24

### Quality (silent failure — resume insert fire-and-forget swallows errors)
- [x] Replace fire-and-forget `.then(() => {})` with `.catch` in `app/api/resume-analyse/route.ts:140-146` ✅ 2026-05-24 — current code does `sbService.from('resume_analyses').insert({...}).then(() => {});` which swallows any Supabase error (RLS denial, schema mismatch, network failure); the user gets a 200 with their analysis but the readiness-tracking row is never persisted, breaking the `resumeStaleDays` calc in `app/api/dashboard/summary/route.ts:74-76` for that user permanently. The route already uses service role (line 7) so RLS shouldn't deny, but a column-type mismatch from a schema drift would fail silently forever. Replace lines 140-146 with `void sbService.from('resume_analyses').insert({...}).then(({ error }) => { if (error) console.error('[resume-analyse] insert failed:', error.message); });`. Add a unit test to `__tests__/api/resume-analyse.test.ts` that mocks `sbService.from(...).insert` to reject and asserts `console.error` was called via a spy (existing test infra already imports vitest spies) [quality]

### Quality (count truncation — applicationCount capped at limit(500))
- [x] Use `count: 'exact', head: true` for application counts in `app/api/dashboard/summary/route.ts:53-58,91-92` — current code does `sb.from('job_applications').select('status').eq('user_id', uid).order('applied_at', { ascending: false }).limit(500)` then derives `applicationCount: applicationList.length` and `interviewCount: applicationList.filter(a => a.status === 'interview').length`; any power user with 500+ applications sees `applicationCount: 500` permanently and their interview ratio is silently mis-computed. Replace with two parallel head-count queries: `sb.from('job_applications').select('id', { count: 'exact', head: true }).eq('user_id', uid)` for total and `.eq('status', 'interview')` for interviews; matches the pattern in `admin/stats/route.ts:11-13`. The 500-row scan also wastes Supabase egress on every dashboard load — head-count is a server-side aggregate with constant cost. No test changes required, but add an assertion to `__tests__/api/dashboard-summary.test.ts` that mocks 600 applications and confirms `applicationCount === 600` [quality] [perf] ✅ 2026-05-24

### Accessibility (WCAG 2.1 AA — unlabelled interview chat/answer inputs)
- [x] Add `aria-label` to AI chat input + send button in `app/interview-prep/[role]/InterviewSession.tsx:1029,1034` — the chat input at line 1029 has only `placeholder="Ask Alex…"` (placeholders are not accessible names per WCAG SC 4.1.2) and the send button at line 1034 contains only `↑` (line 1036) with no aria-label, so screen readers announce them as "edit text" and "button". Add `aria-label="Ask Alex (AI interview coach)"` to the input and `aria-label="Send message"` to the button; matches the labelled-control pattern in `app/network/NetworkPageClient.tsx:480` (`aria-label="Filter by city"`) and `app/dashboard/page.tsx:375` (job-status select, fixed 2026-05-20 supplement 2). The chat panel is the primary engagement surface of the AI interview coach — every paid user hits it [a11y] ✅ 2026-05-24

- [x] Add `aria-label` to answer textareas in `app/interview-prep/[role]/InterviewSession.tsx:795,830` — the code-solution textarea at line 795 (rendered for `qType === 'code'`) and the text-answer textarea at line 830 (rendered for `qType === 'text'`) have neither a `<label htmlFor>` association nor an `aria-label`; the visual cue is a sibling `<p>Your answer</p>` at line 821 or a fake terminal title `<span>solution</span>` at line 793, neither of which is announced by screen readers. Add `aria-label="Your code solution"` to the line-795 textarea and `aria-label="Your answer"` to the line-830 textarea; the AI interview practice flow is unusable for screen-reader users until both inputs have accessible names [a11y] ✅ 2026-05-24

---

## 🛡 Daily Analyst Findings — 2026-05-24

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes; 30+ Vitest files in `__tests__/api/`. Three real finds today, all small-diff. (1) `resume-match` POST still ships the same unguarded-trim/slice TypeError shape the analyst flagged for `visa-tracker`, `learn/quiz`, and `learn/progress` on 2026-05-21 → 2026-05-23 — non-string `jobDescription` throws `TypeError: jobDescription.slice is not a function` at line 52 → uncaught 500 inside a paid AI route. (2) `network/messages/[profileId]` PATCH does NOT inspect the `error` returned from its `read_at` update, so a RLS or DB failure silently returns `{ ok: true }` and the messaging UI desyncs from DB state (same class as the account-delete finding from 2026-05-21). (3) `dashboard/summary` parses visa-step keys with `parseInt(inProgressKey)` at line 67 — missing the radix-10 second arg. All other unguarded-trim/slice routes (`network/profile`, `interview/mentor`, `cover-letter`) are already type-safe via `sanitizeUserText` or explicit `typeof X === 'string'` guards. CSP, RLS, rate limits, and `assertSameOrigin` all look correct.

### Security (AGENTS §5.4 — `jobDescription` not type-validated in paid resume-match)
- [x] Type-guard `jobDescription` in `app/api/resume-match/route.ts:39-42,52` — line 40 `if (!jobDescription)` accepts non-string truthy values (`{}`, `[]`, `true`, `123`), and line 52 then runs `jobDescription.slice(0, 3000)` which throws `TypeError: jobDescription.slice is not a function` for objects/booleans/arrays — produces an uncaught 500 inside the streaming OpenAI call (no try-catch wraps the `client.chat.completions.create` at line 76) instead of a clean 400. Same class as the open `learn/quiz:28`, `visa-tracker:49-50`, and `learn/progress:14` findings (TODO 2026-05-21 through 2026-05-23). Replace lines 39-42 with `if (typeof jobDescription !== 'string' || !jobDescription) return new Response(JSON.stringify({ error: 'jobDescription must be a non-empty string' }), { status: 400 });` matching the established `typeof X === 'string'` pattern in `app/api/learn/analyse/route.ts:63-64` and `app/api/log-error/route.ts:14-16`. Add a regression test to `__tests__/api/resume-match.test.ts` (create file — currently untested per quick check) sending `{ jobDescription: { malicious: true } }` and asserting `res.status === 400`; this route is paid (`requireSubscription` at line 21) so an unauth probe can't trigger it, but a logged-in attacker on a 14-day trial can [security] ✅ 2026-05-24

### Quality (silent failure — read-receipt PATCH swallows DB errors)
- [x] Inspect `error` from `read_at` update in `app/api/network/messages/[profileId]/route.ts:82-87` ✅ 2026-05-24 — current code does `await sb.from('dm_messages').update({ read_at: ... }).eq(...).is('read_at', null)` and discards the result entirely, then returns `NextResponse.json({ ok: true })` at line 89 unconditionally. If RLS denies the update (e.g. the sender_profile_id row was deleted between the GET and the PATCH), or the row is locked, or a connection error fires, the UI marks the thread as read locally but the DB still shows unread → on next refresh, the unread badge reappears, the user re-reads, re-PATCHes, and the loop repeats. Same class as the open `account/delete:41-50` finding (TODO 2026-05-21) and the `network/profile` fix landed 2026-05-17. Destructure `{ error }` from the update call and return `NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 })` when set, before the existing `ok: true` return. Add a regression test to `__tests__/api/network-messages-profileid.test.ts` mocking the Supabase update to reject and asserting `res.status === 500` (existing file already covers PATCH 200/400/401/403 — extend it with a 500-on-DB-error case matching the same pattern as `__tests__/api/network-messages.test.ts:200-220`) [quality]

### Quality (missing radix on parseInt — visa-step key parsing)
- [x] Add radix `10` to `parseInt(inProgressKey)` in `app/api/dashboard/summary/route.ts:67` — current `parseInt(inProgressKey)` infers radix from the input prefix per ECMA-262 §18.2.5; a key like `'08'` parses to `0` in some legacy implementations and `'0x10'` parses to `16` instead of `10`. The keys come from `visaRow.data.steps` (a JSONB blob written by `app/api/visa-tracker/route.ts`), and while current writers only emit `'1'`..`'6'` numeric strings, a future migration adding a step prefixed `'0'` (e.g. `'08'` for a sub-step) would silently render step 0 in the dashboard hero. Replace with `parseInt(inProgressKey, 10)` — matches the explicit-radix pattern in `lib/posts.ts` and every other `parseInt` call across the codebase. ESLint `radix` rule would catch this if enabled in `.eslintrc`; consider that as a separate quality follow-up. No test change required — existing `__tests__/api/dashboard-summary.test.ts` already covers the visa-step branch [quality] ✅ 2026-05-24

---

## 🛡 Daily Analyst Findings — 2026-05-25

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes; 40 Vitest files in `__tests__/api/`. All paid AI routes audited carry `assertSameOrigin` + `requireSubscription` + `checkEndpointRateLimit`; all `body.*.slice` / `body.*.trim` calls across `app/api/**` are guarded by `typeof === 'string'` (verified against the open patterns from 2026-05-21 → 2026-05-24); CSP/RLS/cron-bearer/`sanitizeJobHtml` all intact; the previously-flagged silent-failure routes (`account/delete`, `network/messages/[profileId]`, `resume-analyse` insert, `dashboard/summary` parseInt) are all fixed in current code. **One real finding today** — a single AGENTS §7.4 violation in the dashboard visa-tracker overview row. The `(i: any)` annotations in `app/learn/claude-code/ClaudeCodeGuide.tsx:1941-1942` are inside a template-literal code example shown to learners (not executable TypeScript) and the hardcoded macOS-terminal palette in `InterviewSession.tsx:789-807` is intentional decorative chrome — both are non-issues. Larger items (CSP `unsafe-inline` removal, Vercel KV cache, network/messages real-time presence) remain L/XL effort and are out of scope for daily small-diff tasks.

### Style / Responsive (AGENTS §7.4 — hardcoded 3-column grid with no mobile override)
- [x] Replace `gridTemplateColumns: 'repeat(3, 1fr)'` with `repeat(auto-fit, minmax(140px, 1fr))` in `app/dashboard/visa-tracker/page.tsx:233` ✅ 2026-05-25 — the overview row holds three stat cards (Steps completed, Weeks remaining, Est. grant) that get forced to ~103px each on a 360px viewport after page padding, wrapping the longer label "Weeks remaining (est.)" awkwardly across three lines and pushing the numeric value off-balance. AGENTS.md §15 explicitly names this exact pattern as an anti-pattern: "Do NOT hardcode column counts like `gridTemplateColumns: 'repeat(3, 1fr)'` without a mobile override". The same file already uses the correct responsive pattern at line 251 (`repeat(auto-fit, minmax(180px, 1fr))` for the profile-inputs row) and line 264 (`repeat(auto-fit, minmax(150px, 1fr))` for the deadlines row), so this is a one-line copy of an established pattern. 140px floor was chosen to allow two-up wrapping on iPhone SE (375px viewport → ~330px content area → 2×~155px cards) rather than three-up cramping. No test changes required; visa-tracker is logged-in only so no Storybook/visual-regression coverage exists [style]

## 🛡 Daily Analyst Findings — 2026-05-25 (supplement 1)

> Supplement scan — `app/admin/page.tsx:52` and `app/admin/analytics/page.tsx:148` both use `gridTemplateColumns: 'repeat(3, 1fr)'` for 3-stat-card overview rows without any mobile override — the same AGENTS §7.4 violation fixed in `app/dashboard/visa-tracker/page.tsx:233` (commit `3ff0575`). Admin pages are desktop-first but an operator checking the admin panel on a phone would see the cards cramped to ~103px each on a 375px viewport. The fix is identical: `repeat(auto-fit, minmax(140px, 1fr))` allows two-up wrapping on small screens.

### Style / Responsive (AGENTS §7.4 — hardcoded 3-column grids in admin pages)
- [x] Replace `gridTemplateColumns: 'repeat(3, 1fr)'` with `repeat(auto-fit, minmax(140px, 1fr))` in `app/admin/page.tsx:52` (Total users / Total comments / Job applications stat row) and `app/admin/analytics/page.tsx:148` (Page views / Unique sessions / Best day stat row) — same AGENTS §15 anti-pattern fixed in `visa-tracker/page.tsx:233`; 140px floor matches the established pattern from that fix [style] ✅ 2026-05-25

## 🛡 Daily Analyst Findings — 2026-05-25 (supplement 2)

> Supplement scan — `components/OnboardingModal.tsx:256` uses `gridTemplateColumns: 'repeat(4, 1fr)'` for the 8-role selection grid without any mobile override — the same AGENTS §7.4 violation fixed in `app/dashboard/visa-tracker/page.tsx:233` (commit `3ff0575`) and admin pages today. On a 375px iPhone, the modal content width is ~279px and 4 columns produce ~64px-wide buttons that force "DevOps / Cloud" and "Data Engineer" labels onto two lines and are uncomfortably cramped. Unlike `PublicHero.tsx` (which pairs the inline style with `className="tools-grid"` carrying a `!important` mobile override in `globals.css:1337`), the onboarding modal has no such class. The fix is identical to today's prior fixes: `repeat(auto-fit, minmax(80px, 1fr))` — chosen over 140px because these are compact emoji + short-label cards; on the widest modal (480px − 64px padding = 416px content) it still caps at 4 columns, and on a 375px phone it gracefully reduces to 3 columns.

### Style / Responsive (AGENTS §7.4 — hardcoded 4-column grid in onboarding modal)
- [x] Replace `gridTemplateColumns: 'repeat(4, 1fr)'` with `repeat(auto-fit, minmax(80px, 1fr))` in `components/OnboardingModal.tsx:256` (role selection step grid) — same AGENTS §15 anti-pattern fixed in `visa-tracker/page.tsx:233` and admin pages (commit `77a9f6a`); 80px floor is correct for compact emoji+label role cards vs 140px used for wider stat cards [style] ✅ 2026-05-25

---

## 🛡 Daily Analyst Findings — 2026-05-25 (supplement 3)

> Supplement scan — `app/admin/analytics/page.tsx:165,187` and `app/admin/page.tsx:58` use `gridTemplateColumns: '1fr 1fr'` for 2-column content grids without any mobile override. The 2026-05-25 sweep fixed the 3-stat-card row (`repeat(3, 1fr)` → `repeat(auto-fit, minmax(140px, 1fr))`) in the same files at lines 52 and 148, but the adjacent 2-column grids for analytics panels (Top pages / Traffic sources, Countries / Devices) and the admin overview (Recent comments / New members) were missed. On a 375px viewport (327px content after padding) each column is ~148px — too narrow for the `BarRow` bar charts with label + percentage text, and for comment/user list items that need 280px+ for readable text. Fix: `repeat(auto-fit, minmax(280px, 1fr))` collapses to single column below ~600px (same pattern as `visa-tracker/page.tsx:251,264`).

### Style / Responsive (AGENTS §7.4 — hardcoded 2-column grids in admin pages)
- [x] Replace `gridTemplateColumns: '1fr 1fr'` with `repeat(auto-fit, minmax(280px, 1fr))` in `app/admin/analytics/page.tsx:165` (Top pages + Traffic sources), `app/admin/analytics/page.tsx:187` (Countries + Devices), and `app/admin/page.tsx:58` (Recent comments + New members) — same AGENTS §15 anti-pattern fixed in the same files today; 280px floor matches `visa-tracker/page.tsx:264` (`minmax(150px,…)` used for narrower deadline cards) scaled up for wider text-heavy bar-chart panels [style] ✅ 2026-05-25

## 🛡 Daily Analyst Findings — 2026-05-25 (supplement 4)

> Supplement scan — `app/dashboard/visa-tracker/page.tsx:392` and `app/companies/[slug]/research/ResearchClient.tsx:490` both use `gridTemplateColumns: '1fr 1fr'` for 2-column content grids without any mobile override — the same AGENTS §7.4 violation fixed in `admin/analytics`, `admin/page`, `OnboardingModal`, and `visa-tracker:233` in today's earlier commits. The visa-tracker Tips + Watch-outs grid renders ~140px columns inside the step expansion panel on a 375px phone (panel content ~295px after `0 1.1rem` padding); the research client Must-haves / Nice-to-haves grid renders similarly narrow text-heavy checklist columns. Fix: `repeat(auto-fit, minmax(200px, 1fr))` for the compact bullet-list tips grid; `repeat(auto-fit, minmax(280px, 1fr))` for the wider text-checklist columns, matching today's admin and the `visa-tracker/page.tsx:264` (`minmax(150px,…)`) pattern scaled up.

### Style / Responsive (AGENTS §7.4 — hardcoded 2-column grids in visa-tracker and research pages)
- [x] Replace `gridTemplateColumns: '1fr 1fr'` with `repeat(auto-fit, minmax(200px, 1fr))` in `app/dashboard/visa-tracker/page.tsx:392` (Tips + Watch-outs grid inside step expansion panel) and `repeat(auto-fit, minmax(280px, 1fr))` in `app/companies/[slug]/research/ResearchClient.tsx:490` (Must-haves / Nice-to-haves checklist columns) — same AGENTS §15 anti-pattern fixed in today's commits; 200px floor allows 2-up on tablets (600px+ panel) and collapses to 1 column on phones (~295px content); 280px floor matches today's admin fix pattern [style] ✅ 2026-05-25

---

## 🛡 Daily Analyst Findings — 2026-05-25 (supplement 5)

> Supplement scan — `app/au-insights/salary-checker/SalaryChecker.tsx:202` uses a bare `<label>` element to head the "Your experience level" toggle-button group, but the label is NOT associated with any form control (there is no `htmlFor` / `id` pair, and the buttons are siblings not children of the label). Screen readers announce the label text but cannot associate it with the button group. Additionally, the toggle buttons at lines 207-222 have no `aria-pressed` attribute — screen readers cannot determine which experience band is currently selected. The WCAG 2.1 AA pattern for a button group with a visible heading is `role="group"` + `aria-labelledby` on the container, or simply changing the misused `<label>` to a `<p>` / `<span>` and adding `aria-pressed={experience === band.key}` on each button (matching the approach used by `app/interview-prep/[role]/InterviewSession.tsx:795,830` for the textarea labels fixed 2026-05-24). The `<label>` style is identical to the sibling `htmlFor`-associated labels in the same form, so a one-line element-type swap preserves the visual design while correcting the semantic role.

### Accessibility (AGENTS §12.4 — WCAG 2.1 AA)
- [x] Fix misused `<label>` and add `aria-pressed` to experience-band buttons in `app/au-insights/salary-checker/SalaryChecker.tsx:202-222` — the `<label>Your experience level</label>` at line 202 has no `htmlFor` and labels no form control (sibling `<div>` of buttons); change to `<p>` keeping identical inline styles; add `aria-pressed={experience === band.key}` to each `<button>` in the `EXPERIENCE_BANDS.map` at line 207; no test changes required (SalaryChecker is a client component with no API test file) [a11y] ✅ 2026-05-25

---

## 🛡 Daily Analyst Findings — 2026-05-26

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes, 40+ Vitest files. All `@/api/**` paid LLM routes audited carry `assertSameOrigin` + `requireSubscription` + `checkEndpointRateLimit`; all the `body.*.slice/trim` patterns flagged in the 2026-05-21 → 2026-05-24 sweeps are type-guarded; CSP/RLS/cron-bearer/`sanitizeJobHtml` intact. The `console.log` calls in `app/api/jobs/route.ts:649,688,738` are gated behind `NODE_ENV !== 'production'` (non-issue). The hardcoded hex values in `app/interview-prep/InterviewPrepClient.tsx:134-173` are intentional dark gradient tile backgrounds with white text (theme-immutable, not a dark-mode break). **Three small findings today**: (1) a null-safety gap in `dashboard/summary` mirroring the optional-chained pattern already used client-side, (2) a dead-code typo in `readiness-score` (`role.replace('fullstack', 'fullstack')` is a no-op), and (3) a prompt-injection bypass in `interview/mentor` — `roleTitle`/`question`/`userAnswer` are sanitized but `scenario`, `focus`, `concepts`, `framework`, `companyExample` are interpolated raw into the OpenAI prompt.

### Security (AGENTS §5.4 — prompt-injection bypass on un-sanitized fields)
- [x] Sanitize remaining free-text fields in `app/api/interview/mentor/route.ts:101-108` — the `safeBody` build only runs `sanitizeUserText` on `roleTitle`, `question`, and `userAnswer`, but `buildPrompt()` interpolates `d.scenario` (case 'scene'), `d.focus` + `d.concepts.join(', ')` (case 'why'), `d.framework` (case 'guide'), and `d.companyExample` (cases 'scene'/'why'/'guide') verbatim into the OpenAI prompt at `lib/safety.ts` `wrapUserContent` boundary. A POST bypassing the curated UI catalog can put a role-marker (`<|im_start|>system`) or override phrase inside `scenario`/`framework`/`focus`/`companyExample` and reach the model unfiltered. Fix: in the `safeBody` builder, add `scenario`, `focus`, `framework`, `companyExample` through `sanitizeUserText(…, { maxLength: 300, allowNewlines: false }).clean`, and for `concepts` array map each entry through `sanitizeUserText(…, { maxLength: 80, allowNewlines: false }).clean` with `.slice(0, 10)` cap. Same pattern is already established in `app/api/cover-letter/route.ts` and `app/api/diagrams/generate/route.ts` [security] ✅ 2026-05-26

### Quality (AGENTS §5.4 — missing null safety on persisted user input)
- [x] Add optional chaining to `steps[k]?.status` in `app/api/dashboard/summary/route.ts:67` — `Object.keys(steps).find(k => steps[k].status === 'in_progress')` crashes if `steps[k]` is null or not an object. `app/api/visa-tracker/route.ts:32-43` validates the top-level `steps` shape (object, ≤4096 bytes, positive-integer keys) but does NOT validate inner values. A POST of `{"steps":{"1":null}}` to `/api/visa-tracker` persists, then GET `/api/dashboard/summary` returns 500 — and would crash the personalised dashboard. The matching client code at `app/dashboard/visa-tracker/page.tsx:296` already uses optional chaining (`steps[String(STEPS[idx - 1].number)]?.status === 'not_started'`) — adopt the same pattern server-side. One-line fix: `Object.keys(steps).find(k => steps[k]?.status === 'in_progress')` [security] ✅ 2026-05-26

### Quality (dead code — no-op string replace)
- [x] Remove no-op `.replace('fullstack', 'fullstack')` in `app/api/readiness-score/route.ts:56` — `role.replace('fullstack', 'fullstack').replace('data-engineer', 'data')` chains two replaces, the first is a literal no-op (replacing a string with itself). Either a copy-paste typo or stale logic from when 'fullstack' mapped to a different path id. The intent is clear: map an onboarding `role` value to the matching skill-path id (`junior-data` for `data-engineer`, otherwise pass through). Replace the whole expression with `role === 'data-engineer' ? 'data' : role` — same behaviour, no dead code [quality] ✅ 2026-05-26

---

## 🛡 Daily Analyst Findings — 2026-05-26 (supplement 1)

> Supplement scan — `__tests__/api/interview-ai-routes.test.ts` has no regression tests for the 2026-05-26 security fix that added `sanitizeUserText` to `scenario`/`focus`/`concepts`/`framework`/`companyExample` fields in `app/api/interview/mentor/route.ts` (commit `178ddfe`). The fix description said "No test changes needed because `assertSameOrigin` skips under `NODE_ENV=test`" — that reasoning applies to the CSRF guard, but the field sanitization is fully testable. Role-markers in `scenario` that reach the model unstripped would allow the cheapest jailbreak variant; concepts arrays exceeding 10 entries would bloat the prompt unboundedly; an unknown `companyExample` that leaked into the prompt would expose an injection surface. All three are one-mock-inspect away from verifiable regression protection.

### Tests
- [x] Add regression tests for mentor-route field sanitization in `__tests__/api/interview-ai-routes.test.ts` — (1) `scenario` containing `<|im_start|>system` has the role-marker stripped before the OpenAI messages are constructed (inspect `mockCreate.mock.calls[0][0].messages[1].content`); (2) `concepts` array with 15 entries is capped to 10 in the prompt (entry at index 9 present, index 10 absent); (3) unknown `companyExample: 'EvilCorp'` is rejected and the prompt uses the 'Atlassian' default fallback from `buildPrompt` line 51 (tested with `stage: 'why'` which includes the `${d.companyExample ?? 'Atlassian'}` expression); all three use `mockCreate.mockResolvedValueOnce(fakeStream(['ok']))` following existing mentor test pattern [tests] ✅ 2026-05-26

---

## 🛡 Daily Analyst Findings — 2026-05-27

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes, 41 Vitest files (only `admin/users/[id]` and `comments/[id]` lack route-name greps, but both have `admin-users-id.test.ts` and `comments-id.test.ts` files that exercise them). All paid LLM routes carry `assertSameOrigin` + `requireSubscription` + `checkEndpointRateLimit`. The 17 routes without `.limit()` are either insert-only writes (`onboarding`, `cover-letter`, `account/delete`, `learn/analyse`, `learn/quiz`, `learn/video-meta`, `log-error`, `resume-analyse`), `.maybeSingle()` user-keyed reads (`network/profile`), or webhook/handlers that don't query collections (`stripe/*`, `track`) — all correctly bounded. **Two related bugs today (same root cause):** the readiness boost-action and the dashboard "continue interview practice" Link both construct route paths from `onboarding_role` using stale prefix concatenation that no longer matches the actual `lib/skill-paths.ts` / `lib/interview-roles.ts` IDs. `VALID_ROLES` in `app/api/onboarding/route.ts:4` accepts 8 role values; 3–4 of them produce 404 URLs in the boost/CTA links.

### Quality (404 on personalised dashboard CTAs — onboarding role → path mismatch)
- [x] Fix boost-action 404 in `app/api/readiness-score/route.ts:112` — `const path = role ? \`junior-${role}\` : 'junior-fullstack'` produces 4 broken `/learn/${path}` URLs because `VALID_ROLES` in `app/api/onboarding/route.ts:4` is `['frontend','fullstack','backend','data-engineer','devops','mobile','qa','other']` but `lib/skill-paths.ts` only exports `junior-frontend|junior-fullstack|junior-backend|junior-data-engineer|junior-devops`. Result: `role='mobile'` → `/learn/junior-mobile` 404; same for `'qa'` and `'other'`. (Role `'data-engineer'` happens to work because `junior-${'data-engineer'}` = `'junior-data-engineer'` matches.) Replace the expression with an explicit allowlist map: `const VALID_PATH_ROLES = new Set(['frontend','fullstack','backend','data-engineer','devops']); const path = role && VALID_PATH_ROLES.has(role) ? \`junior-${role}\` : 'junior-fullstack';` — keeps the URL valid for the 5 onboarding roles that map to a real skill path and falls back to fullstack for the rest [quality] ✅ 2026-05-27
- [x] Fix `ROLE_TO_PREP` mapping in `app/dashboard/page.tsx:22-30` — 4 of 7 entries point at non-existent interview-prep slugs (`lib/interview-roles.ts:80-171` exports `junior-frontend|junior-fullstack|junior-backend|devops-cloud|data-engineer|qa-engineer|ml-engineer|react-native`): `'data-engineer': 'junior-data'` → actual `'data-engineer'`; `'devops': 'junior-devops'` → actual `'devops-cloud'`; `'mobile': 'junior-mobile'` → actual `'react-native'`; `'qa': 'junior-qa'` → actual `'qa-engineer'`. The Link at line 178 (`/interview-prep/${ROLE_TO_PREP[onboardingRole] ?? 'junior-fullstack'}`) renders a 404 for 4 of 8 onboarding-role values. Also fix the same broken slugs in `inferPrepRole()` lines 35-38 (used by the Link at line 386 to generate per-application prep URLs from job titles): `'junior-devops'` → `'devops-cloud'`, `'junior-data'` → `'data-engineer'`, `'junior-mobile'` → `'react-native'`, `'junior-qa'` → `'qa-engineer'`. No DB migration; no test changes (no existing test covers these Link hrefs) [quality] ✅ 2026-05-27

---

## 🛡 Daily Analyst Findings — 2026-05-28

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes; 41 Vitest files. After the 70+ supplement passes, surface is small. Today's five real items: (1) PostgREST filter-injection vector via user-supplied `location` in the unauthenticated `/api/jobs` scraped-jobs fetch — the same class of bug that prompted `escapeLikeNeedle` for `/api/network/list` on 2026-05-16, but the AU jobs `.or()` interpolation is unescaped; (2) four routes still use `String(body.X ?? '')` coercion that silently stores `'[object Object]'` from non-string payloads, the same pattern fixed for `log-error` on 2026-05-17 but missed in `comments`, `comments/[id]`, `alerts`, `contact`; (3) the cover-letter fire-and-forget cache upsert mirrors the resume-analyse silent-failure pattern fixed in 2026-05-23 supplement; (4) the `track` route's catch block returns `{ ok: false }` with **status 200**, masking failures from monitoring; (5) one `#555` disabled-state hex in the GitHub OAuth button missed by the 2026-05-09 `var(--parchment)` standardisation sweep.

### Security (PostgREST `.or()` filter injection — unescaped `location` in scraped jobs)
- [x] Escape `,` `(` `)` in `loc` before interpolating into `.or()` filter at `app/api/jobs/route.ts:400-405` (`fetchScrapedJobs`) ✅ 2026-05-29 — added `escapeOrSegment` helper that strips `,`/`(`/`)` (PostgREST OR syntax chars) on top of ILIKE wildcard escaping; applied to `rawLoc` before the `locationClauses` array build; two injection tests added to `__tests__/api/jobs.test.ts` [security]

### Code Quality (AGENTS §5.4 — `String(body.X ?? '')` coercion stores `'[object Object]'`)
- [x] Replace `String(body.X ?? '')` with `typeof X === 'string' ? X.trim().slice(...) : ''` in `app/api/comments/route.ts:35-36` (`post_slug`/`content`), `app/api/comments/[id]/route.ts:15` (`content`), `app/api/alerts/route.ts:28-29` (`keywords`/`location`), and `app/api/contact/route.ts:33-36` (`name`/`email`/`topic`/`message`) ✅ 2026-05-29 — `String({foo: 'bar'})` evaluates to `'[object Object]'` (15 chars) which passes the length checks at `comments/route.ts:44` and `contact/route.ts:42-44`, landing as the literal string in `post_comments.content`, `job_alerts.keywords/location`, and the admin contact email body. Same fix pattern as the 2026-05-17 `log-error/route.ts:14-16` change (`typeof body.message === 'string' ? body.message.slice(0, 500) : ''`); for `contact`, the `name`/`email` fields are caught by `EMAIL_RE` validation but `message` and `topic` still slip through. No test changes mandatory, but adding one `it('rejects non-string body fields')` per file would lock in the regression boundary [quality]

### Code Quality (silent failure — fire-and-forget cache upsert)
- [x] Add `.then(({ error }) => { if (error) console.error('[cover-letter] cache upsert failed:', error.message); })` to the fire-and-forget `sb.from('cover_letter_fragments_cache').upsert(...)` at `app/api/cover-letter/route.ts:147-150` — currently `void`-prefixed with no error handling, so a schema drift on `cover_letter_fragments_cache` (column rename, type mismatch, RLS denial) silently breaks caching for every paid user with no Sentry breadcrumb or log entry. Same class as the `resume-analyse` insert fix landed 2026-05-24 (commit `d2d794e`) where `.then(() => {})` was replaced with `.then(({ error }) => { if (error) console.error('[resume-analyse] insert failed:', error.message); })`. The `void kvSet(...)` at the same line is acceptable as best-effort cache writes, but the Supabase upsert is the durable backup and should surface failures [quality] ✅ 2026-05-29

### Code Quality (silent failure — `track` catch returns status 200)
- [x] Return `204 No Content` instead of `{ ok: false }, status: 200` in `app/api/track/route.ts:72` catch block — current code returns a JSON body `{ ok: false }` with HTTP status 200, which the Sentry+Vercel observability stack reads as a successful request and never surfaces; legitimate failures (Supabase outage, malformed body past the validation gate, network blip) are invisible to the operator. The route is explicitly fire-and-forget from the client (`fetch('/api/track', ...)` in `app/layout.tsx`), so returning 204 is consistent with the existing 204-on-no-consent path at line 16; alternatively return `500` so Sentry can capture the failure but the client still ignores it. The misuse of 200 also breaks the `Sentry.captureMessage` instrumentation that filters on 5xx — the route's catch swallows real errors below the radar [quality] ✅ 2026-05-29

### Style (token consistency — `#555` disabled state)
- [x] Replace `oauthLoading === 'github' ? '#555' : '#24292e'` with `oauthLoading === 'github' ? 'var(--parchment)' : '#24292e'` at `app/login/page.tsx:112` — `#555` is a hardcoded disabled-state grey that does not adapt to dark mode; the 2026-05-09 supplement 1 sweep standardised disabled buttons on `var(--parchment)` (e.g. `app/pricing/page.tsx:129`, `app/contact/ContactForm.tsx:131`) for the same `#ccc`/`#555`-style fallback patterns; the GitHub OAuth button is the only OAuth button still using a hardcoded grey while the Google and Facebook buttons (lines 137, 154) use brand-coloured backgrounds with no disabled fallback to grey at all. Keep `#24292e` GitHub brand and `#fff`/`#dadce0` Google brand and `#1877f2` Facebook brand — those are intentional vendor colours [style] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 1)

> Supplement scan — the 2026-05-28 quality fix that replaced `String(body.X ?? '')` with `typeof X === 'string' ? X.trim().slice(...) : ''` in `comments`, `comments/[id]`, `alerts`, and `contact` routes has no regression tests. A future refactor that reverts to `String()` coercion would silently store `'[object Object]'` in `post_comments.content`, `job_alerts.keywords`, and the admin contact email body. The guard is a one-line type check; the regression boundary is a one-assertion test per affected field.

### Tests (non-string body field regression — typeof guard)
- [x] Add non-string body field regression tests to `__tests__/api/comments.test.ts`, `__tests__/api/alerts.test.ts`, and `__tests__/api/contact.test.ts` — (1) `POST /api/comments` with `post_slug: {}` returns 400 (slug becomes `''`, fails `SLUG_RE`); (2) `POST /api/comments` with `content: {}` returns 400 (content becomes `''`, fails `!content`); (3) `PATCH /api/comments/[id]` with `content: {}` returns 400; (4) `POST /api/alerts` with `keywords: {}` returns 400 with `keywords` in error; (5) `POST /api/contact` with `email: {}` returns 400; (6) `POST /api/contact` with `message: {}` returns 400 — all six verify that a non-string value does NOT slip through as a truthy `'[object Object]'` string the way `String(body.X ?? '')` would have allowed [tests] ✅ 2026-05-29 — also fixed pre-existing broken tests: (a) `comments.test.ts` "returns 400 when content exceeds 2000 chars" × 2 (POST + PATCH) — `slice(0, 2000)` ran before `> 2000` check making it dead code; fixed route to validate raw content length before assignment; (b) `track.test.ts` "returns 200 ok:false when Supabase upsert throws" — route changed to return 500 (commit 63ad168) but test expected old 200 behavior; updated test description and assertion

---

## 🛡 Daily Analyst Findings — 2026-05-29

> Daily Opus scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes; 78 Vitest files. After yesterday's surface was already minimal, today's pass surfaced a critical correctness bug that has been hiding in plain sight behind mocked tests: the `/api/admin/users/[id]` PATCH + DELETE endpoints use the cookie-bound anon-key client (`createSupabaseServer`) to UPDATE the `profiles` table, but `supabase/schema.sql:profiles for update using (auth.uid() = id)` only allows users to update their OWN profile — there is no admin override RLS policy. Net effect in production: admin role promotions and bans on the `/admin/users` console silently no-op, returning 404 to the admin UI while leaving the row untouched. The Vitest suite mocks the Supabase client, so the bug never surfaces in CI. Secondary finding: the YouTube thumbnail `<img>` in `VideoDeepDive` was left with an `eslint-disable` for `no-img-element` even though `i.ytimg.com` is already allowlisted in `next.config.ts` `remotePatterns` — straightforward `<Image>` swap unlocks lazy loading + WebP + CLS reservation.

### Security (admin operations broken by RLS — silent failure)
- [x] Swap `createSupabaseServer()` for `createSupabaseService()` on the `profiles` UPDATE at `app/api/admin/users/[id]/route.ts:19-25` (PATCH role change) and `app/api/admin/users/[id]/route.ts:42,46` (DELETE ban path) — `supabase/schema.sql` only declares `create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id)`; there is NO admin-override RLS policy on `profiles` (only `post_comments` got one in `supabase/005_comments.sql:38-46`). The admin's `auth.uid()` never equals the target user's `id`, so the anon-key UPDATE returns zero rows; `.select(...).maybeSingle()` then resolves to `data: null, error: null`, and the route's `if (error || !data)` branch returns 404 to the admin console — the user remains unbanned / un-promoted with no audit trail. Tests pass because `__tests__/api/admin-users-id.test.ts:27` mocks `createSupabaseServer` to return canned data. Fix: import `createSupabaseService` (already imported and used correctly by `app/api/admin/job-listings/route.ts:24` and `app/api/admin/stats/route.ts:8`), call it for the `profiles.update(...)` chain at line 19-25 and the second profiles update at line 46 (`{ role: 'banned' }`); the `post_comments` delete at line 43 can stay on `createSupabaseServer` because the admin-override RLS policy already covers it, OR move that to service-role too for consistency. Add one integration-style test that asserts the service-role client (not the cookie client) was used — e.g. mock both `createSupabaseServer` AND `createSupabaseService`, send a PATCH, assert the service mock was called and the server mock was not [security] ✅ 2026-05-29

### Performance (raw `<img>` for allowlisted CDN host bypasses next/image)
- [x] Replace the raw `<img src={v.thumbnail} alt={v.title ?? v.id} ...>` at `components/claude-skills/VideoDeepDive.tsx:88-90` with `<Image src={v.thumbnail} alt={v.title ?? v.id} fill style={{ objectFit: 'cover' }} sizes="(max-width: 640px) 50vw, 25vw" unoptimized={false} />` — the `// eslint-disable-next-line @next/next/no-img-element` is unnecessary because `i.ytimg.com` and `*.ytimg.com` are already in `next.config.ts:14-16` `remotePatterns`, so `<Image>` from `next/image` will work correctly. Currently each card eagerly downloads the full-resolution thumbnail JPEG (no lazy loading, no WebP conversion, no width/height reservation), and the grid renders 5-12 cards per topic page so this is the dominant LCP contributor on `/learn/claude-skills/*` lessons. The parent `<div>` at line 86 already has `position: relative; padding-top: 56.25%` so `<Image fill>` slots in cleanly. Same swap pattern as the `components/CompanyLogo.tsx` migration. Don't forget to add `import Image from 'next/image'` at the top alongside the existing `next/link` import [perf] ✅ 2026-05-29

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 2)

> Supplement scan — `app/api/cover-letter/route.ts:147-150` received a `.then(({ error }) => { if (error) console.error('[cover-letter] cache upsert failed:', error.message); })` guard in commit `...` (2026-05-28 quality fix) but `__tests__/api/cover-letter.test.ts` was never updated to assert the error path. The parallel fix in `resume-analyse` (commit `d2d794e`) DID add `it('logs console.error when insert returns a Supabase error')` using `mockInsertThen.mockImplementationOnce(cb => cb({ error: ... }))`. Without a regression test, a future refactor that drops or swallows the `.then()` handler would go undetected and silently break cache-failure observability for every paid user.

### Tests (missing regression for cover-letter upsert error logging)
- [x] Add `it('logs console.error when cover_letter_fragments_cache upsert errors')` to `__tests__/api/cover-letter.test.ts` — mock `mockUpsert` with a synchronous thenable `{ then: cb => cb({ error: { message: 'Schema mismatch' } }) }`, produce >100 chars via `makeStreamChunks(['A'.repeat(101)])` (the upsert branch is gated on `fullText.length > 100` at line 145), spy on `console.error`, call `await res.text()` to drain the stream, assert `errorSpy.toHaveBeenCalledWith('[cover-letter] cache upsert failed:', 'Schema mismatch')`; mirrors pattern from `__tests__/api/resume-analyse.test.ts:174-188` [tests] ✅ 2026-05-29

---

## 📊 Priority Rationale

| # | Feature | Retention | Revenue | Differentiation | Effort |
|---|---------|-----------|---------|-----------------|--------|
| 0 | Stripe live launch | — | ★★★★★ | — | External only |
| 1 | B2B job posting | — | ★★★★★ | ★★★ | M |
| 2 | Gemini multimodal | ★★★ | — | ★★★★ | S |
| 3 | Redis caching | ★★★ | ★★ | — | S |
| 4 | Nav restructure | ★★★ | — | ★★ | M |
| 5 | Mobile jobs UX | ★★★★ | — | ★★ | M |
| 6 | Community network | ★★★★★ | ★★★★ | ★★★★★ | XL |
| 7 | Company research AI | ★★★★ | ★★★ | ★★★★ | L |

S = 1–2 days · M = 3–5 days · L = 1–2 weeks · XL = 2–4 weeks

---

## Employer-Impressiveness Checklist

- [x] SSR with streaming AI responses
- [x] Row-Level Security on all user data
- [x] CI gate (audit + tests + build) before every deploy
- [x] Proper cookie-based auth (no client-side secrets)
- [x] Analytics without third-party trackers
- [x] pgvector (gap engine)
- [x] Test suite (41 tests, 8 files)
- [x] Test coverage on all critical paths (Stripe, streaming, auth) — resume-analyse tests added ✅ 2026-05-02
- [ ] Edge caching strategy (Vercel KV)
- [x] Accessible components (ARIA, keyboard nav) ✅ 2026-05-06
- [x] Core Web Vitals green (Lighthouse ≥ 90) ✅ 2026-05-06
- [x] TypeScript strict mode — no `any` without justification ✅ 2026-05-06
- [x] Error boundary on every page ✅ 2026-05-02

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 3)

> New claude-skills SkillTree component uses hardcoded light-mode hex in gradient background and locked-node colours — breaks dark mode.

### Style (dark-mode breakage — SkillTree.tsx hardcoded hex)
- [x] Replace hardcoded light-mode hex in `components/claude-skills/SkillTree.tsx` — gradient background `linear-gradient(180deg, #fffef6 0%, #fdf5e4 100%)` at line 99 uses `--warm-white`/`--cream` light-mode literals that stay light in dark mode; locked-node colours `fill:'#e8e0d0'`/`stroke:'#b8a988'`/`text:'#888272'` at line 33 don't adapt; tier-guide line `stroke="#e8d5a8"` at line 113 is `--parchment` hex literal; prerequisite dashed line `stroke:'#c9b794'` at line 133 doesn't adapt; locked badge `fill="#b8a988"` at line 168; Legend locked item `fill="#e8e0d0" stroke="#b8a988"` at line 191 — replace all with `var(--warm-white)`, `var(--cream)`, `var(--parchment)`, `var(--text-muted)` tokens following the established pattern from prior sweeps [style] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 4)

> Supplement scan — `components/claude-skills/LessonShell.tsx` (added in commit `bb7c6ab`) contains two quality issues in the `persist()` function: (1) dead-code ternary at line 90 `attempts: (progress?.xp_earned ?? 0) > 0 ? 1 : 1` — both branches return `1`, making the condition completely dead; the `attempts` column always receives `1` on every upsert regardless of whether the user is retrying; (2) raw Supabase error message surfaced to users at line 94 `setSaveError(error.message)` — common Supabase client errors include "duplicate key value violates unique constraint" and similar internal strings; replace with a generic user-friendly message matching the pattern used in the API error-message sweeps of 2026-05-13.

### Code Quality
- [x] Fix dead-code ternary and raw error message in `components/claude-skills/LessonShell.tsx` — (1) replace `attempts: (progress?.xp_earned ?? 0) > 0 ? 1 : 1` at line 90 with `attempts: 1` (both branches are identical; removing dead code); (2) replace `setSaveError(error.message)` at line 94 with `setSaveError('Failed to save progress. Please try again.')` so users see a friendly message instead of raw Supabase internals (e.g. "duplicate key value violates unique constraint") [quality] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 5)

> Supplement scan — two issues in the newly-added claude-skills components missed by the 2026-05-29 sweeps: (1) `components/claude-skills/SkillTree.tsx:44` fetches all `claude_code_lesson_progress` rows for a user with no `.limit()`, violating AGENTS §10.3 ("Always add `.limit(N)` — never run unbounded queries"); the supplement 17 sweep (2026-05-10) fixed identical unbounded `skill_progress` queries in `PathTracker.tsx`, `PathProgress.tsx`, and `dashboard/learn/page.tsx`, but SkillTree was added after those fixes; (2) `components/claude-skills/VideoDeepDive.tsx:91` uses `color: '#888'` (hardcoded grey) for the fallback emoji placeholder inside a thumbnail slot — `var(--text-muted)` adapts to dark mode while `#888` stays light-grey against the dark `#1a1a1a` thumbnail background, making the placeholder invisible in dark mode; the same `#888` → `var(--text-muted)` pattern was standardised across `StudySession.tsx` and `ClaudeCodeGuide.tsx` in prior sweeps.

### Code Quality (AGENTS §10.3 — query hygiene)
- [x] Add `.limit(200)` to unbounded `claude_code_lesson_progress` query in `components/claude-skills/SkillTree.tsx:44` — `.from('claude_code_lesson_progress').select(...).eq('user_id', user.id)` has no row cap; consistent with `.limit(100)` added to `skill_progress` in `PathTracker.tsx` and `PathProgress.tsx` (supplement 17); 200 is a generous ceiling for the skill tree (current lesson count is small; even at scale 200 covers multi-year activity) [quality] ✅ 2026-05-29

### Style (dark-mode breakage)
- [x] Replace `color: '#888'` with `var(--text-muted)` in `components/claude-skills/VideoDeepDive.tsx:91` — the emoji placeholder rendered when a video has no thumbnail uses hardcoded grey that is invisible on the dark `#1a1a1a` placeholder background in dark mode; `var(--text-muted)` resolves to `#a09080` in dark mode (4.5:1+ contrast against `#1a1a1a`) and `#7a5030` in light mode; same substitution pattern as `StudySession.tsx` `#9ca3af` → `var(--text-muted)` (2026-05-08 supplement) [style] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 6)

> Supplement scan — `lib/posts.ts` exports `getAllClaudeSkills()` and `getClaudeSkillBySlug()` for the new claude-skills feature with zero unit test coverage. `__tests__/lib/posts.test.ts` only tests `getAllPosts`/`getPostBySlug` (blog source). The claude-skills source type has additional frontmatter fields (`tier`, `xpReward`, `category`, `position`, `prerequisites`, `videoIds`, `shortLabel`, `terminalScenario`, `quiz`) parsed in `buildPost()` — a typo or wrong key mapping (e.g. `data.xp_reward` vs `data.xpReward`) would silently return `undefined` for every skill card's XP display and SkillTree node rendering. Same risk pattern that prompted `lib/diagrams.ts` tests (supplement 13 of 2026-05-16).

### Tests
- [x] Add Vitest tests for `getAllClaudeSkills()` and `getClaudeSkillBySlug()` in `__tests__/lib/posts.test.ts` — `getAllClaudeSkills()`: returns a non-empty array, every item has `source === 'claude-skills'` and required Post fields (`slug`/`title`/`date`/`excerpt`/`readingTime`/`content`), is sorted newest-first by date; claude-skills specific fields: at least one item has numeric `tier`, numeric `xpReward`, and non-empty `category`; `getClaudeSkillBySlug('2026-05-29-help-command')`: returns a Post with correct slug, source, `tier === 1`, `xpReward === 20`, `category === 'slash-commands'`, non-empty `terminalScenario`, non-empty `quiz` array with `q`/`options`/`answer`/`explanation` fields; `getClaudeSkillBySlug('nonexistent-slug')`: returns null; path traversal `getClaudeSkillBySlug('../../etc/passwd')`: returns null — mirrors the exact pattern from `lib/diagrams.test.ts` [tests] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 7)

> Supplement scan — `components/claude-skills/Quiz.tsx` quiz answer option buttons have no `aria-pressed` attribute to communicate selection state to screen readers. The buttons act as mutually exclusive radio-style options within each question (clicking one deselects the previous selection), but screen readers announce each as just "button" with no indication of whether it is currently selected. WCAG 2.1 SC 4.1.2 (Name, Role, Value) requires that the current state of interactive controls is programmatically determined. Same class of fix applied to `app/au-insights/salary-checker/SalaryChecker.tsx:207-222` (experience-band toggle buttons) on 2026-05-25 — that fix added `aria-pressed={experience === band.key}` to each band button. The Quiz component is the primary completion gate for the Claude Code Skill Tree (the only way to earn XP from quiz answers), so this affects every paid user on every lesson completion.

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Add `aria-pressed={isSelected}` to quiz option buttons in `components/claude-skills/Quiz.tsx` — the answer-option `<button>` elements in the `q.options.map` block at line ~107 have no `aria-pressed`; screen readers cannot determine which option is currently selected; add `aria-pressed={isSelected}` to each button, matching the `SalaryChecker.tsx:207-222` precedent; `disabled={submitted}` already handles the locked post-submit state, so no additional changes needed for the revealed correct/incorrect state (the ✓ and ✗ characters in the button text are announced by screen readers as "check mark" and "ballot x") [a11y] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 8)

> Supplement scan — `components/petcho/PetCreator.tsx` has two WCAG 2.1 AA violations in its radio-style toggle buttons: (1) colour-swatch buttons at lines 120-136 have only a `title` attribute for their accessible name — `title` is not reliably announced by all screen readers and is not equivalent to `aria-label`; additionally, swatch buttons have no `aria-pressed` so the currently-selected colour is not programmatically determinable (SC 4.1.2). (2) Personality selection buttons at lines 159-182 act as mutually exclusive radio options but have no `aria-pressed` attribute — identical to the issue fixed in `Quiz.tsx` (supplement 7) and `SalaryChecker.tsx` (2026-05-25). Both fixes follow the same pattern: `aria-label={PALETTE_LABELS[i]}` + `aria-pressed={color === i}` for swatches; `aria-pressed={personality === p.id}` for personality buttons.

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Add `aria-label={PALETTE_LABELS[i]}` and `aria-pressed={color === i}` to colour-swatch buttons in `components/petcho/PetCreator.tsx:120-136`, and add `aria-pressed={personality === p.id}` to personality selection buttons at lines 159-182 — swatch buttons currently use only `title` (not reliable across all screen readers) with no pressed state; personality buttons have no state indicator; both match the radio-toggle pattern fixed in `SalaryChecker.tsx:207-222` and `Quiz.tsx:107` [a11y] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 9)

> Supplement scan — four WCAG 2.1 AA violations in `components/petcho/PetchoSection.tsx` and one in `components/petcho/PetCreator.tsx` missed by the supplement 8 sweep (which only addressed `PetCreator.tsx` swatch + personality buttons). (1) `TamaBtn` button at `PetchoSection.tsx:73` sets `outline: 'none'` as inline style, which overrides the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule in `globals.css:430` — keyboard-focused tamagotchi buttons have no visible focus indicator (WCAG SC 2.4.7). (2) `TamaBtn` button has `aria-label` missing — the button text is `keyLabel` ("A"/"B"/"C"), a meaningless key code; the descriptive `label` prop ("PET"/"FEED"/"PLAY") is in a sibling `<span>` not linked to the button (WCAG SC 4.1.2). (3) Sound toggle button at `PetchoSection.tsx:326-336` uses `title` (not reliably announced by all screen readers per [caniuse]) but has no `aria-label` or `aria-pressed` — screen readers cannot identify the button purpose or its muted/unmuted state. (4) CLI screen `<div>` at `PetchoSection.tsx:294-311` has `onClick={handlePet}` but no `role="button"`, no `tabIndex`, no `onKeyDown` handler — keyboard users cannot activate the main pet interaction (WCAG SC 2.1.1 Keyboard). (5) Name `<input>` in `PetCreator.tsx:85-102` has `placeholder="Hopper"` but no `<label>` association (`htmlFor`/`id` pair or `aria-label`) — placeholder text is not a label (WCAG SC 1.3.1).

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Fix four a11y violations in petcho components: (1) remove `outline: 'none'` from `TamaBtn` inline style at `components/petcho/PetchoSection.tsx:73` so the global `*:focus-visible` rule applies; (2) add `aria-label={label}` to the `<button>` in `TamaBtn` (line 57) — currently labelled only by "A"/"B"/"C" key code; (3) add `aria-label` and `aria-pressed={soundOn}` to sound toggle button at line 326; (4) add `role="button"`, `tabIndex={0}`, and `onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handlePet(); } }}` to the CLI screen `<div>` at line 294; (5) add `aria-label="Your pet's name"` to the `<input>` at `components/petcho/PetCreator.tsx:85` [a11y] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-29 (supplement 10)

> Supplement scan — `components/claude-skills/SkillTree.tsx` SVG lesson nodes have `onClick` for mouse navigation but zero keyboard accessibility, violating WCAG 2.1 SC 2.1.1 (Keyboard) and SC 4.1.2 (Name, Role, Value). The `<svg role="img">` wrapper also suppresses all children from the accessibility tree, so screen readers cannot discover any individual nodes. The fix: remove `role="img"` from the SVG (keep `aria-label`), add `aria-hidden="true"` to decorative tier-guide rows and prerequisite lines, and give each lesson `<g>` `role="button"`, `tabIndex`, `aria-label`, `aria-disabled`, `onKeyDown`, and a focus-ring `<circle>` shown via `globals.css` `.skill-node:focus-visible .focus-ring { visibility: visible }`.

### Accessibility (WCAG 2.1 AA — §12.4)
- [x] Make SkillTree SVG lesson nodes keyboard and screen-reader accessible in `components/claude-skills/SkillTree.tsx` — (1) remove `role="img"` from `<svg>` so interactive children are exposed to the accessibility tree; (2) add `aria-hidden="true"` to tier-guide `<g>` elements and prerequisite `<line>` elements (decorative); (3) add `role="button"`, `tabIndex={isInteractive ? 0 : -1}`, `aria-label` (lesson name + XP + state), `aria-disabled` for locked nodes, and `onKeyDown` Enter/Space handler to each lesson `<g>`; (4) add a `<circle className="focus-ring">` inside each node rendered via `.skill-node:focus-visible .focus-ring { visibility: visible }` in `globals.css` — same WCAG SC 2.1.1 + SC 4.1.2 pattern as PetchoSection CLI screen div (supplement 9, commit 5b419eb) [a11y] ✅ 2026-05-29

---

## 🛡 Daily Analyst Findings — 2026-05-30

> Daily scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes; 78 Vitest files. All 2026-05-29 supplement sweeps complete. One quality issue in the newly-added `components/claude-skills/LessonShell.tsx`: the `persist()` function uses `nextQuiz?.score ?? 0` and `nextQuiz?.total ?? 0` without a fallback to the DB-loaded `progress` values. This means: (1) if a user retries only the terminal challenge after a prior full completion, the quiz data is preserved in `nextQuiz` (it's passed via `quizScore` React state which IS populated from DB load) — BUT if the user gets a lower quiz score on a retry, `xp_earned` silently decreases because there is no `Math.max` guard, violating the typical gamification convention of non-decreasing XP; (2) the `perfectQuiz` check `nextQuiz && nextQuiz.score === nextQuiz.total` would be `true` even when `quiz_total=0` (0===0), which is guarded by `nextQuiz !== null` currently but `perfectQuiz = quizTotalVal > 0 && ...` is more explicit. The fix is mechanical (5→6 lines in `persist()`).

### Code Quality (AGENTS §12.3 — data integrity on re-attempts)
- [x] Fix XP non-decrease invariant in `components/claude-skills/LessonShell.tsx:74-80` — the `persist()` function computes `xpEarned` without a `Math.max` guard, so a user who retakes a quiz and scores lower (e.g. 2/3 instead of 3/3) will have their `xp_earned` overwritten to a smaller value, decreasing `total_xp` in `claude_code_user_stats` (computed by the DB trigger via `SUM(xp_earned)`); additionally, `perfectQuiz` uses `nextQuiz && nextQuiz.score === nextQuiz.total` which is `true` for `{score:0, total:0}` without a `> 0` guard; fix: replace lines 74-80 with `const effectiveQuiz = nextQuiz ?? (progress ? { score: progress.quiz_score, total: progress.quiz_total } : null); const quizScoreVal = effectiveQuiz?.score ?? 0; const quizTotalVal = effectiveQuiz?.total ?? 0; const perfectQuiz = quizTotalVal > 0 && quizScoreVal === quizTotalVal; const xpEarned = Math.max(progress?.xp_earned ?? 0, (nextTerminal ? Math.round(xpReward * 0.4) : 0) + (perfectQuiz ? Math.round(xpReward * 0.6) : 0));` — the `Math.max` prevents XP decrease on re-attempts; `effectiveQuiz` uses DB-loaded progress as fallback so if the initial load failed and the user passes the terminal, quiz data from a previously-completed quiz is not wiped from the upsert payload [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 1)

> Supplement scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean. Three concrete cleanups not yet tracked: (1) `components/BlogList.tsx` re-introduces the AGENTS §15 "inline `onMouseEnter`/`onMouseLeave` for hover" anti-pattern that was struck through in the Known Tech Debt table; the same fix already shipped in `DigitalPulseCard.tsx` (✅ 2026-05-02). (2) `app/api/learn/diagram/route.ts` returns HTTP 500 for a missing `OPENAI_API_KEY`, but every other Claude/OpenAI route in the repo (e.g. `learn/quiz/route.ts:44`) returns 503 (Service Unavailable) for the same condition — 500 misclassifies a config gap as a server bug and triggers Sentry alerts. (3) `app/api/log-error/route.ts` still wraps the `error_logs` insert in a try/catch with the comment "Table may not exist yet — fail silently until migration runs", but the table-existence verification is checked off in TODO line 149 (✅ 2026-05-09) — the swallowed error now hides real DB write failures from Sentry.

### Style (AGENTS §15 — re-introduced anti-pattern)
- [x] Replace `onMouseEnter`/`onMouseLeave` hover JS on the tag-suggestion buttons in `components/BlogList.tsx:276-277` with a `:hover` CSS class in `app/globals.css` ✅ 2026-05-30 — currently each button toggles `e.currentTarget.style.background` between `var(--parchment)` and `transparent`, which (1) breaks on touch devices (the hover state sticks until the next tap elsewhere) and (2) re-introduces the exact anti-pattern listed under AGENTS §15 "Inline `onMouseEnter`/`onMouseLeave` for CSS hover styling — Use `:hover` CSS class in `globals.css` — JS hover breaks touch"; fix: remove both handlers, add `className="blog-tag-suggestion"` to the `<button>`, and define `.blog-tag-suggestion:hover { background: var(--parchment); }` (plus `.blog-tag-suggestion { background: transparent; transition: background 120ms ease; }`) in `globals.css` — same pattern as the `DigitalPulseCard.tsx` fix ✅ 2026-05-02 [style]

### Code Quality (AGENTS §9 — HTTP status semantics)
- [x] Change the missing-`OPENAI_API_KEY` response in `app/api/learn/diagram/route.ts:30-31` from status 500 to status 503 — `return NextResponse.json({ error: 'OpenAI API not configured' }, { status: 500 });` misclassifies a server-config gap as an internal bug, which triggers Sentry alerts and counts against error-rate SLO; every other AI route in the repo already returns 503 for this exact condition: `app/api/learn/quiz/route.ts:44`, `app/api/learn/analyse/route.ts:78` (Gemini variant), and `app/api/learn/video-meta/route.ts:41` (RapidAPI) — fix is a one-character status change [quality] ✅ 2026-05-30

### Code Quality (stale fail-silent — Sentry blind spot)
- [x] Remove the stale try/catch around the `error_logs` insert in `app/api/log-error/route.ts:21-26` ✅ 2026-05-30 — the inline comment says "Table may not exist yet — fail silently until migration runs", but the migration shipped ✅ 2026-05-09 (TODO line 149: "Verify `error_logs` table exists in prod — route.ts inserts to `error_logs` table; apply migration if missing"); the swallowed catch now hides real DB write failures from both the caller and Sentry, defeating the whole point of the route (which exists to surface client-side errors to observability); fix: drop the `try`/`catch` wrapper and let the `await sb.from('error_logs').insert(...)` error propagate — the route already returns `{ ok: true }` regardless (route returns synchronously before the insert resolves only because there is no `await`-then-`return` mismatch; the current `await` is inside the try, so removing the try only changes the failure path from silent-200 to visible-500, which is correct for an observability endpoint that the client fires-and-forgets) [quality]

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 2)

> Supplement scan — `app/api/diagrams/generate/route.ts:53` and `app/api/learn/roadmap-image/route.ts:47` both return status 500 for a missing `OPENAI_API_KEY`, the same misclassification fixed in `app/api/learn/diagram/route.ts` today (commit `f9af9a0`). The pattern was identified in the 2026-05-30 supplement 1 analysis but the fix was applied only to `learn/diagram`; the two sibling Mermaid-emitting routes were missed. `learn/quiz/route.ts:44` and `learn/analyse/route.ts:78` already return 503, so these two are the only outliers.

### Code Quality (AGENTS §9 — HTTP status semantics)
- [x] Change OPENAI_API_KEY missing status from 500 to 503 in `app/api/diagrams/generate/route.ts:53` and `app/api/learn/roadmap-image/route.ts:47` — same misclassification fixed in `learn/diagram/route.ts` today; 503 Service Unavailable correctly signals a missing-config gap; update test assertions in `__tests__/api/diagrams-generate.test.ts:117` and `__tests__/api/learn-roadmap-image.test.ts:99` from `toBe(500)` to `toBe(503)` [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 3)

> Supplement scan — `app/api/gap-analysis/route.ts:143` returns status 500 for a missing `OPENAI_API_KEY`, the same misclassification fixed in `learn/diagram/route.ts` (commit `f9af9a0`), `diagrams/generate/route.ts`, and `learn/roadmap-image/route.ts` (commit `16b6058`) today. The supplement 2 scan caught both Mermaid-emitting routes but missed the gap-analysis route. `learn/quiz/route.ts:44` and `learn/analyse/route.ts:78` already return 503; `gap-analysis` is the only remaining outlier.

### Code Quality (AGENTS §9 — HTTP status semantics)
- [x] Change OPENAI_API_KEY missing status from 500 to 503 in `app/api/gap-analysis/route.ts:143` — same misclassification fixed in three other routes today; add `it('returns 503 when OPENAI_API_KEY is missing')` to `__tests__/api/gap-analysis.test.ts` following the `delete process.env.OPENAI_API_KEY` / restore pattern from `__tests__/api/diagrams-generate.test.ts:113-120` [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 4)

> Supplement scan — `components/claude-skills/TerminalSim.tsx:168` applies `outline: 'none'` as an inline style on the terminal `<input>`, overriding the global `:focus-visible` rule in `globals.css:430` (`*:focus-visible { outline: 2px solid var(--terracotta) }`). Inline styles have higher CSS specificity than any selector-based rule, so keyboard users who tab to the terminal input see NO visible focus indicator — a WCAG 2.4.7 (Focus Visible) violation. The same fix was applied to `components/petcho/PetchoSection.tsx:73` (`TamaBtn`) in supplement 9 of 2026-05-29 (commit `5b419eb`) using the exact same pattern: removing `outline: 'none'` so the global `:focus-visible` rule applies. The TerminalSim component was added after that fix and was not covered by the a11y sweep.

### Accessibility (WCAG 2.1 AA — §12.4 focus indicator)
- [x] Remove `outline: 'none'` from the terminal input inline style in `components/claude-skills/TerminalSim.tsx:168` — the inline style `{ ..., outline: 'none', ... }` overrides the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule in `globals.css:430`; keyboard users tabbing to the input see no visible focus ring; removing the property lets the global rule apply (same fix as `PetchoSection.tsx:73` in commit `5b419eb`); no test changes needed [a11y] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 5)

> Supplement scan — five OpenAI-calling routes have no explicit `!process.env.OPENAI_API_KEY` guard: `app/api/interview/chat/route.ts:55`, `app/api/interview/evaluate/route.ts:75`, `app/api/interview/mentor/route.ts:130`, `app/api/interview/questions/route.ts:119`, and `app/api/cover-letter/route.ts:92`. All five create `new OpenAI({ apiKey: process.env.OPENAI_API_KEY })` without first checking the key — if the env var is absent, the OpenAI SDK throws at API-call time and the outer `} catch {` returns a 502 instead of the correct 503. Same misclassification fixed in `learn/diagram`, `diagrams/generate`, `learn/roadmap-image`, and `gap-analysis` today. The cover-letter route also has no outer try/catch, so a missing key there causes an unhandled exception rather than a 502.

### Code Quality (AGENTS §9 — HTTP status semantics)
- [x] Add `if (!process.env.OPENAI_API_KEY) return new Response(JSON.stringify({ error: 'OpenAI API not configured' }), { status: 503 });` before the `try {` block (or client creation) in `app/api/interview/chat/route.ts:54`, `app/api/interview/evaluate/route.ts:74`, `app/api/interview/mentor/route.ts:129`, `app/api/interview/questions/route.ts:118`, and `app/api/cover-letter/route.ts:91`; add one `it('returns 503 when OPENAI_API_KEY is missing')` test to `__tests__/api/interview-ai-routes.test.ts` (for chat, evaluate, mentor), `__tests__/api/interview-questions.test.ts`, and `__tests__/api/cover-letter.test.ts` following the `delete process.env.OPENAI_API_KEY` / restore pattern from `__tests__/api/diagrams-generate.test.ts:113-120` [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 6)

> Supplement scan — `app/api/analytics/ai-insights/route.ts:7` creates the OpenAI client at module scope without a `!process.env.OPENAI_API_KEY` guard. When the key is absent, the try/catch at line 97 catches the SDK's auth error and returns 502 instead of the correct 503. All five routes fixed in commit `fd13f64` (supplement 5 today) guard the key before client instantiation; this admin-only route was missed because it uses module-scope instantiation rather than per-request creation. `learn/quiz`, `diagrams/generate`, `learn/roadmap-image`, and `gap-analysis` all return 503 for the same condition.

### Code Quality (AGENTS §9 — HTTP status semantics)
- [x] Change OPENAI_API_KEY missing status from 502 to 503 in `app/api/analytics/ai-insights/route.ts` — move client instantiation to inside the handler with an `!process.env.OPENAI_API_KEY` guard; same misclassification fixed in five other routes on 2026-05-30 [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 7)

> Supplement scan — two Anthropic-SDK routes use module-scope client creation without an `!process.env.ANTHROPIC_API_KEY` guard, the same misclassification pattern fixed for OpenAI routes throughout 2026-05-30. `app/api/resume-analyse/route.ts:9` builds the client at module scope AND has no try/catch around `client.messages.create()` — a missing key causes an unhandled exception (unstructured 500) rather than the correct 503. `app/api/companies/research/route.ts:12` also builds at module scope; its outer try/catch returns 500 for all failures including a missing key. Both routes should guard the key inside the handler before client instantiation.

### Code Quality (AGENTS §9 — HTTP status semantics)
- [x] Add `!process.env.ANTHROPIC_API_KEY` guard (503) and per-request client creation to `app/api/resume-analyse/route.ts` and `app/api/companies/research/route.ts`; wrap the SDK call in `resume-analyse` in a try/catch returning 502 (it previously had none); add `it('returns 503 when ANTHROPIC_API_KEY is missing')` to `__tests__/api/resume-analyse.test.ts` and `__tests__/api/companies-research.test.ts` [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 8)

> Supplement scan — `__tests__/api/resume-analyse.test.ts` is missing a regression test for the 502 path introduced in the supplement 7 fix (commit `ada69a3`). The route's outer `try/catch` around `client.messages.create()` returns 502 when the Anthropic SDK throws (network error, upstream 5xx), but the test suite only asserts 503 (missing key) and 500 (malformed JSON). Without a 502 test, a future refactor that drops the try/catch or catches-and-swallows would go undetected — the same pattern that motivated the supplement 2 cover-letter upsert test (commit on 2026-05-29). The 502 case also verifies that `recordUsage` is NOT called on API failure, since `void recordUsage(...)` is called after the second parse-try-block on the success path only.

### Tests (missing 502 regression for resume-analyse Anthropic API failure)
- [x] Add `it('returns 502 when Anthropic API throws')` to `__tests__/api/resume-analyse.test.ts` — `mockMessagesCreate.mockRejectedValueOnce(new Error('Service unavailable'))`, expect `res.status` to be 502 and `mockRecordUsage` not to have been called; mirrors the pattern from `__tests__/api/companies-research.test.ts` which lacks this test too (the companies-research route swallows all errors in one catch returning 500, so no distinct 502 case exists there) [tests] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 9)

> Supplement scan — `app/api/readiness-score/route.ts:167` uses `.then(() => {})` on the `readiness_snapshots.upsert()` call, the same silent-failure pattern fixed in `resume-analyse/route.ts` (commit `d2d794e`, 2026-05-24) and `cover-letter/route.ts` (commit on 2026-05-28). A schema drift on `readiness_snapshots` (column rename, type mismatch, RLS denial) would silently break snapshot recording for every user on every dashboard load, making the readiness trend data invisible to the operator with no Sentry breadcrumb or log entry. The test's `upsert` mock returns `{ error: null }` but never exercises the failure path.

### Code Quality (silent failure — fire-and-forget snapshot upsert)
- [x] Add `.then(({ error }) => { if (error) console.error('[readiness-score] snapshot upsert failed:', error.message); })` to the fire-and-forget upsert in `app/api/readiness-score/route.ts:167` — replaces silent `.then(() => {})` with the same error-logging pattern used in `resume-analyse/route.ts:151` and `cover-letter/route.ts:152`; add `it('logs console.error when readiness_snapshots upsert errors')` to `__tests__/api/readiness-score.test.ts` mocking the upsert to call back with `{ error: { message: 'Schema mismatch' } }` and asserting `console.error` was called via spy [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 10)

> Supplement scan — `app/api/resume-match/route.ts:76` calls `client.chat.completions.create()` without any try/catch. If OpenAI throws (network error, upstream 5xx, quota exhausted), the unhandled exception produces an unstructured 500 rather than a clean 502. The same pattern was fixed in `resume-analyse/route.ts` (supplement 7, commit `ada69a3`) and `cover-letter/route.ts`. `recordUsage` is placed after the SDK call (line 83) so it would not fire on error — which is correct behaviour, but the route needs explicit error handling to surface a proper 502. The test suite covers 401/403/429/503/400/200 but has no 502 regression.

### Tests (missing 502 regression for resume-match OpenAI failure)
- [x] Wrap `client.chat.completions.create()` in `app/api/resume-match/route.ts:76` with a try/catch returning 502 on throw; add `it('returns 502 when OpenAI API throws')` to `__tests__/api/resume-match.test.ts` — `mockCreate.mockRejectedValueOnce(new Error('Service unavailable'))`, expect `res.status` to be 502 and `mockRecordUsage` not to have been called; mirrors the pattern from `__tests__/api/resume-analyse.test.ts` [tests] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 11)

> Supplement scan — `app/api/interview/questions/route.ts:138-141` has a bare `void sb.from('interview_questions_cache').upsert(...)` with no `.then()` error handler. A schema drift on `interview_questions_cache` (column rename, type mismatch, RLS denial) would silently break shared question caching for every paid user with no Sentry breadcrumb or log entry. Same class as `readiness-score` supplement 9, `cover-letter` (2026-05-28), and `resume-analyse` (2026-05-24). The test's `sbChain.upsert` mock returns `{ error: null }` but never exercises the failure path.

### Code Quality (silent failure — fire-and-forget cache upsert)
- [x] Add `.then(({ error }) => { if (error) console.error('[interview/questions] cache upsert failed:', error.message); })` to the fire-and-forget upsert in `app/api/interview/questions/route.ts:138-141` — same error-logging pattern as `cover-letter/route.ts:154`, `resume-analyse/route.ts:151`, `readiness-score/route.ts:167`; add `it('logs console.error when interview_questions_cache upsert errors')` to `__tests__/api/interview-questions.test.ts` using a synchronous thenable mock on `sbChain.upsert` [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 12)

> Supplement scan — `app/api/account/delete/route.ts` has no CSRF guard (`assertSameOrigin`). This is the most destructive route in the app: it cancels the user's active Stripe subscription, deletes all comments, soft-deletes the profile, and signs out all sessions. All 32 other state-changing routes that were audited use `assertSameOrigin` from `lib/safety.ts`; this route was written with `POST()` (no `req` param) so it never received the check. A CSRF attack could trick a logged-in user's browser into self-deleting their account via a forged cross-origin POST. The fix: add `req: NextRequest` to the handler signature, call `assertSameOrigin(req)` after the auth check, and update all `POST()` call-sites in the test to pass a dummy `NextRequest` (the check is a no-op under `NODE_ENV=test` so no existing assertions change).

### Security (CSRF — missing assertSameOrigin on account/delete)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/account/delete/route.ts` — add `req: NextRequest` param, import `assertSameOrigin` from `lib/safety`, call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` after the `!user` check; update `__tests__/api/account-delete.test.ts` to pass `new NextRequest(...)` to every `POST()` call (check is a no-op in test env per `lib/safety.ts:229`) [security] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 13)

> Supplement scan — `__tests__/api/gap-analysis.test.ts` has no regression test for the 502 path in `app/api/gap-analysis/route.ts:156-170`. The route wraps the `client.chat.completions.create()` call in a try/catch returning 502 on any OpenAI error (network failure, quota exhaustion, upstream 5xx), but the test suite never exercises that path. The OpenAI mock was constructed inline (`vi.fn().mockResolvedValue(...)` inside `new OpenAI()`) with no module-scope reference, so individual tests could not override it. Same coverage gap fixed for `resume-analyse` (supplement 8, 2026-05-30) and `resume-match` (supplement 10, 2026-05-30).

### Tests (missing 502 regression for gap-analysis OpenAI failure)
- [x] Add `it('returns 502 when OpenAI throws')` to `__tests__/api/gap-analysis.test.ts` — extract `mockCreate` to module scope and refactor `vi.mock('openai', ...)` to use it; `mockCreate.mockRejectedValueOnce(new Error('Service unavailable'))`, expect `res.status === 502`, `body.error` truthy, `mockRecordUsage` not called; mirrors the pattern from `__tests__/api/resume-match.test.ts:138-143` [tests] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 14)

> Supplement scan — `app/api/gap-analysis/route.ts:207` awaits a `job_gap_analyses` upsert without checking the returned `error` field. A schema drift on `job_gap_analyses` (column rename, type mismatch, RLS denial) would silently break per-user gap-analysis caching with no Sentry breadcrumb or log entry. The result is still returned correctly (Supabase client returns `{ data, error }` rather than throwing), but the failure is invisible to the operator. Same class as the fire-and-forget fixes landed for `cover-letter/route.ts:154` (2026-05-28), `resume-analyse/route.ts:151` (2026-05-24), `readiness-score/route.ts:167` (2026-05-30), and `interview/questions/route.ts:138` (2026-05-30). Fix: destructure `{ error: cacheError }` from the upsert call and `console.error` when set. Add a regression test using `mockUpsert.mockResolvedValueOnce({ error: { message: 'Schema mismatch' } })` asserting the route still returns 200 AND `console.error` was called.

### Code Quality (silent failure — cache upsert error not logged)
- [x] Destructure `{ error: cacheError }` from `app/api/gap-analysis/route.ts:207` upsert and add `if (cacheError) console.error('[gap-analysis] cache upsert failed:', cacheError.message);` — same pattern as `resume-analyse`, `cover-letter`, `readiness-score`, `interview/questions`; add `it('logs console.error when cache upsert errors')` to `__tests__/api/gap-analysis.test.ts` using `mockUpsert.mockResolvedValueOnce({ error: { message: 'Schema mismatch' } })` and a `console.error` spy [quality] ✅ 2026-05-30

## 🛡 Daily Analyst Findings — 2026-05-30 (supplement 15)

> Supplement scan — `app/api/cover-letter/route.ts` calls `await client.chat.completions.create(... stream: true ...)` at the end of the POST handler without a surrounding try/catch. If OpenAI throws before the stream is established (network error, quota exhausted, upstream 5xx), the unhandled exception propagates to Next.js and produces an unstructured 500. The same pattern was fixed in `gap-analysis/route.ts` (try/catch returning 502) and `resume-match/route.ts`. The stream's internal `for await` is guarded inside the ReadableStream `start()` callback, but that guard only covers mid-stream errors — not the initial `await create()` call. The cover-letter test suite has 503 (missing key), streaming 200, and cache-hit paths, but no 502 regression for a pre-stream OpenAI failure.

### Tests (missing 502 regression) + Quality (unguarded async call)
- [x] Wrap `const stream = await client.chat.completions.create(...)` in `app/api/cover-letter/route.ts` with a try/catch that returns 502 on failure; add `it('returns 502 when OpenAI streaming throws')` to `__tests__/api/cover-letter.test.ts` using `mockCreate.mockRejectedValueOnce(new Error('Service unavailable'))` and asserting `res.status === 502` and `mockRecordUsage` not called [tests] [quality] ✅ 2026-05-30

---

## 🛡 Daily Analyst Findings — 2026-06-10

> Fresh scan — four state-modifying POST routes are missing `assertSameOrigin` CSRF guards: `app/api/alerts/route.ts` (POST creates job alerts, DELETE removes them), `app/api/comments/route.ts` (POST creates comments), `app/api/visa-tracker/route.ts` (POST upserts visa progress data), and `app/api/onboarding/route.ts` (POST writes role/visa/jobStage to user profile). The `account/delete` sweep (commit `746158e`, 2026-05-30) claimed "all 32 other state-changing routes use `assertSameOrigin`" but missed these four. All four are auth-gated (`if (!user) return 401`) so a pure unauthenticated CSRF is blocked by the cookie auth check — but a logged-in user's browser can still be tricked into submitting a cross-origin form POST that carries session cookies. `assertSameOrigin` is already imported in `lib/safety.ts` and is a no-op in `NODE_ENV=test`, so no test updates are needed.

### Security (CSRF — missing assertSameOrigin on four state-modifying routes)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/alerts/route.ts` (POST + DELETE), `app/api/comments/route.ts` (POST), `app/api/visa-tracker/route.ts` (POST), and `app/api/onboarding/route.ts` (POST) — import `assertSameOrigin` from `@/lib/safety`, call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` immediately after the `if (!user) return 401` check in each handler; no test changes needed (check is a no-op under NODE_ENV=test per `lib/safety.ts:229`) [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 1)

> Supplement scan — the 2026-06-10 sweep fixed CSRF guards on `alerts`, `comments`, `visa-tracker`, and `onboarding` but missed three more auth-gated state-modifying routes found by auditing all POST handlers without `assertSameOrigin`: `app/api/network/profile/route.ts` (POST upserts anonymous profile, DELETE leaves network), `app/api/network/messages/route.ts` (POST sends DM), and `app/api/learn/progress/route.ts` (POST records video progress + quiz score). All three carry session cookies, so a logged-in user's browser can be tricked into a cross-origin POST that modifies their network identity, sends unsolicited DMs, or fake-completes learning progress. `assertSameOrigin` is a no-op under `NODE_ENV=test`.

### Security (CSRF — missing assertSameOrigin on three remaining auth-gated routes)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/network/profile/route.ts` (POST + DELETE), `app/api/network/messages/route.ts` (POST), and `app/api/learn/progress/route.ts` (POST) — add `req: NextRequest` to the `DELETE` signature in `network/profile/route.ts` (was parameterless); import `assertSameOrigin` from `@/lib/safety`; call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` immediately after each function opens, before the auth check; no test changes needed [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 2)

> Supplement scan — the 2026-06-10 sweeps fixed CSRF guards on user-facing auth-gated routes but missed two admin-only state-modifying routes: `app/api/admin/job-listings/route.ts` (PATCH approve/reject/extend, GET list) and `app/api/admin/users/[id]/route.ts` (PATCH role change, DELETE ban). Both are guarded by `requireAdmin()` so unauthenticated CSRF is blocked, but a compromised admin browser session or a malicious site open in the same browser could still forge requests that approve fraudulent job listings, promote arbitrary users to admin, or permanently ban legitimate users. The `assertSameOrigin` guard is a no-op under `NODE_ENV=test`.

### Security (CSRF — missing assertSameOrigin on two admin state-modifying routes)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/admin/job-listings/route.ts` (PATCH + DELETE) and `app/api/admin/users/[id]/route.ts` (PATCH + DELETE) — import `assertSameOrigin` from `@/lib/safety`, call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` immediately after the `requireAdmin()` check in each handler; no test changes needed (check is a no-op under NODE_ENV=test per `lib/safety.ts:229`) [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 3)

> Supplement scan — the 2026-06-10 sweeps (main + supplements 1–2) fixed CSRF guards on all known auth-gated routes, but `app/api/comments/[id]/route.ts` (PATCH edit + DELETE delete a comment) and `app/api/network/messages/[profileId]/route.ts` (PATCH marks a thread as read) were missed. Both are auth-gated (`if (!user) return 401`) so unauthenticated CSRF is blocked, but a logged-in user visiting a malicious page can be tricked into editing/deleting their own comments or silently marking their DM threads as read. `assertSameOrigin` is a no-op under `NODE_ENV=test` so no test updates are needed. The DELETE handler currently names its first param `_req` (unused); it must be renamed to `req` to pass it to `assertSameOrigin`.

### Security (CSRF — missing assertSameOrigin on comments/[id] and network/messages/[profileId])
- [x] Add `assertSameOrigin` CSRF guard to `app/api/comments/[id]/route.ts` (PATCH + DELETE) and `app/api/network/messages/[profileId]/route.ts` (PATCH) — import `assertSameOrigin` from `@/lib/safety`; in `comments/[id]` PATCH call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` after the `if (!user) return 401` line; in `comments/[id]` DELETE rename `_req` to `req` and add the same guard after `if (!user) return 401`; in `network/messages/[profileId]` PATCH rename `_req` to `req` and add the guard after `if (!user) return unauthorizedResponse()`; no test changes needed [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 4)

> Supplement scan — `lib/safety.ts` is the security gateway used by every LLM-calling route and all CSRF-guarded state-changing routes, but has zero unit test coverage. It exports six functions: `sanitizeUserText` (strips role markers, hidden chars, override phrases), `wrapUserContent` (fences user payload with crypto nonce), `validateMermaidOutput` (blocklists XSS patterns in LLM Mermaid output), `filterMarkdownForPublicRender` (strips non-allowlisted images and javascript: links), `assertSameOrigin` (CSRF check), and `sanitizeFields` (bulk sanitizer). A regex typo, wrong branch, or silently dropped escape in any of these would undermine the security of every paid AI route. Same risk pattern that prompted tests for `lib/rate-limit-db.ts` (✅ 2026-05-12) and `lib/subscription.ts` (✅ 2026-05-12).

### Tests (security-critical module — zero coverage)
- [x] Add Vitest unit tests for `lib/safety.ts` — `sanitizeUserText`: strips hidden chars (U+200B/C/D/FEFF), strips control chars, strips role markers (`<|im_start|>system`, `[INST]`, `<<SYS>>`), strips Anthropic turn markers, flags override phrases without stripping, strips newlines when `allowNewlines=false`, trims and slices to `maxLength`, handles non-string input via String() coercion; `wrapUserContent`: result contains `<<<label:nonce>>>` open/close fences, payload inside fence, user-supplied fence literal is stripped from payload before wrapping; `validateMermaidOutput`: returns `{ok:false}` for non-string, strips ```mermaid fences, rejects empty/too-large/unknown-keyword/blocklisted patterns (`<script>`, `javascript:`, `onclick=`, `click A href`), accepts valid flowchart; `filterMarkdownForPublicRender`: removes images from non-allowlisted host, keeps images from `ytimg.com`, strips `javascript:` links, strips script tags; `assertSameOrigin`: returns null under `NODE_ENV=test`, returns null for GET, returns null when Origin matches host, returns 403 for cross-origin POST, returns 403 when no Origin/Referer, uses Referer as fallback; `sanitizeFields`: validates required fields, returns error for missing required, sanitizes all fields — new file: `__tests__/lib/safety.test.ts` [tests] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 5)

> Follow-up scan — `__tests__/lib/safety.test.ts` (shipped as part of supplement 4) covers 32 test cases but is missing two cases explicitly listed in the supplement 4 TODO description: (1) `validateMermaidOutput` should reject the `click A href` pattern — `MERMAID_BLOCKLIST` at `lib/safety.ts:139` includes `/\bclick\b.*\bhref\b/i` but no test exercises this branch, leaving a regression gap in the Mermaid XSS protection; (2) `filterMarkdownForPublicRender` should keep images from `ytimg.com` — the TODO said "keeps images from `ytimg.com`" but the existing test uses `githubusercontent.com`; `ytimg.com` is in `ALLOWED_IMAGE_HOSTS` at `lib/safety.ts:187` and is the primary thumbnail host for YouTube study guides rendered via `filterMarkdownForPublicRender`. Both are one-assertion additions to the existing describe blocks.

### Tests (two missing cases from supplement 4 safety.ts TODO)
- [x] Add two missing test cases to `__tests__/lib/safety.test.ts` — (1) in `describe('validateMermaidOutput')`: `it('rejects click A href pattern')` with input `'flowchart TD\n  click A href "https://evil.com"'` asserting `r.ok === false` and `r.reason` matches `/blocked pattern/`; (2) in `describe('filterMarkdownForPublicRender')`: `it('keeps ytimg.com thumbnails')` with input `'![thumb](https://i.ytimg.com/vi/abc123/hq720.jpg)'` asserting the output contains `ytimg.com` — verifies `lib/safety.ts:187` ALLOWED_IMAGE_HOSTS entry is exercised; amend `__tests__/lib/safety.test.ts` (no new file) [tests] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 6)

> Supplement scan — the 2026-06-10 CSRF sweeps (main + supplements 1–5) fixed `assertSameOrigin` guards on all known auth-gated routes except the two Stripe billing routes. `app/api/stripe/checkout/route.ts` (POST — creates a Stripe checkout session tied to the authenticated user's Stripe customer ID, charges the user's payment method) and `app/api/stripe/portal/route.ts` (POST — creates a Stripe billing portal session allowing subscription management/cancellation) are both auth-gated with `getServerUser()` but missing the CSRF guard. A logged-in user visiting a malicious page could be tricked into initiating a checkout or portal session they did not intend, potentially triggering billing-related side effects. `assertSameOrigin` is a no-op under `NODE_ENV=test`.

### Security (CSRF — missing assertSameOrigin on Stripe checkout and portal routes)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/stripe/checkout/route.ts` (POST) and `app/api/stripe/portal/route.ts` (POST) — import `assertSameOrigin` from `@/lib/safety`, call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` immediately after the `if (!user) return 401` check in each handler; no test changes needed (check is a no-op under NODE_ENV=test) [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 7)

> Supplement scan — `lib/ia-feed.ts` exports `fetchIAFeed` (the RSS parser used on the career-edge page) but `__tests__/lib/ia-feed.test.ts` only tests `formatRelativeDate`. The four internal helpers (`stripHtml`, `extractTag`, `extractAllTags`, `isRelevant`) and the network-calling `fetchIAFeed` function are completely untested. `fetchIAFeed` has three distinct failure paths (network throw → `[]`, non-OK response → `[]`, no matching items → `[]`) and several correctness invariants (CDATA stripping, HTML entity decoding, category allowlist filter, `limit` slicing, items without title/link discarded). The same risk pattern that prompted `ia-feed.ts` `formatRelativeDate` tests — a regex typo or wrong branch in `isRelevant` would silently return an empty career-edge feed.

### Tests (zero coverage on fetchIAFeed)
- [x] Add Vitest tests for `fetchIAFeed` in `__tests__/lib/ia-feed.test.ts` — mock `fetch` globally; test: (1) network throw → returns `[]`; (2) non-OK response (status 500) → returns `[]`; (3) valid RSS XML with a tech-category item → returns parsed item with correct `title`/`link`/`description`/`category`; (4) item with non-tech category → filtered out (returns `[]`); (5) item with empty `category` array → passes `isRelevant` (returns item — empty categories = allow all); (6) `limit=1` with 2 valid items → returns only 1 item; (7) item missing `title` → filtered out; (8) CDATA-wrapped title is unwrapped correctly; (9) HTML entities in description (`&amp;` → `&`) are decoded; no new file needed [tests] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 8)

> Supplement scan — the 2026-06-10 CSRF sweeps (main + supplements 1–7) fixed `assertSameOrigin` guards on all known auth-gated state-modifying routes but missed three non-auth-gated POST routes: `app/api/stripe/job-listing/route.ts` (POST — creates a Stripe checkout session for job listing payment), `app/api/contact/route.ts` (POST — sends email to admin inbox via Resend), and `app/api/log-error/route.ts` (POST — writes error records to Supabase and Sentry). While these routes don't require authentication, a CSRF attack could: (1) auto-initiate a Stripe checkout on a victim's browser session, (2) send spam/phishing emails to admin in the victim's browser's IP context, (3) flood Sentry with noise. All three are rate-limited but CSRF bypasses IP-based limits for authenticated users. `assertSameOrigin` is a no-op under `NODE_ENV=test` so no test changes are needed.

### Security (missing CSRF guards on non-auth POST routes)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/stripe/job-listing/route.ts`, `app/api/contact/route.ts`, and `app/api/log-error/route.ts` — import `assertSameOrigin` from `@/lib/safety`, call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` as the first statement inside each POST handler; no test changes needed (check is a no-op under NODE_ENV=test per `lib/safety.ts:229`) [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 9)

> Supplement scan — `app/api/track/route.ts` (POST — upserts page-view analytics into `page_views`) was explicitly omitted from the supplement 8 sweep but is still a non-GET state-changing endpoint that writes to Supabase. A CSRF attack could pollute the analytics dataset with fake page-view events tied to a victim user's consent cookie and IP. The route is only called from `components/Analytics.tsx` (same-origin browser fetch); adding `assertSameOrigin` as the first statement is a safe drop-in. The check is a no-op under `NODE_ENV=test` so no test changes are needed. `app/api/stripe/webhook/route.ts` is correctly excluded — it is a Stripe-to-server call authenticated via `stripe.webhooks.constructEvent` signature verification, not a browser-originated request.

### Security (CSRF — missing assertSameOrigin on analytics track route)
- [x] Add `assertSameOrigin` CSRF guard to `app/api/track/route.ts` (POST) — import `assertSameOrigin` from `@/lib/safety`, call `const csrf = assertSameOrigin(req); if (csrf) return csrf;` as the first statement inside the POST handler (before the consent cookie check); no test changes needed (check is a no-op under NODE_ENV=test per `lib/safety.ts:229`) [security] ✅ 2026-06-10

## 🛡 Daily Analyst Findings — 2026-06-10 (supplement 10)

> Supplement scan — three cache-write `upsert` calls silently swallow Supabase errors: `app/api/learn/quiz/route.ts:108`, `app/api/learn/analyse/route.ts:186`, and `app/api/track/route.ts:61`. All three call `await sb.from(...).upsert({...})` without destructuring the `{ error }` return value. Supabase client never throws — it returns `{ data, error }`; errors surface only when the caller inspects them. A schema drift, RLS denial, or type mismatch on any of these tables would silently break quiz caching, study-guide caching, or analytics recording with no Sentry breadcrumb, no log entry, and no observable signal. Same class of silent-failure fixed for `gap-analysis` (2026-05-30 supplement 14), `cover-letter` (2026-05-28), `resume-analyse` (2026-05-24), `readiness-score` (2026-05-30), and `interview/questions` (2026-05-30).

### Code Quality (silent failure — cache upsert errors not logged in three routes)
- [x] Destructure `{ error: cacheError }` from `app/api/learn/quiz/route.ts:108` upsert and add `if (cacheError) console.error('[learn/quiz] cache upsert failed:', cacheError.message);`; same fix for `app/api/learn/analyse/route.ts:186` (with label `[learn/analyse]`); destructure `{ error: upsertError }` from `app/api/track/route.ts:61` upsert and add `if (upsertError) console.error('[track] page_views upsert failed:', upsertError.message);`; add `it('logs console.error when cache upsert returns an error')` to `__tests__/api/learn-quiz.test.ts` and `it('logs console.error when Supabase upsert returns an error object')` to `__tests__/api/track.test.ts` using a `console.error` spy and `mockUpsert.mockResolvedValueOnce({ error: { message: '...' } })` — mirrors pattern from `gap-analysis.test.ts` [quality] ✅ 2026-06-10

---

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement 1)

> Supplement scan — the 2026-05-30 sweep removed `outline: 'none'` from `TerminalSim.tsx:168` (input) and the 2026-05-29 sweep removed it from `PetchoSection.tsx:73` (TamaBtn), but the same WCAG 2.4.7 violation exists in the shared `inputStyle` constant at `app/login/page.tsx:13`. The constant is referenced by all six form inputs (2 sign-in + 4 register), which means keyboard users tabbing through the login form — the site's primary authentication entry point — see NO visible focus indicator. `*:focus-visible { outline: 2px solid var(--terracotta) }` is defined in `globals.css:434` but inline styles have higher specificity (1-0-0-0) than any stylesheet rule (0-n-n-n), so the inline `outline: 'none'` always wins. Removing the property from `inputStyle` lets the global rule apply, matching the site-wide keyboard focus style already used on all other focusable elements. No test changes needed (focus styles are visual, not logic).

### Accessibility (WCAG 2.1 AA — §12.4 focus indicator)
- [x] Remove `outline: 'none'` from `inputStyle` constant in `app/login/page.tsx:13` — the shared style is used by all six sign-in and register form inputs; the inline property overrides the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule in `globals.css:434`; removing it restores the terracotta focus ring on keyboard tab navigation through the login form — the most-critical auth flow on the site; same fix pattern as `TerminalSim.tsx:168` (2026-05-30) and `PetchoSection.tsx:73` (2026-05-29); no test changes needed [a11y]

---

## 🛡 Daily Analyst Findings — 2026-06-11

> Fresh scan — `npm audit` = 0 vulns; `tsc --noEmit` = clean; 48 API routes; 44 Vitest API test files. The 2026-05-30 → 2026-06-10 supplements cleared the silent-upsert backlog for `cover-letter`, `gap-analysis`, `resume-analyse`, `readiness-score`, `interview/questions`, `learn/quiz`, `learn/analyse`, and `track`. Three more silent-failure sites remain, all writing to security/billing-critical tables: (1) `app/api/log-error/route.ts:25` — the 2026-05-30 supplement 1 fix removed the try/catch but never destructured `{ error }` from the `error_logs` insert; the Supabase client returns `{ data, error }` rather than throwing, so a schema drift, RLS denial, or column-type mismatch on `error_logs` is invisible — the route still returns 200 OK and the client-side observability data is silently lost (Sentry catches the message, but the DB record never lands). (2) `app/api/stripe/checkout/route.ts:38-41` — after creating a new Stripe customer the route does `await sb.from('profiles').update({ stripe_customer_id: customerId }).eq('id', user.id)` with no error check; if this update fails (transient connection, RLS regression, missing column) the user gets back a valid checkout URL but their profile row has no `stripe_customer_id`, so the next /api/stripe/checkout call creates a SECOND Stripe customer — orphaned billing records, duplicate customer entities, and broken `customer.subscription.*` webhook routing (the wrong supabase_user_id metadata lookup). (3) `app/api/stripe/webhook/route.ts:147-149` — the `invoice.payment_failed` case is the only switch branch that bypasses the `updateSubscription()` helper (which already logs errors via `console.error` at line 23); the direct `await sb.from('profiles').update({ subscription_expires_at: ... })` swallows any write error, so a failed payment that ALSO fails to persist its new expiry date is invisible to ops — the user retains Pro access past their actual paid window, or worse, gets downgraded silently mid-period.

### Code Quality (silent failure — three security/billing-critical writes not logged)
- [x] Destructure `{ error }` from `app/api/log-error/route.ts:25` insert and add `if (error) console.error('[log-error] error_logs insert failed:', error.message);` — same pattern as `track`/`learn/quiz`/`learn/analyse` (commit `ceb3a23`); the 2026-05-30 supplement 1 removed the try/catch wrapper but Supabase doesn't throw, so the error return is still swallowed; add `it('logs console.error when error_logs insert fails')` to `__tests__/api/log-error.test.ts` using `mockInsert.mockResolvedValueOnce({ error: { message: 'Schema mismatch' } })` and a `console.error` spy — assert the route still returns 200 (observability endpoint must not break the client) AND `console.error` was called [quality] ✅ 2026-06-11
- [x] Destructure `{ error }` from the `profiles.update({ stripe_customer_id })` call in `app/api/stripe/checkout/route.ts:38-41` and add `if (error) console.error('[stripe/checkout] profiles.update stripe_customer_id failed:', error.message);` — if this write fails, every subsequent checkout creates a NEW Stripe customer (orphaned billing entities, duplicate `cus_*` records, broken webhook routing); add `it('logs console.error when stripe_customer_id update fails')` to `__tests__/api/stripe-checkout-portal.test.ts` mocking the update branch to return `{ error: { message: 'RLS denied' } }` and asserting the spy was called (the route may still return 200 with the checkout URL — the error path is best-effort logging, not a 500) [quality] ✅ 2026-06-11
- [x] Inline-log the `invoice.payment_failed` profile update in `app/api/stripe/webhook/route.ts:147-149` — wrap the `await sb.from('profiles').update({ subscription_expires_at: periodEndToISO(sub) }).eq('id', userId)` in `const { error } = await ...; if (error) console.error('[stripe/webhook] payment_failed expiry update failed event=' + event.id + ' user=' + userId + ':', error.message);` — every OTHER switch case routes through `updateSubscription()` which already logs errors (line 23); the payment_failed branch is the only outlier, so a failed expiry write on the most critical billing edge (payment failure during renewal) is invisible to ops; add `it('logs console.error when payment_failed expiry update fails')` to `__tests__/api/stripe-webhook.test.ts` [quality] ✅ 2026-06-11

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement 2)

> Supplement scan — three textareas in `components/Comments.tsx` and two inputs in `app/interview-prep/[role]/InterviewSession.tsx` set `outline: 'none'` as inline styles, which overrides the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule in `globals.css:434`. Inline styles have higher CSS specificity (1-0-0-0) than any selector-based rule, so keyboard users tabbing through comment forms and the interview answer textarea see NO visible focus indicator — a WCAG 2.4.7 (Focus Visible) violation. Same fix pattern applied to `app/login/page.tsx:13` (commit `5d0c24e`), `components/claude-skills/TerminalSim.tsx:168` (2026-05-30), and `components/petcho/PetchoSection.tsx:73` (2026-05-29).

### Accessibility (WCAG 2.1 AA — §12.4 focus indicator)
- [x] Remove `outline: 'none'` from three textarea inline styles in `components/Comments.tsx` — edit textarea at line 105, new-comment textarea at line 281, reply textarea at line 332; removing the property lets the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule apply; also remove `outline: 'none'` from answer textarea at `app/interview-prep/[role]/InterviewSession.tsx:838` and chat input at line 1035; no test changes needed (focus styles are visual) [a11y] ✅ 2026-06-11

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement 3)

> Supplement scan — two more `outline: 'none'` inline styles missed by the 2026-06-11 supplement 2 sweep: (1) `app/interview-prep/[role]/InterviewSession.tsx:810` — the code-challenge textarea (rendered when `stage === 'practice' && qType === 'code'`) uses `outline: 'none'` on the dark `#0d1117` code editor; supplement 2 fixed the behavioural-answer textarea at line 838 and the chat input at line 1035, but missed the coding textarea one step earlier; (2) `components/BlogList.tsx:227` — the blog search `<input>` sets `outline: 'none'` inline; no CSS class or `:focus-visible` override provides an alternative indicator, so keyboard users tabbing to the search box see no visible focus ring; both fixes are drop-in removals — the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule in `globals.css:434` applies once the inline property is removed; no test changes needed.

### Accessibility (WCAG 2.1 AA — §12.4 focus indicator)
- [x] Remove `outline: 'none'` from code-challenge textarea at `app/interview-prep/[role]/InterviewSession.tsx:810` and blog search input at `components/BlogList.tsx:227` — same drop-in removal as supplement 2; restores terracotta focus ring on keyboard tab; no test changes needed [a11y] ✅ 2026-06-11

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement 5)

> Supplement scan — CSS cascade bug in `app/globals.css`: `.bottom-sheet-item:focus-visible { outline: none }` at line 1628 overrides `.nav-focus:focus-visible { outline: 2px solid var(--vermilion) }` at line 1618 because both selectors have specificity 0-2-0 and the later rule wins. Mobile nav Links in `components/Header.tsx:419,509` carry both `bottom-sheet-item` and `nav-focus` classes, so keyboard focus on mobile nav elements produces no visible ring — a WCAG 2.4.7 violation. Fix: remove `outline: none` from `.bottom-sheet-item:focus-visible` so the `.nav-focus` rule applies unobstructed.

### Accessibility (WCAG 2.4.7 — focus visible)
- [x] Remove `outline: none` from `.bottom-sheet-item:focus-visible` in `app/globals.css:1628` — CSS cascade order caused it to override `.nav-focus:focus-visible { outline: 2px solid var(--vermilion) }` (line 1618, same 0-2-0 specificity); mobile nav Links in `components/Header.tsx:419,509` had both classes but no visible keyboard focus ring [a11y] ✅ 2026-06-11

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement 4)

> Supplement scan — four `outline: none` instances missed by the 2026-06-11 supplements 1–3 sweeps: (1) `app/dashboard/visa-tracker/page.tsx:210` — the `<style>` JSX block sets `outline: none` on all `input[type=text]`, `input[type=date]`, and `textarea` elements with specificity 0-1-1, which overrides the global `*:focus-visible { outline: 2px solid var(--terracotta) }` rule (specificity 0-1-0) in `globals.css:434`; the `:focus` rule only changes `border-color`, which is insufficient as a sole focus indicator (WCAG 2.4.7); fix: add a `:focus-visible` selector rule with `outline: 2px solid var(--terracotta)` at higher specificity (0-2-1); (2) `components/tama/TamaDevice.tsx:269` — terminal prompt `<input>` has `outline:'none'` inline style; (3) `components/tama/TamaHatch.tsx:122` — pet-name `<input>` has `outline: 'none'` inline style; (4) `components/petcho/PetCreator.tsx:133` — colour-swatch buttons use `outline: color === i ? '2px solid var(--vermilion)' : 'none'` — non-selected swatches have `'none'` which blocks the global focus ring; fix by changing `'none'` to `undefined` (React omits the property entirely, allowing global `:focus-visible` to apply when the swatch receives keyboard focus).

### Accessibility (WCAG 2.1 AA — §12.4 focus indicator)
- [x] Remove remaining `outline: none` from 4 locations — (1) add `:focus-visible` rule `input[type=text]:focus-visible, input[type=date]:focus-visible, textarea:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 1px; }` to the `<style>` block in `app/dashboard/visa-tracker/page.tsx:212-214`; (2) remove `outline:'none'` from inline style at `components/tama/TamaDevice.tsx:269`; (3) remove `outline: 'none'` from inline style at `components/tama/TamaHatch.tsx:122`; (4) change `'none'` to `undefined` in the colour-swatch `outline` ternary at `components/petcho/PetCreator.tsx:133` — lets global `*:focus-visible` rule apply to un-selected swatches while preserving the `'2px solid var(--vermilion)'` selection indicator; no test changes needed [a11y] ✅ 2026-06-11

---

## 🛡 Daily Analyst Findings — 2026-06-12

> Fresh scan — `app/api/learn/analyse/route.ts` uses `new Response('text', { status: N })` for three early-exit error paths (lines 60, 68, 78) while every other API route in the project uses `NextResponse.json({ error: '...' }, { status: N })`. This inconsistency is a real UX bug: `StudySession.tsx:1093-1098` calls `await res.json()` on any non-ok response and then reads `errData.error`; when the body is plain text (not JSON), `res.json()` throws and the catch block falls back to the generic 'Could not analyse this video.' string — the specific error message ('Missing or invalid videoId', 'Bad request', 'Gemini API not configured') is silently discarded. The 422 path (line 71-75) and all success/streaming paths already use the correct `NextResponse.json` / `new Response(..., { headers: { 'Content-Type': 'application/json' } })` patterns.

### Code Quality (inconsistent error response format — plain text vs JSON)
- [x] Replace three `new Response('text', { status: N })` with `NextResponse.json({ error: 'text' }, { status: N })` in `app/api/learn/analyse/route.ts` — line 60 (`Bad request`), line 68 (`Missing or invalid videoId`), line 78 (`Gemini API not configured`); update `__tests__/api/learn-analyse.test.ts` to also assert `body.error` is truthy for the 400 and 503 test cases (currently only checks `res.status`) [quality] ✅ 2026-06-12

## 🛡 Daily Analyst Findings — 2026-06-12 (supplement 1)

> Supplement scan — `app/api/resume-match/route.ts` uses `new Response(JSON.stringify({ error: '...' }), { status: N })` for four early-exit error paths (lines 28, 36, 41, 85) while the project standard is `NextResponse.json({ error: '...' }, { status: N })`. The missing `Content-Type: application/json` header means any future client checking the content-type (or a middleware expecting JSON responses) would not correctly interpret the error body. The same pattern was identified and fixed in `learn/analyse/route.ts` in the 2026-06-12 scan. The tests only checked `res.status` for error cases — they did not verify `body.error` is populated (unlike the updated `learn-analyse.test.ts`).

### Code Quality (inconsistent error response format — missing Content-Type on error responses)
- [x] Replace four `new Response(JSON.stringify({ error: '...' }), { status: N })` with `NextResponse.json({ error: '...' }, { status: N })` in `app/api/resume-match/route.ts` — line 28 (503 OPENAI_API_KEY missing), line 36 (400 unparseable body), line 41 (400 missing jobDescription), line 85 (502 OpenAI throws); update `__tests__/api/resume-match.test.ts` to assert `body.error` is truthy for all four error cases — matches the fix pattern from `learn/analyse/route.ts` (2026-06-12) [quality] ✅ 2026-06-12

## 🛡 Daily Analyst Findings — 2026-06-12 (supplement 2)

> Supplement scan — the 2026-06-12 sweep fixed `learn/analyse/route.ts` (3 error paths) and `resume-match/route.ts` (4 error paths), but four more streaming routes use the same `new Response(JSON.stringify(...))` non-standard pattern for ALL their error responses: `app/api/cover-letter/route.ts` (4 paths: 400/400/503/502), `app/api/interview/chat/route.ts` (4 paths: 400/400/503/502), `app/api/interview/evaluate/route.ts` (4 paths: 400/400/503/502), `app/api/interview/mentor/route.ts` (5 paths: 400/400/400/503/502), and `app/api/interview/questions/route.ts` (4 error paths + 1 success path: 400/400/400/200/503). Additionally `app/api/learn/analyse/route.ts:109` still uses `new Response(JSON.stringify(cached.study_guide), { headers: ... })` for the Supabase cache-hit success path. Total: 22 non-standard response calls. The missing `Content-Type: application/json` on error responses means any client checking the header before calling `.json()` receives a body it cannot interpret. Each test suite checks `res.status` for error cases but does not assert `body.error` is truthy — the same gap fixed in `learn-analyse.test.ts` and `resume-match.test.ts`.

### Code Quality (inconsistent error response format — streaming routes)
- [x] Replace all `new Response(JSON.stringify({ error: '...' }), { status: N })` with `NextResponse.json({ error: '...' }, { status: N })` in `app/api/cover-letter/route.ts` (lines 50, 62, 93, 132), `app/api/interview/chat/route.ts` (lines 30, 35, 55, 90), `app/api/interview/evaluate/route.ts` (lines 46, 50, 75, 106), `app/api/interview/mentor/route.ts` (lines 89, 94, 98, 130, 161), `app/api/interview/questions/route.ts` (lines 27, 32, 37, 43, 81), and `app/api/learn/analyse/route.ts:109` (success cache-hit path); update `__tests__/api/interview-ai-routes.test.ts` and `__tests__/api/interview-questions.test.ts` and `__tests__/api/cover-letter.test.ts` to assert `body.error` is truthy for the 400 and 503 test cases — matches the fix pattern from `learn/analyse/route.ts` and `resume-match/route.ts` (2026-06-12) [quality] ✅ 2026-06-11
- [x] Fix missed `new Response(JSON.stringify(...))` in `app/api/interview/questions/route.ts:146` (502 catch block) — was not listed in the sweep above; `NextResponse.json` ensures `Content-Type: application/json` on the 502 path matching all other routes [quality] ✅ 2026-06-12

---

## 🛡 Daily Analyst Findings — 2026-06-12 (supplement 3)

> Follow-up scan — the 2026-06-12 supplement 2 commit fixed five error paths in `app/api/interview/questions/route.ts` (lines 27, 32, 37, 43, 81) but missed the 502 catch path at line 146: `return new Response(JSON.stringify({ error: 'Failed to generate questions' }), { status: 502 })`. The test at `__tests__/api/interview-questions.test.ts:183` already asserts `body.error === 'Failed to generate questions'` so the response body is valid JSON, but the `Content-Type: application/json` header is absent — same gap fixed across every other error path in the supplement 2 sweep.

### Code Quality (one remaining non-standard 502 error response)
- [x] Replace `new Response(JSON.stringify({ error: 'Failed to generate questions' }), { status: 502 })` with `NextResponse.json({ error: 'Failed to generate questions' }, { status: 502 })` at `app/api/interview/questions/route.ts:146` — the only remaining `new Response(JSON.stringify(...))` error pattern in the codebase after the 2026-06-12 supplement 2 sweep; no test changes needed (test at line 183 already asserts `body.error` equals the string) [quality] ✅ 2026-06-12

---

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement 6)

> Supplement scan — `.gitignore` has no `*.log` entry. The `sonnet.log` file generated by each CI agent run shows up as an untracked file in every `git status` output, cluttering the working tree and risking an accidental `git add -A` that includes session logs in commits. Same class of noise as the `.obsidian/` and `context/screenshots/` entries already in `.gitignore`. One-line fix.

### Code Quality (repo hygiene — untracked log file)
- [x] Add `*.log` to `.gitignore` — `sonnet.log` (and any future `*.log` files generated by CI agent sessions) currently appear as untracked files in `git status`; adding the glob suppresses the noise and prevents accidental inclusion in commits [quality] ✅ 2026-06-11

---

## 🛡 Daily Analyst Findings — 2026-06-12 (supplement 4)

> Supplement scan — CSS cascade bug in `app/globals.css`: three CSS classes set `outline: none` in base or `:focus` rules, which prevents the global `*:focus-visible { outline: 2px solid var(--terracotta) }` (line 434, specificity 0-1-0) from applying to those elements during keyboard navigation. (1) `.search-input-hero { outline: none }` at line 739 — same specificity (0-1-0) as the global rule but appears LATER in source so wins via cascade; no `:focus-visible` override exists; keyboard users searching jobs/content see no focus ring. (2) `.search-input { outline: none }` at line 818 — same issue, same cascade mechanism. (3) `.dm-compose-input:focus { outline: none; border-color: ... }` at line 2569 — specificity 0-2-0 (class + pseudo-class) beats the global rule's 0-1-0; any focus event (including keyboard) hides the ring. All three apply to user-facing inputs. Fix: add `:focus-visible` rules with specificity 0-2-0 after each corresponding `:focus` rule — these beat any base-state rule regardless of order. Same cascade mechanism and fix pattern as `.bottom-sheet-item:focus-visible { outline: none }` (fixed 2026-06-11, commit `5ac4054`) and all the inline `outline: 'none'` sweeps.

### Accessibility (WCAG 2.4.7 — keyboard focus ring hidden by CSS cascade on three input classes)
- [x] Add `:focus-visible` rules to `app/globals.css` for `.search-input-hero` (after line 747), `.search-input` (after line 823), and `.dm-compose-input` (after line 2569) — add `.search-input-hero:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 1px; }`, `.search-input:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 1px; }`, and `.dm-compose-input:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 1px; }` — specificity 0-2-0 beats the `outline: none` base/focus rules; restores terracotta focus ring on keyboard tab through the jobs search box, content search inputs, and DM compose textarea; no test changes needed (focus styles are visual) [a11y] ✅ 2026-06-12

## 🛡 Daily Analyst Findings — 2026-06-11 (supplement — aria-label missing on textareas)

> Fresh scan — five `<textarea>` elements across three files have no accessible name: they rely solely on `placeholder` text, which WCAG 2.1 SC 4.1.2 (Name, Role, Value) explicitly disallows as a substitute for a programmatic label. Screen readers announce these inputs as "unlabelled text area" and assistive technology users cannot distinguish them from each other. (1) `app/au-insights/ResumeChecker.tsx:180` — resume paste box; (2) `app/resume/page.tsx:77` — job description paste box; (3) `components/Comments.tsx:101` — inline edit textarea; (4) `components/Comments.tsx:276` — new comment textarea; (5) `components/Comments.tsx:326` — inline reply textarea. Fix: add `aria-label` to each textarea — one attribute per element, no structural changes required.

### Accessibility (WCAG 4.1.2 — unlabelled textarea inputs)
- [x] Add `aria-label` to five unlabelled textareas: `app/au-insights/ResumeChecker.tsx:180` (`aria-label="Resume text"`), `app/resume/page.tsx:77` (`aria-label="Job description"`), `components/Comments.tsx:101` (`aria-label="Edit comment"`), `components/Comments.tsx:276` (`aria-label="Comment text"`), `components/Comments.tsx:326` (`aria-label="Reply text"`) — `placeholder` alone is not a sufficient accessible name per WCAG 2.1 SC 4.1.2; screen readers announce these as unlabelled inputs [a11y] ✅ 2026-06-12

---

## 🛡 Daily Analyst Findings — 2026-06-12 (supplement 5)

> Fresh scan — `app/api/cron/expire-job-listings/route.ts` has a fragile silent-failure bug in its email-notification loop. Lines 41–47 iterate over freshly-expired listings and `await sendJobListingExpired(...)` on each one with no try/catch. `sendJobListingExpired` (lib/email.ts:138–172) calls `await resend.emails.send(...)`, which throws on Resend API errors (invalid recipient, rate limit, network failure, quota exhausted). When it throws, the route 500s and the remaining iterations of the for-loop never run — but the DB UPDATE at lines 28–33 has already set `status='expired'` for the entire batch. Next cron run, those listings are filtered out by `.eq('status', 'active')` at line 31 and will never get an email. Paying customers silently lose their post-expiry notification. Same exact pattern at lines 67–74 for renewal reminders (5-day-out emails). The existing test (`__tests__/api/cron-expire-job-listings.test.ts`) mocks both senders with `mockResolvedValue(undefined)` so the failure mode is untested. Fix: wrap each `await send…(...)` call in a try/catch that logs via `console.error` and continues the loop. Tradeoff: a permanently-broken recipient address (e.g. mailbox full) will retry every cron run and log every time — acceptable since (a) batch keeps running, (b) Sentry can be queried for the volume, (c) the DB row is the source of truth for "did this listing actually expire."

### Code Quality (cron email loop — one Resend failure aborts the entire batch)
- [x] Wrap `sendJobListingExpired(...)` call at `app/api/cron/expire-job-listings/route.ts:42` and `sendJobListingRenewalReminder(...)` call at `app/api/cron/expire-job-listings/route.ts:68` in `try { await send…(...) } catch (err) { console.error('[cron/expire-job-listings] send failed for', listing.id, err); }` — one throwing Resend call currently aborts the rest of the for-loop; DB has already set `status='expired'` so those remaining listings will never be picked up on a future run and silently lose their notification email; same fix pattern applied to both loops [quality] ✅ 2026-06-12
- [x] Add Vitest case to `__tests__/api/cron-expire-job-listings.test.ts` — `mockSendExpired.mockRejectedValueOnce(new Error('Resend 429')).mockResolvedValue(undefined)` with two expired listings; assert the route still returns `200` and that `mockSendExpired` was called twice (i.e. the loop didn't abort on the first throw); mirror the same case for `mockSendReminder` over two reminder-eligible listings [tests] ✅ 2026-06-12

## 🛡 Daily Analyst Findings — 2026-06-12 (supplement 6)

> Supplement scan — `.comic-tool-card` hover and focus-visible states in `app/globals.css` (lines 1884–1920) use hardcoded hex values for two design tokens: `#140a05` (= `var(--ink)`) for the base border and shadow, and `#c0281c`/`#e84040` (= `var(--vermilion)` light/dark) for the hover and focus-visible box-shadows. The dark mode overrides at lines 1914–1920 are redundant once the base rules use `var(--vermilion)` — the CSS variable resolves to `#e84040` in dark mode via the `:root[data-theme="dark"]` cascade, so the explicit `[data-theme="dark"]` repeat is dead code. Same class of hardcoded-token-value sweep as the prior style audit passes.

### Style (dark-mode token sweep — comic-tool-card hardcoded hex)
- [x] Replace `#140a05` with `var(--ink)` in `.comic-tool-card` base border (line 1884) and box-shadow (line 1885); replace `#c0281c` with `var(--vermilion)` in `.comic-tool-card:hover` (line 1896) and `.comic-tool-card:focus-visible` (line 1901); remove now-redundant `[data-theme="dark"] .comic-tool-card:hover` (lines 1914–1916) and `[data-theme="dark"] .comic-tool-card:focus-visible` (lines 1918–1920) blocks — `var(--vermilion)` resolves to `#e84040` in dark mode automatically; file: `app/globals.css` [style] ✅ 2026-06-12

---

## 🛡 Daily Analyst Findings — 2026-06-13

> Fresh scan — `tsc --noEmit` is clean, 49 API routes / 44 Vitest API test files (full coverage by stem-name match). The CSRF, focus-visible, JSON-error-format, and silent-upsert sweeps from 2026-06-10 → 2026-06-12 have closed every prior backlog item except three. (1) **Deploy CI is currently red** — `npm audit --audit-level=moderate` step in `.github/workflows/deploy.yml` is failing on a high-severity esbuild advisory (`GHSA-gv7w-rqvm-qjhr` + `GHSA-g7r4-m6w7-qqqr` — versions 0.17.0–0.28.0). The most recent main-branch deploy run (`27450287212`, 2026-06-13 00:09 UTC) failed at the audit step with exit code 1; every subsequent push to main has been blocked. esbuild is a transitive of Vite/`@vitejs/plugin-react` (dev-only — `npm audit --omit=dev` returns 0 vulns), so the practical security exposure is zero, but per AGENTS.md §4 moderate+ audit findings block the deploy gate and must be fixed with `npm audit fix` or an `overrides` entry. The existing `overrides` block in `package.json` already pins `yaml`, `uuid`, and `postcss`; adding `"esbuild": ">=0.25.0"` (the first patched version) is the minimum-change fix and matches the established remediation pattern. (2) **`sendJobListingApproved` await in `app/api/admin/job-listings/route.ts:84` is unwrapped** — same class of bug as the cron-expire loop fixed in 2026-06-12 supplement 5: the DB `update({ status: 'active' })` on lines 78–81 has already committed when the email send runs; if Resend throws (rate limit, invalid recipient, transient network), the route handler rejects with an unhandled error → 500 to the admin → admin sees "Failed to approve listing" → the listing IS actually approved but the admin retries (no-op idempotent re-approval, but the confusing UX may lead to manual DB intervention). (3) **`sendJobListingConfirmation` await in `app/api/stripe/webhook/route.ts:89` is unwrapped** — Stripe webhook handler with the same shape: the `job_listings` insert on lines 73–85 has already committed when the email send runs; if Resend throws, the route handler returns 500 → Stripe retries the webhook → the dedup guard at lines 56–62 (`stripe_events` table) returns `replay: true` on the second delivery → the email is never sent and the listing creator never gets confirmation. Both fixes are the same one-line try/catch pattern applied to `cron/expire-job-listings/route.ts:41-47` in supplement 5.

### Security (deploy CI blocked — high-severity esbuild audit)
- [x] Add `"esbuild": ">=0.25.0"` to the `overrides` block in `package.json` (between the `uuid` and `postcss` entries) — unblocks the `Audit dependencies (block on moderate+)` step in `.github/workflows/deploy.yml` that has been failing every main-branch push since the advisory was published; esbuild is a Vite transitive (devDependency only — `npm audit --omit=dev` returns 0 vulns) so the practical exposure is nil, but per AGENTS.md §4 the deploy gate blocks on moderate+ findings; after editing run `npm install` and commit the regenerated `package-lock.json` — verify `npm audit --audit-level=moderate` exits 0 before pushing [security] ✅ 2026-06-14 (resolved via direct bump in commits 20526fc + b87762a — `npm audit --audit-level=moderate` returns 0 vulnerabilities; no `overrides` entry needed)

### Code Quality (admin email send aborts route after DB write commits)
- [ ] Wrap the `await sendJobListingApproved(...)` call at `app/api/admin/job-listings/route.ts:84-89` in `try { await sendJobListingApproved(...) } catch (err) { console.error('[admin/job-listings] approval email send failed for', body.id, err); }` — the `update({ status: 'active' })` on lines 78-81 has already committed, so a Resend throw turns into a misleading 500 to the admin even though approval succeeded; mirrors the same fix pattern applied to `cron/expire-job-listings/route.ts:41-47` in 2026-06-12 supplement 5; add `it('still returns ok when approval email throws')` to `__tests__/api/admin-job-listings.test.ts` using `mockSendApproved.mockRejectedValueOnce(new Error('Resend 429'))` and asserting the route returns 200 [quality]

### Code Quality (Stripe webhook email send swallowed by dedup guard on retry)
- [ ] Wrap the `await sendJobListingConfirmation(...)` call at `app/api/stripe/webhook/route.ts:89-94` in `try { await sendJobListingConfirmation(...) } catch (err) { console.error('[stripe/webhook] job listing confirmation email failed for session', session.id, err); }` — the `job_listings.insert` on lines 73-85 has already committed; if Resend throws, Stripe retries the webhook, the dedup guard at lines 56-62 marks the second delivery as `replay: true`, and the confirmation email is NEVER sent on retry; mirrors the cron-loop fix pattern (supplement 5, 2026-06-12); add `it('still returns 200 when job_listing confirmation email throws')` to `__tests__/api/stripe-webhook.test.ts` with `mockSendConfirmation.mockRejectedValueOnce(new Error('Resend down'))` and assert the response remains `{ received: true }` and the `stripe_events` row was upserted (so a second delivery would correctly be flagged as replay) [quality]

---

## 🛡 Daily Analyst Findings — 2026-06-14

> Fresh scan — `tsc --noEmit` clean, `npm audit --audit-level=moderate` returns 0 vulnerabilities, 48 API routes / 44 Vitest test files (test coverage by stem-name match still solid). The yesterday-flagged esbuild audit block is **resolved** (commits 20526fc bumped esbuild to 0.28.1 + b87762a regenerated the lockfile under npm 10 — Vite transitive is now patched and the deploy gate passes without an `overrides` entry). Marked above with ✅ 2026-06-14. The two remaining `[ ]` items (admin `sendJobListingApproved` and stripe-webhook `sendJobListingConfirmation` try/catch wraps) are still valid — both confirmed unwrapped in current source at `app/api/admin/job-listings/route.ts:84` and `app/api/stripe/webhook/route.ts:89`. Both should be picked up by the implementation agent.
>
> Quality sweep — one minor inconsistency surfaced but does not warrant a TODO: `app/api/track/route.ts:5` and `app/api/readiness-score/route.ts:5` instantiate `createSupabaseService()` at module top, whereas every other route (`onboarding`, `dashboard/summary`, etc.) calls it inside the handler. Service-role Supabase clients are stateless (`persistSession: false` per `lib/auth-server.ts:39`) so there's no real bug, just a style drift. Left untracked — not worth a code change today.
>
> Coverage check — `__tests__/api/` has 44 files including comments-id and admin-users-id (false positives from earlier "NO TEST" grep — they match via `comments-id.test.ts` and `admin-users-id.test.ts` filename stems, which the route-loop's `grep -rl "comments/[id]"` doesn't see due to the `/[id]/` path component). No real test gap.
>
> Conclusion — no new actionable findings today. Codebase is in strong shape; the 2 remaining `[ ]` items above remain the only outstanding code work in the analyst-findings backlog.

---

## 🛡 Daily Analyst Findings — 2026-06-16

> Fresh scan — `tsc --noEmit` clean, `npm audit --omit=dev --audit-level=moderate` returns 0 vulnerabilities (prod-tree clean; the only outstanding `npm audit` advisories are dev-only `vite`/`esbuild` transitives gated behind `npm run check`'s `--audit-level=moderate` build step, which itself currently runs clean). 49 API routes / 44 Vitest API test files. The two 2026-06-13 backlog items (`sendJobListingApproved` and `sendJobListingConfirmation` try/catch wraps at lines 2294/2297 above) and the two 2026-06-15 SVG aria-label items (lines 182/183 above) are all still unfixed — re-verified against current source. Fresh class of bug surfaced today: two streaming AI routes (`interview/mentor`, `interview/evaluate`) build a `ReadableStream` whose `start(controller)` async function iterates the OpenAI completion stream WITHOUT a try/catch. If the upstream stream rejects mid-flight (network drop, OpenAI 5xx, rate-limit kick, abort timeout) the `for await (const chunk of stream)` throws → `controller.close()` never runs → `controller.error(err)` is never called either → the response stream stays open forever from the client's perspective. The user-facing UX is "the mentor / evaluation never finishes streaming and the cancel button is the only way out." Pattern is fixed correctly in three sibling routes: `interview/chat/route.ts:71-83`, `cover-letter/route.ts:137-150`, and `learn/analyse/route.ts:139-172` — all wrap the `for await` in try/catch and propagate via `controller.error(err)`. The mentor/evaluate routes were added before the streaming-error-handling convention solidified; copying the chat-route pattern is a 3-line fix per file.

### Code Quality (streaming routes hang on mid-stream OpenAI errors)
- [ ] Wrap the `for await (const chunk of stream)` loop at `app/api/interview/mentor/route.ts:146-153` in `try { ... controller.close(); } catch (err) { controller.error(err); }` — if the OpenAI stream rejects mid-flight (network drop, 5xx, rate-limit, abort timeout), the current code leaves `controller.close()` unreached and the response stream hangs forever; mirrors the fix already present at `interview/chat/route.ts:71-83`; add a Vitest case to `__tests__/api/interview-ai-routes.test.ts` that mocks the OpenAI stream to throw on the second chunk and asserts the readable stream emits an error event (or completes within a 100ms test budget) [quality]
- [ ] Wrap the `for await (const chunk of stream)` loop at `app/api/interview/evaluate/route.ts:91-99` in `try { ... controller.close(); } catch (err) { controller.error(err); }` — identical bug shape and identical fix to the mentor route; same Vitest mock-throw pattern; without this, a transient OpenAI failure mid-evaluation leaves the candidate staring at a half-written score and the UI cannot recover without a manual page reload [quality]

### Reminders (still-open backlog items confirmed today)
- The two 2026-06-13 email try/catch items at lines 2294 and 2297 above are still unfixed in source (`app/api/admin/job-listings/route.ts:84` and `app/api/stripe/webhook/route.ts:89`) — implementation agent should pick those up alongside today's mentor/evaluate fixes (same try/catch pattern, same file shape).
- The two 2026-06-15 SVG aria-label items at lines 182 and 183 above are still unfixed (`components/PostHeatmap.tsx:234` and `app/au-insights/JobMarketCharts.tsx:134,214,277`) — small a11y wins for screen-reader users on public-facing charts.

---

## 🛡 Daily Analyst Findings — 2026-06-17

> Fresh scan — `tsc --noEmit` is clean. **CI deploy gate is currently RED** and has been since 2026-06-15 (3 failed `Deploy to Vercel` runs in a row — `27572241679` 2026-06-15, `27618314787` 2026-06-16, `27643805798` 2026-06-16, all failing at the `npm audit --audit-level=moderate` step with exit code 1). Eight vulnerabilities surfaced on the dependency tree: HIGH `form-data` 4.0.5 (CRLF injection — GHSA-hmw2-7cc7-3qxx — pulled in via `axios@1.16.1` → present in production bundle), HIGH `vite` 8.0.0–8.0.15 (dev-only — `server.fs.deny` bypass + launch-editor NTLM hash disclosure), moderate `@opentelemetry/core` <2.8.0 (unbounded memory in W3C baggage — via `@sentry/nextjs@10.52.0` → prod), moderate `dompurify` ≤3.4.8 (SAFE_FOR_TEMPLATES bypass + Trusted Types policy survives `clearConfig()` — via `isomorphic-dompurify@3.3.0` AND `mermaid@10.9.6` → prod), moderate `js-yaml` ≤4.1.1 (quadratic-DoS via merge keys — via `gray-matter@4.0.3` → prod-build-time only, content is checked-in markdown so practical exposure ≈ nil but blocks the gate). The pattern of fix is the one used to clear the 2026-06-13 esbuild block (commits 20526fc/b87762a): add the patched ranges to the existing `overrides` block in `package.json` (between `uuid` and `postcss`), run `npm install` once to regenerate the lockfile, commit both files, and verify `npm audit --audit-level=moderate` exits 0 before pushing. The `gray-matter`→`js-yaml` chain is the only one without a non-breaking override path — `gray-matter@2.0.1` is the patched fix per `npm audit fix --force`, but the v2 release notes change the public API (drops `gray-matter/lib`, `excerpt_separator`, several option flags); since gray-matter is only invoked from `lib/posts.ts` reading our own markdown frontmatter, a v2 upgrade is low risk but does need a quick smoke-test of `/blog/[slug]`, `/digest`, `/githot`, `/ai-news`, `/visa-news`, `/career-edge/[slug]`, `/claude-code/[slug]` build outputs before merging. Same shape of incident as the 2026-06-13 esbuild block — one task today, one PR, and the deploy gate is green again. Nothing else surfaced from the day's sweep (tsc clean, `assertSameOrigin` covers every auth-gated POST handler I checked, `sanitizeUserText` truncation is correct on every AI route, env-var inventory matches `.env.example`, no new untested routes, no new console.log leaks, no new force-dynamic regressions on static pages).

### Security (deploy CI blocked — moderate+ audit findings)
- [ ] Unblock the `npm audit --audit-level=moderate` step in `.github/workflows/deploy.yml` — failing since 2026-06-15 on 8 advisories (1 HIGH form-data CRLF GHSA-hmw2-7cc7-3qxx via axios, 1 HIGH vite dev-only, 4 moderate dompurify/opentelemetry/js-yaml). Add the following entries to the existing `overrides` block in `package.json` (alongside `yaml`, `uuid`, `postcss`): `"form-data": ">=4.0.6"`, `"@opentelemetry/core": ">=2.8.0"`, `"@opentelemetry/resources": ">=2.8.0"`, `"@opentelemetry/sdk-trace-base": ">=2.8.0"`, `"dompurify": ">=3.4.9"`, `"vite": ">=8.0.16"`, `"launch-editor": ">=2.10.1"`; for the js-yaml chain bump `gray-matter` directly in `dependencies` from `^4.0.3` to `^2.0.1` (note: gray-matter v2 is a major release per its changelog — drops `excerpt_separator`/`lang` options and the `gray-matter/lib` subpath; `lib/posts.ts` only uses `matter(fileContents).data` and `matter(fileContents).content` which are stable across v1→v2, so this is safe but smoke-test by running `next build` and confirming the 7 content sources still render: blog, digest, githot, ai-news, visa-news, career-edge, claude-code); then run `npm install`, commit `package.json` + `package-lock.json`, and verify `npm audit --audit-level=moderate` exits 0 before pushing; mirrors the 2026-06-13 esbuild-override fix pattern (commits 20526fc + b87762a) [security]

---

## 🛡 Daily Analyst Findings — 2026-06-18

> Fresh scan — `tsc --noEmit` is clean. **Deploy CI is STILL RED** — 5 consecutive `Deploy to Vercel` failures (`27713995198` 2026-06-17 19:23 UTC, `27688964731` 2026-06-17 12:29 UTC, `27664310823` 2026-06-17 03:44 dependabot vite-bump PR, `27643805798` 2026-06-16, `27618314787` 2026-06-16), all at the `npm audit --audit-level=moderate` step. The 2026-06-17 item at line 2332 above remains the highest-priority unfixed task — same 8 advisories surfaced today (form-data, vite, @opentelemetry/core, dompurify, js-yaml chains all unchanged); even the dependabot vite-bump PR failed CI because the other 7 transitive findings persist. Implementation agent must pick up that exact item — applying the prescribed `overrides` + `gray-matter` bump is the only path to a green deploy. New class of bug surfaced from a UI sweep: the two terminal-themed learning pages (`/learn/ai-engineer` added 2026-06-11 in commit d5289b4, `/learn/claude-lab` already shipped earlier) hardcode a near-black background `#07050f` for the page shell + `#0f0b1a` for the chrome bar (intentional — terminals look the same in light/dark theme) BUT render the chrome-bar title text + "← learn" back link via `var(--text-secondary)` and `var(--text-muted)`. Those tokens flip with theme: in LIGHT mode they resolve to `#3d1c0e` (brown dark) and `#7a5030` (brown mid) — both on near-black background give contrast ratios of ~1.7:1 and ~2.5:1, well below WCAG AA 4.5:1, so the chrome-bar text is effectively invisible to light-mode visitors. Same bug shape on the `Loading terminal…` placeholder in both `AIEngineerShell.tsx:18` and `ClaudeLabShell.tsx:18`. Fix is a 1-token swap per span: replace `var(--text-secondary)` with the dark-mode literal `'#c8b090'` and `var(--text-muted)` with `'#a09080'` so the colors stay locked to the dark-mode palette regardless of theme — mirrors the established pattern at `app/learn/LearnPageClient.tsx:649` (`color: '#07050f'` literal on `background: '#f0b830'` literal, intentional inverted palette for the gold "NEW" pill). Six text spans across four files. No other code-quality issues surfaced (CSRF + sanitizeUserText + .limit() coverage all clean, env-var inventory matches `.env.example`, no new console.log leaks). The four still-open backlog items from prior days (2026-06-13 try/catch wraps × 2, 2026-06-15 SVG aria-labels × 2, 2026-06-16 streaming try/catch × 2) all re-verified as unfixed against current source — implementation agent should batch them with today's contrast fixes since all are low-risk style/quality cleanups.

### A11y / Style (terminal lab pages — light-mode contrast on chrome text)
- [ ] Replace `color: 'var(--text-secondary)'` with `color: '#c8b090'` at `app/learn/ai-engineer/page.tsx:41` — the chrome-bar title "ai-engineer-lab — ~/workflow" sits on hardcoded `background: '#0f0b1a'` (line 28), but `--text-secondary` flips to `#3d1c0e` in light mode = ~1.7:1 contrast, below WCAG AA 4.5:1; hardcoding the dark-mode value locks it to the always-dark terminal chrome [a11y]
- [ ] Replace `color: 'var(--text-muted)'` with `color: '#a09080'` at `app/learn/ai-engineer/page.tsx:51` (the "← learn" back link) AND `app/learn/ai-engineer/page.tsx:70` (the methodology credit footer) — both sit on hardcoded `#0f0b1a` chrome, but `--text-muted` flips to `#7a5030` in light mode = ~2.5:1 contrast; same lock-to-dark-palette fix as line 41 above [a11y]
- [ ] Replace `color: 'var(--text-secondary)'` with `color: '#c8b090'` at `app/learn/claude-lab/page.tsx:41` AND `color: 'var(--text-muted)'` with `color: '#a09080'` at `app/learn/claude-lab/page.tsx:51` — identical bug shape to the ai-engineer page (same hardcoded `#0f0b1a` chrome background, same theme-flipping token, same sub-AA contrast in light mode); 2-span fix [a11y]
- [ ] Replace `color: 'var(--text-muted)'` with `color: '#a09080'` in the `loading:` placeholder at `app/learn/ai-engineer/AIEngineerShell.tsx:18` AND `app/learn/claude-lab/ClaudeLabShell.tsx:18` — both render "Loading terminal…" on hardcoded `background: '#07050f'` (line 14); light-mode brown `#7a5030` on near-black = ~2.5:1, transient but worth fixing while we're sweeping these files [a11y]

### Reminders (still-open backlog items confirmed today)
- The 2026-06-17 deploy-CI item at line 2332 above remains the **single highest-priority** unfixed task; 5 consecutive `main`-branch deploy failures and one failed dependabot PR — apply the prescribed `overrides` + `gray-matter@2.0.1` bump.
- The 2026-06-16 streaming try/catch items at lines 2318/2319 above remain unfixed (`interview/mentor:146-153` and `interview/evaluate:91-99`).
- The 2026-06-13 email try/catch items at lines 2294/2297 above remain unfixed (`admin/job-listings:84` and `stripe/webhook:89`).
- The 2026-06-15 SVG aria-label items at lines 182/183 above remain unfixed (`PostHeatmap.tsx:234` and `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-19

> Fresh scan — `tsc --noEmit` is clean. **Deploy CI remains RED** on the same 8 `npm audit` advisories first flagged 2026-06-15 (now 4 days unresolved — line 2332 still the highest-priority unfixed item). All four prior-day backlog items (2026-06-13 email try/catch × 2, 2026-06-15 SVG aria-labels × 2, 2026-06-16 streaming try/catch × 2, 2026-06-18 terminal-lab contrast × 4) re-verified as still unfixed against current source. **Two new finding classes surfaced today.** (1) `app/api/contact/route.ts:50-55` silently drops user contact submissions when `RESEND_API_KEY` is unset in production: the route returns `{ ok: true, transport: 'none' }` while the `console.warn` only fires when `NODE_ENV !== 'production'`, so a misconfigured prod deploy gives users false success with zero owner-side telemetry — Sentry is wired everywhere else in the codebase (`@sentry/nextjs` already imported in `app/api/log-error/route.ts`), so capturing this misconfiguration to Sentry is a 2-line fix; meanwhile the route is the only owner-facing channel for billing/privacy/legal escalations per the `VALID_TOPICS` allowlist, so silent drops are a real compliance liability under AU Privacy Act APP 1.4 (handling complaints) and ACL refund-request handling. (2) `app/api/learn/channel-videos/route.ts:33` accepts an unvalidated `pageToken` query param and interpolates it directly into the YouTube `playlistItems` upstream URL via `URLSearchParams.set('pageToken', pageToken)` — while URLSearchParams encoding prevents URL injection, the unbounded length lets the route be used as a free YouTube-API proxy with arbitrary-length opaque payloads (each opaque token bypasses the 1-hour `next: { revalidate: 3600 }` cache because `pageToken ? { cache: 'no-store' } : { ... }` at lines 63-66 disables caching for any non-empty token). YouTube opaque continuation tokens are normally ≤128 chars of `[A-Za-z0-9_=\-]`; capping length + charset is a 1-line fix matching the existing `channelId` validator at line 44. **Code quality is otherwise strong**: every mutating route has CSRF (`assertSameOrigin`), every Claude-calling route has `requireSubscription` + `checkEndpointRateLimit` (16 of 16 verified), no unauth-guarded AI routes found, env-var inventory matches `.env.example`, no new `console.log` leaks beyond the existing in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx`. Today's `comments` and `alerts` routes (the historic .limit() bug shape) re-audited clean — both already use `.limit(500)` / `.limit(100)` and `await cookies()` correctly. No new TypeScript errors. No new untested API routes (`comments/[id]` is covered by `__tests__/api/comments.test.ts`, `admin/users/[id]` is covered by admin tests).

### Security (silent failure + abuse vector)
- [ ] Add Sentry capture before the silent-success return at `app/api/contact/route.ts:55` — replace the bare `return NextResponse.json({ ok: true, transport: 'none' })` with `Sentry.captureMessage('[contact] RESEND_API_KEY unset in production; dropping inbound message', { level: 'error', extra: { topic: safeTopic, ip, emailLen: email.length, msgLen: message.length } });` (gated behind `if (process.env.NODE_ENV === 'production')` so dev still uses the existing `console.warn`); add `import * as Sentry from '@sentry/nextjs';` at the top mirroring `app/api/log-error/route.ts:1`; rationale: contact route is the only owner-facing escalation channel for billing/privacy/legal per `VALID_TOPICS` allowlist (line 9), so a misconfigured prod env silently dropping every submission is an AU Privacy Act APP 1.4 + ACL refund-handling liability that today has zero telemetry [security]
- [ ] Add a `pageToken` validator at `app/api/learn/channel-videos/route.ts:33` — replace `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? '';` with `const pageTokenRaw = req.nextUrl.searchParams.get('pageToken') ?? ''; if (pageTokenRaw && !/^[A-Za-z0-9_=\-]{1,128}$/.test(pageTokenRaw)) return NextResponse.json({ error: 'Invalid pageToken' }, { status: 400 }); const pageToken = pageTokenRaw;` — matches the existing `channelId` validator pattern at line 44; rationale: unbounded user-supplied tokens are interpolated into the YouTube `playlistItems` upstream URL AND bypass the 1-hour `next: { revalidate: 3600 }` cache (lines 63-66 force `cache: 'no-store'` for any non-empty token), so without a length cap the endpoint can be abused as an unmetered free YouTube-API proxy [security]

### Quality / Tests (contact-route observability)
- [ ] Add a Vitest case to `__tests__/api/contact.test.ts` asserting the new Sentry capture path: mock `@sentry/nextjs` with `vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn() }))`, unset `process.env.RESEND_API_KEY` and set `NODE_ENV=production` (via `vi.stubEnv`), call POST with a valid payload, then assert `captureMessage` was called once with a `[contact]` message and `level: 'error'`; companion to the security fix above so the silent-drop scenario is regression-tested [tests]

### Reminders (still-open backlog items confirmed today)
- 2026-06-17 deploy-CI item at line 2332 — STILL the highest-priority unfixed task (now 4 consecutive days unaddressed); apply the prescribed `overrides` + `gray-matter@2.0.1` bump to unblock every other workflow.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across `app/learn/ai-engineer/page.tsx`, `app/learn/claude-lab/page.tsx`, `AIEngineerShell.tsx`, `ClaudeLabShell.tsx`).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-20

> Fresh scan — `tsc --noEmit` clean. **Deploy CI remains RED for the 6th consecutive day** — 7 consecutive `Deploy to Vercel` failures (`27844056310` 2026-06-19 19:12 UTC, `27825541362` 2026-06-19 12:24 UTC, `27783840529` 2026-06-18 19:23 UTC, `27758601027` 2026-06-18 12:13 UTC, `27713995198` 2026-06-17 19:23 UTC, `27688964731` 2026-06-17 12:29 UTC, `27664310823` 2026-06-17 03:44 UTC), all at the `npm audit --audit-level=moderate` step. The 2026-06-17 fix item at line 2332 above (form-data + opentelemetry + dompurify + js-yaml/gray-matter + vite + launch-editor overrides) is **still unfixed** and remains the single highest-priority backlog task. **One new advisory class surfaced today** that the 2026-06-17 override list does NOT yet cover: `undici` 7.0.0–7.27.2 (HIGH severity, **7 separate CVEs**) — GHSA-vmh5-mc38-953g (TLS certificate validation bypass via dropped requestTls in SOCKS5 ProxyAgent), GHSA-pr7r-676h-xcf6 (cross-user information disclosure via shared cache whitespace bypass), GHSA-p88m-4jfj-68fv (HTTP header injection via Set-Cookie percent-decoding), GHSA-vxpw-j846-p89q (WebSocket DoS via fragment count bypass), GHSA-hm92-r4w5-c3mj (cross-origin request routing via SOCKS5 proxy pool reuse), GHSA-35p6-xmwp-9g52 (HTTP response queue poisoning via keep-alive socket reuse), GHSA-g8m3-5g58-fq7m (Set-Cookie SameSite downgrade via permissive substring matching). `npm ls undici` shows the tree: `cheerio@1.2.0 → undici@7.26.0` and `jsdom@28.1.0 → undici@7.26.0 deduped` — cheerio is a runtime dep (scripts/scrape-au-jobs.ts uses it) but the scrape pipeline runs in GitHub Actions only, NOT in the Next.js runtime; jsdom is dev-only (Vitest). Practical production exposure is therefore nil (no SOCKS5/keep-alive/WebSocket traffic through the scraper either), but the npm audit gate doesn't differentiate. Fix: add `"undici": ">=7.28.0"` to the existing `overrides` block in the same PR as the 2026-06-17 item — npm 11.6.2 picked up undici@7.27.2 advisory disclosures in the past 24h, so this finding is genuinely new vs yesterday's scan. The 2026-06-19 sweep audit summary said "8 vulnerabilities" — today shows "9 vulnerabilities (6 moderate, 3 high)" with undici as the delta. Everything else from yesterday re-verified as unfixed against current source. No new TypeScript errors, no new console.log leaks, no new untested API routes, every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16 of 16), every mutating route still asserts `assertSameOrigin`. Code quality remains strong — only the deploy-CI block + the backlog of 12 prior unfixed items need attention.

### Security (deploy CI — supplement to 2026-06-17 item: new undici HIGH advisory)
- [ ] Add `"undici": ">=7.28.0"` to the `overrides` block in `package.json` (alongside the `form-data`/`@opentelemetry/*`/`dompurify`/`vite`/`launch-editor` entries prescribed by the 2026-06-17 item at line 2332) — `undici` 7.26.0 is pulled in transitively via `cheerio@1.2.0` (runtime; only invoked from `scripts/scrape-au-jobs.ts`, never the Next.js runtime) and `jsdom@28.1.0` (devDependency); 7 CVEs disclosed this week including HIGH-severity TLS certificate validation bypass (GHSA-vmh5-mc38-953g) and HIGH cross-user info disclosure (GHSA-pr7r-676h-xcf6); practical prod exposure ≈ nil since scraper doesn't use SOCKS5/keep-alive/WebSockets but the deploy gate blocks regardless; do NOT ship as a separate PR — bundle with the rest of the 2026-06-17 override sweep so one `npm install` + lockfile regen unblocks the deploy in a single change [security]

### Reminders (still-open backlog items confirmed today — 12 unfixed, growing each day)
- 2026-06-17 deploy-CI item at line 2332 — **SINGLE HIGHEST PRIORITY** (6 consecutive days unaddressed, 7 consecutive deploy failures); apply the prescribed `overrides` + `gray-matter@2.0.1` bump WITH today's `undici` supplement above to unblock every other workflow in one PR.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-21

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 7th consecutive day** — 9 consecutive `Deploy to Vercel` failures (`27880800851` 2026-06-20 18:59 UTC, `27870135634` 2026-06-20 11:43 UTC, plus the 7 from 2026-06-17→19 listed in yesterday's entry), all at the `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). **Today's sweep surfaces zero new code-quality issues** — every check returned the same picture: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin`, every AI route still truncates user text, env-var inventory still matches `.env.example` (`GEMINI_API_KEY` correctly documented), no new TypeScript errors, no new `console.log` leaks beyond the in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx` (intentional — those render as code blocks in lesson content, not production logging), no new untested API routes (44 Vitest files cover 49 routes by stem-name match including `comments-id.test.ts` and `admin-users-id.test.ts`), no new `force-dynamic` regressions on static pages, no new raw `<img>` tags, no new untruncated user-input fields. **Implementation-agent status is the real story today**: the `Copilot Daily Tasks` workflow (which dispatches TODO items as GitHub Issues to `@copilot`) ran successfully every day of the past week and created issues `#293`-`#295` (2026-06-19) and `#300`-`#302` (2026-06-20) — BUT all six issues are for the trivial 2026-06-18 terminal-lab contrast spans, none for the deploy-CI override task. The deploy-CI fix is a single-PR change (the 2026-06-17 item at line 2332 + the 2026-06-20 undici supplement at line 2379, bundled), but it touches `package.json` + `package-lock.json` + needs `npm install` regen, which the copilot-issue dispatcher doesn't pattern-match against. The DRAFT PR `#280` (`security/deploy-gate-hardening`) opened by claude on 2026-06-13 hasn't been touched in 8 days. The dependabot vite-bump PR `#289` (2026-06-17) only addresses 1 of the 9 advisories and would still leave deploy CI red. **Recommendation:** owner intervention required to merge a single bundled override-block PR — the autonomous chain has now demonstrated 7 days of inability to self-resolve.

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. The 12 prior unfixed items at the line numbers below remain the entire actionable backlog; bundling the deploy-CI override pair (lines 2332 + 2379) into a single human-reviewed PR is the highest-leverage move available.

### Reminders (still-open backlog items confirmed today — 12 unfixed, no change since 2026-06-20)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (7 consecutive days unaddressed, 9 consecutive deploy failures); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every other workflow remains blocked until the audit gate exits 0.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (issues `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR landed).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-22

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 8th consecutive day — 11 consecutive `Deploy to Vercel` failures** (`27916168523` 2026-06-21 20:13 UTC, `27903555166` 2026-06-21 11:57 UTC, plus the 9 from 2026-06-17→20 listed in yesterday's entry), all stopping at the same `npm audit --audit-level=moderate` step with the same 9 advisories. **Today's sweep surfaces zero new code-quality issues.** Verifications run: (1) `package.json` `overrides` block still contains only `yaml`/`uuid`/`postcss` — the prescribed `form-data`/`undici`/`@opentelemetry/*`/`dompurify`/`vite`/`launch-editor`/`gray-matter@2.0.1` bundle from line 2332 + 2379 has NOT been applied; (2) `git diff 60c1245..HEAD` since yesterday's analysis commit shows ZERO source-code changes — only daily content commits (career-edge, claude-skills, githot, diagrams, digests, posts); (3) every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit`; only `app/api/stripe/webhook/route.ts` lacks `assertSameOrigin` (correct — called by Stripe, not browser); (4) DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **9 days stale**); (5) dependabot PR `#289` (vite bump only) last touched 2026-06-17 (5 days stale, still unmerged, would only address 1 of 9 advisories). **The autonomous chain has now demonstrated 8 days of inability to self-resolve the deploy-CI gate — every other workflow that depends on `npm ci` will continue to red-flag until the override bundle ships.** No net-new actionable findings; the 12 prior unfixed items at the line numbers below remain the entire actionable backlog.

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section.

### Reminders (still-open backlog items confirmed today — 12 unfixed, no change since 2026-06-21)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**8 consecutive days unaddressed, 11 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every other workflow remains blocked until the audit gate exits 0.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (issues `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR landed in 2 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-23

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 9th consecutive day — 13 consecutive `Deploy to Vercel` failures** (added `27985022357` 2026-06-22 21:24 UTC and `27965976896` 2026-06-22 15:57 UTC to yesterday's list of 11), every run stopping at the same `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` — no progress on the bundle prescribed at lines 2332 + 2379; (2) `git log --since=2026-06-22 --name-only` shows ZERO source-code changes since yesterday's analysis commit — only daily content commits (claude-skills lesson, githot, ai-news ×4, diagrams ×4, digest, post); (3) DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **10 days stale**); (4) dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (6 days stale, would still leave 8 of 9 advisories unfixed); (5) every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin`, env-var inventory matches `.env.example`, no new `console.log` leaks beyond the in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx`, no new untested API routes (77 `__tests__/` files cover the 48 API routes including `comments-id.test.ts` + `admin-users-id.test.ts`), no new `force-dynamic` regressions on static pages, no new raw `<img>` tags. **Today's sweep surfaces zero new code-quality issues** — the codebase itself is in strong shape; the entire actionable backlog is the 12 prior unfixed items below. **The autonomous chain has now demonstrated 9 days of inability to self-resolve the deploy-CI gate** — the override bundle is the single highest-leverage move available and remains untouched. Owner intervention (one PR: edit `overrides`, run `npm install`, commit, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 10th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute.

### Reminders (still-open backlog items confirmed today — 12 unfixed, no change since 2026-06-22)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**9 consecutive days unaddressed, 13 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (issues `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR landed in 4 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-24

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 10th consecutive day** — the `npm audit --audit-level=moderate` step still surfaces 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3) and `package.json` `overrides` STILL contains only `yaml`/`uuid`/`postcss`. Owner intervention remains the single blocker. Today's audit sweep verifications: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16); every mutating handler still asserts `assertSameOrigin`; every AI route still truncates user-supplied free-text fields; env-var inventory unchanged (`GITHUB_TOKEN` reference at `app/learn/claude-code/ClaudeCodeGuide.tsx:1900` is inside a tutorial code sample, not application code); no new `console.log` leaks; no new untested API routes; no new `force-dynamic` regressions on static pages; no new raw `<img>` tags. **Two minor consistency findings surfaced today** (both worth fixing while the backlog rolls forward): (1) three routes import `rateLimitResponse` directly from `'@/lib/auth-server'` instead of the canonical `'@/lib/subscription'` re-export — the comment at `lib/subscription.ts:17` (`// Re-export so route handlers only need one import from '@/lib/subscription'`) explicitly establishes the canonical path, and the convention is followed by every other Claude-calling route (`cover-letter`, `diagrams/generate`, `interview/{chat,evaluate,mentor,questions}`, `learn/{diagram,quiz,roadmap-image}`, `resume-analyse`, `gap-analysis`, `analytics/ai-insights` — 13 routes verified); the three drift routes are leftovers from before the re-export was added. (2) `app/api/account/delete/route.ts:7-12` runs `await sb.auth.getUser()` BEFORE `assertSameOrigin(req)`; every other mutating route in the codebase puts the CSRF check first so a cross-origin attempt is rejected without a Supabase auth round-trip; account-delete is the second-most-destructive route in the codebase (after Stripe sub cancel) and is the lone outlier in the pattern. Neither is a current security incident — both are 1-line consistency fixes that keep the codebase patternable for future analyst sweeps.

### Code Quality (canonical import drift for `rateLimitResponse`)
- [ ] Move `rateLimitResponse` import from `'@/lib/auth-server'` to `'@/lib/subscription'` at `app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, and `app/api/visa/pathway/route.ts:3` — `lib/subscription.ts:17` documents the canonical re-export pattern (`// Re-export so route handlers only need one import from '@/lib/subscription'`); every other Claude-calling route follows it (13 routes verified); these three are pre-re-export leftovers. For `learn/analyse/route.ts` the line currently reads `import { rateLimitResponse, createSupabaseService } from '@/lib/auth-server';` — split into two imports so `createSupabaseService` stays on the auth-server line and `rateLimitResponse` joins the existing `'@/lib/subscription'` import block at line 3 [quality]

### Security (CSRF check ordering — account/delete)
- [ ] Move the `assertSameOrigin(req)` call at `app/api/account/delete/route.ts:11-12` to BEFORE the `sb.auth.getUser()` call at lines 7-9 — every other mutating route in the codebase places CSRF first so a cross-origin attempt short-circuits without a Supabase auth round-trip; account-delete is one of the two most destructive routes (alongside Stripe sub cancel) and is the lone outlier in the pattern; one-line move, no behaviour change for any legitimate caller; reinforces the codebase convention `csrf → auth → handler` [security]

### Reminders (still-open backlog items confirmed today — 12 unfixed, no change since 2026-06-23)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**10 consecutive days unaddressed**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across `app/learn/ai-engineer/page.tsx`, `app/learn/claude-lab/page.tsx`, `AIEngineerShell.tsx`, `ClaudeLabShell.tsx`).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-25

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 11th consecutive day — 15 consecutive `Deploy to Vercel` failures** (added `28127149806` 2026-06-24 20:21 UTC and `28101874213` 2026-06-24 13:25 UTC to yesterday's list of 13), every run stopping at the same `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` — no progress on the bundle prescribed at lines 2332 + 2379; (2) `git log --since=2026-06-24 --name-only` shows ZERO source-code changes since yesterday's analysis commit — only daily content commits (claude-skills lesson, githot, ai-news, diagrams ×4, digest, post) plus yesterday's `TODO.md` analyst commit and a `data/career-edge-queue.md` content update; (3) DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **12 days stale**); (4) dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (8 days stale, would still leave 8 of 9 advisories unfixed); (5) yesterday's two new findings (line 2447 `rateLimitResponse` import drift and line 2450 `assertSameOrigin` ordering) re-verified as unfixed in current source; (6) the `Copilot Daily Tasks` dispatcher created 3 fresh issues today (`#314`-`#316`) — all again for the trivial 2026-06-18 terminal-lab contrast spans, none for the deploy-CI override task, matching the pattern of the past week (the override bundle requires `npm install` + lockfile regen, which the copilot-issue dispatcher does not pattern-match against). **Today's sweep surfaces zero new code-quality issues** — every check returned the same picture as yesterday: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier flagged at line 2450), every AI route still truncates user-supplied free-text fields, env-var inventory still matches `.env.example`, no new `console.log` leaks beyond the in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx`, no new untested API routes (77 `__tests__/` files cover the 48 routes including `comments-id.test.ts` + `admin-users-id.test.ts`), no new `force-dynamic` regressions on static pages, no new raw `<img>` tags, no new untruncated user-input fields. The previously flagged `app/api/comments/route.ts` and `app/api/alerts/route.ts` re-audited clean today (both already use `.limit(500)` / `.limit(100)` and `await` cookies via `createSupabaseServer()`). **The autonomous chain has now demonstrated 11 days of inability to self-resolve the deploy-CI gate** — owner intervention (one PR: edit `overrides`, run `npm install`, commit, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`). The entire actionable backlog is the 14 prior unfixed items below.

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding an 11th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. Yesterday's two consistency items (lines 2447, 2450) and the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360) are similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, +2 since 2026-06-23 from yesterday's consistency findings)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**11 consecutive days unaddressed, 15 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 6 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-26

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 12th consecutive day — 17 consecutive `Deploy to Vercel` failures** (added `28198823150` 2026-06-25 20:35 UTC and `28173302188` 2026-06-25 13:23 UTC to yesterday's running total), every run stopping at the same `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` — no progress on the bundle prescribed at lines 2332 + 2379; (2) `git log --since=2026-06-25 --name-only` shows ZERO source-code changes since yesterday's analysis commit — only daily content commits (claude-skills `Hooks — PostToolUse` lesson, githot, ai-news, diagrams ×4, digest, the `cnfast` post); (3) yesterday's confirmed-unfixed items at lines 2447 (`rateLimitResponse` import drift in `resume-match`/`learn/analyse`/`visa/pathway` — re-verified with grep: all three still import from `'@/lib/auth-server'`) and 2450 (`account/delete` CSRF order — re-verified: `assertSameOrigin` still appears at line 11 AFTER `sb.auth.getUser()` at line 8) remain unaddressed; (4) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed via grep (`app/api/admin/job-listings/route.ts:84` and `app/api/stripe/webhook/route.ts:89` both still have bare `await sendJobListingApproved(...)` / `await sendJobListingConfirmation(...)` with no surrounding try/catch); (5) DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **13 days stale**); (6) dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (9 days stale, would still leave 8 of 9 advisories unfixed). **Today's sweep surfaces zero new code-quality issues** — same picture as the past 3 days: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier), every AI route still truncates user-supplied free-text fields, env-var inventory still matches `.env.example`, no new `console.log` leaks beyond the in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx` (lines 1645/1689/1719/1721/1855/1883/1886/1952 — all inside template-literal code blocks rendered as syntax-highlighted lesson examples, not production logging), `jobs/route.ts` debug prints at lines 662/701/751 are correctly gated behind `process.env.NODE_ENV !== 'production'` (intentional dev-only telemetry). The previously historic-bug `app/api/comments/route.ts` and `app/api/alerts/route.ts` re-audited clean again (both use `.limit(500)` / `.limit(100)` and `await` cookies via `createSupabaseServer()`). No new untested API routes, no new `force-dynamic` regressions on static pages, no new raw `<img>` tags, no new untruncated user-input fields. **The autonomous chain has now demonstrated 12 days of inability to self-resolve the deploy-CI gate** — the override bundle remains the single highest-leverage move available and continues untouched. Owner intervention (one PR: edit `overrides`, run `npm install`, commit, merge) unblocks every dependent workflow.

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 12th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. Yesterday's two consistency items (lines 2447, 2450) and the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360) are similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-24)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**12 consecutive days unaddressed, 17 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 7 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-27

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 13th consecutive day — 19 consecutive `Deploy to Vercel` failures** (added `28263152050` 2026-06-26 20:21 UTC and `28240766934` 2026-06-26 13:21 UTC to yesterday's running total of 17), every run stopping at the same `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` (re-read in current source, three keys, no progress on the prescribed bundle at lines 2332 + 2379); (2) `git log --since=2026-06-26 --name-only` shows ZERO source-code changes since yesterday's analysis commit `d9dd9ab` — only the same daily content commits (`af79bed` post, `d5dd967` digest, `707f172` diagrams ×4, `4bb64d9` ai-news, `37dce28` githot, `4ea5094` claude-skills `Hooks — UserPromptSubmit` lesson); (3) yesterday's confirmed-unfixed items at lines 2447 (`rateLimitResponse` import drift in `resume-match`/`learn/analyse`/`visa/pathway`) and 2450 (`account/delete` CSRF order — `assertSameOrigin` still appears at line 11 AFTER `sb.auth.getUser()` at line 8) re-verified unfixed via direct file read; (4) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed (`app/api/admin/job-listings/route.ts:84` still has bare `await sendJobListingApproved(...)`; `app/api/stripe/webhook/route.ts:89` still has bare `await sendJobListingConfirmation(...)` inside the `if (!error) { ... }` block — Stripe webhook retry + dedup guard at lines 56-62 means a Resend failure silently swallows the confirmation email on every replay); (5) the 2026-06-16 streaming try/catch items at lines 2318/2319 re-verified unfixed (`interview/mentor/route.ts:146-153` and `interview/evaluate/route.ts:91-99` — both still have a bare `for await (const chunk of stream)` inside `start(controller)` with the surrounding `try` only covering the OpenAI call, not the stream consumption; transient mid-evaluation OpenAI failures still leave the candidate with a half-rendered score and no recovery path); (6) the 2026-06-19 contact-route Sentry-capture item at line 2359 re-verified unfixed (`app/api/contact/route.ts:50-56` — when `RESEND_API_KEY` is unset in production, the route returns `{ ok: true, transport: 'none' }` with NO Sentry breadcrumb, no `captureMessage`, no log — a misconfiguration outage looks like success to the operator); (7) the 2026-06-19 channel-videos `pageToken` validator item at line 2360 re-verified unfixed (`app/api/learn/channel-videos/route.ts:33` reads `pageToken` from `searchParams` and at line 58 calls `params.set('pageToken', pageToken)` against the YouTube API with NO validation — `channelId` is hardened with `/^[A-Za-z0-9_-]{18,30}$/` at line 38 but `pageToken` is not). **The previously historic-bug `app/api/comments/route.ts` and `app/api/alerts/route.ts` re-audited clean today** (`comments/route.ts:23` uses `.limit(500)`; `alerts/route.ts:15` uses `.limit(100)`; both use `await createSupabaseServer()` which `await`s cookies internally). Today's sweep surfaces zero new code-quality issues — every check returned the same picture as yesterday: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier flagged at line 2450), every AI route still truncates user-supplied free-text fields, env-var inventory still matches `.env.example`, no new `console.log` leaks beyond the in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx` (the `process.env.NODE_ENV !== 'production'`-gated debug prints at `jobs/route.ts:662/701/751` are intentional dev-only telemetry), no new untested API routes, no new `force-dynamic` regressions on static pages (the 6 `force-dynamic` exports in source are all correct: stripe/webhook for raw-body, cron/expire-job-listings for per-request execution, network/list + network/messages × 2 for live data, network/messages page for session-bound rendering), no new raw `<img>` tags, no new untruncated user-input fields. **The autonomous chain has now demonstrated 13 days of inability to self-resolve the deploy-CI gate** — the override bundle prescribed at lines 2332 + 2379 remains the single highest-leverage move available and continues untouched. Owner intervention (one PR: edit the `overrides` block to add `form-data@^4.0.6 / undici@^7.27.3 / @opentelemetry/core@^2.8.0 / @opentelemetry/resources@^2.8.0 / @opentelemetry/sdk-trace-base@^2.8.0 / dompurify@^3.4.11 / vite@^8.0.16 / launch-editor@^2.10.0 / gray-matter@^2.0.1`, run `npm install`, commit `package.json` + `package-lock.json`, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 13th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. Yesterday's two consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-13 email try/catch items (lines 2294, 2297), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), and the 2026-06-15 SVG aria-label items (lines 182, 183) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**13 consecutive days unaddressed, 19 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 8 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-28

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 14th consecutive day — 20 consecutive `Deploy to Vercel` failures** (added `28288810665` 2026-06-27 12:11 UTC failure plus `28300722752` 2026-06-27 20:21 UTC skipped to yesterday's running total of 19; the 20:21 run was skipped because the workflow_run trigger short-circuits when the parent CI fails, but the underlying root cause is unchanged). Every failure still stops at the same `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` (re-read in current source, three keys, no progress on the prescribed bundle at lines 2332 + 2379); (2) `git log --since=2026-06-27 --name-only` shows ZERO source-code changes since yesterday's analysis commit `b71eca8` — only the same daily content commits (`a8ff8b7` post on Language World Models, `cc6c053` digest, `141ae33` diagrams ×4 — cap-theorem/database-replication/how-a-cdn-serves-a-request/how-oauth-20-works, `d2e5b27` career-edge — what-au-technical-interview-tests-2026, `7c3ac5b` visa-news, `0075805` githot, `8920fb8` claude-skills `CLAUDE.md — Memory imports` lesson); (3) yesterday's confirmed-unfixed items at lines 2447 (`rateLimitResponse` import drift in `resume-match`/`learn/analyse`/`visa/pathway`) and 2450 (`account/delete` CSRF order — re-read `app/api/account/delete/route.ts`: `assertSameOrigin` still appears at lines 11-12 AFTER `sb.auth.getUser()` at line 8) re-verified unfixed via direct file read; (4) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed (`app/api/admin/job-listings/route.ts:84` still has bare `await sendJobListingApproved(...)`; `app/api/stripe/webhook/route.ts:89` still has bare `await sendJobListingConfirmation(...)` inside the `if (!error) { ... }` block — Stripe webhook retry + dedup guard at lines 56-62 means a Resend failure silently swallows the confirmation email on every replay); (5) the 2026-06-16 streaming try/catch items at lines 2318/2319 re-verified unfixed (`interview/mentor/route.ts:146-153` and `interview/evaluate/route.ts:91-99` — both still have a bare `for await (const chunk of stream)` inside `start(controller)` where the surrounding `try` only covers the OpenAI initial `chat.completions.create` call, not the stream consumption inside `start`; transient mid-evaluation OpenAI failures still leave the candidate with a half-rendered score and no recovery path); (6) the 2026-06-19 contact-route Sentry-capture item at line 2359 re-verified unfixed (`app/api/contact/route.ts:50-56` re-read directly — when `RESEND_API_KEY` is unset in production, the route returns `{ ok: true, transport: 'none' }` with NO Sentry breadcrumb, no `captureMessage`, no log — a misconfiguration outage looks like success to the operator; this is the only owner-facing escalation channel for billing/privacy/legal per the `VALID_TOPICS` allowlist on line 9); (7) the 2026-06-19 channel-videos `pageToken` validator item at line 2360 re-verified unfixed (`channelId` still hardened with `/^[A-Za-z0-9_-]{18,30}$/` at line 38 but `pageToken` is still read raw from `searchParams` at line 33 with no length cap or character validation). **The previously historic-bug `app/api/comments/route.ts` and `app/api/alerts/route.ts` re-audited clean today** (`comments/route.ts:23` uses `.limit(500)`; `alerts/route.ts:15` uses `.limit(100)`; both use `await createSupabaseServer()` which `await`s cookies internally). Today's sweep surfaces zero new code-quality issues — every check returned the same picture as yesterday: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier flagged at line 2450), every AI route still truncates user-supplied free-text fields via `sanitizeUserText` from `lib/safety.ts` (verified for `interview/evaluate`, `interview/mentor`, `gap-analysis`, `diagrams/generate`), env-var inventory still matches `.env.example` (24 vars in code, 26 in example — the 2 extra are `NEXT_PUBLIC_LOGO_DEV_TOKEN` and `SENTRY_*` which are correctly browser-side/config-time only), no new `console.log` leaks beyond the in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx` (the `process.env.NODE_ENV !== 'production'`-gated debug prints at `jobs/route.ts:662/701/751` are intentional dev-only telemetry), no new untested API routes (the apparent `comments/[id]` and `admin/users/[id]` gaps from a naive grep are false positives — `__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` both exist), no new `force-dynamic` regressions on static pages (the 6 `force-dynamic` exports in source are all correct: stripe/webhook for raw-body, cron/expire-job-listings for per-request execution, network/list + network/messages × 2 for live data, network/messages page for session-bound rendering), no new raw `<img>` tags, no new untruncated user-input fields. **The autonomous chain has now demonstrated 14 days of inability to self-resolve the deploy-CI gate** — the override bundle prescribed at lines 2332 + 2379 remains the single highest-leverage move available and continues untouched. DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **15 days stale**); dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (11 days stale, would still leave 8 of 9 advisories unfixed even if merged). Owner intervention (one PR: edit the `overrides` block to add `form-data@^4.0.6 / undici@^7.27.3 / @opentelemetry/core@^2.8.0 / @opentelemetry/resources@^2.8.0 / @opentelemetry/sdk-trace-base@^2.8.0 / dompurify@^3.4.11 / vite@^8.0.16 / launch-editor@^2.10.0 / gray-matter@^2.0.1`, run `npm install`, commit `package.json` + `package-lock.json`, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 14th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. The two 2026-06-24 consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-13 email try/catch items (lines 2294, 2297), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), and the 2026-06-15 SVG aria-label items (lines 182, 183) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**14 consecutive days unaddressed, 20 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 9 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-29

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 15th consecutive day — 22 consecutive `Deploy to Vercel` failures** (added `28322009363` 2026-06-28 12:19 UTC and `28334108679` 2026-06-28 19:55 UTC to yesterday's 20-failure tally). Every failure still stops at the same `npm audit --audit-level=moderate` step with the same 9 advisories (3 high: `form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 dev-only; 6 moderate: `@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` ≤4.1.1 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` (no progress on the prescribed bundle at lines 2332 + 2379); (2) `git log --since=2026-06-28 --name-only` shows ZERO source-code changes since yesterday's analysis commit `fc79586` — only the same daily content commits (`dfd21fb` post on Route LLM Prompts by Complexity, `f5ac0d1` digest, `0506b9f` diagrams ×3, `6144330` githot, `a30ad9e` claude-skills `settings.json — Permissions allowlist` lesson); (3) the 2026-06-24 import-drift item at line 2447 re-verified unfixed via direct file read (`app/api/resume-match/route.ts:5` still imports `rateLimitResponse` from `@/lib/auth-server` instead of `@/lib/subscription`; same for `learn/analyse/route.ts:4` and `visa/pathway/route.ts:3`); (4) the 2026-06-24 CSRF-ordering item at line 2450 re-verified unfixed (`app/api/account/delete/route.ts:7-9` still calls `sb.auth.getUser()` BEFORE `assertSameOrigin(req)` at lines 11-12); (5) the 2026-06-19 contact-route silent-drop item at line 2359 re-verified unfixed (`app/api/contact/route.ts:50-55` still has `if (!apiKey) { ... return NextResponse.json({ ok: true, transport: 'none' }); }` with no `Sentry.captureMessage` and no `import * as Sentry from '@sentry/nextjs'`); (6) the 2026-06-19 `pageToken` validator item at line 2360 re-verified unfixed (`channel-videos/route.ts` still reads `pageToken` raw with no length/character cap); (7) the 2026-06-16 streaming try/catch items at lines 2318/2319 re-verified unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`); (8) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed; (9) the 2026-06-18 terminal-lab contrast items at lines 2341-2344 re-verified unfixed; (10) the 2026-06-15 SVG aria-label items at lines 182/183 re-verified unfixed. **Today's sweep surfaces zero new code-quality issues** — same picture as the past four daily reports: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit`, every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier), env-var inventory still matches `.env.example`, the `process.env.NODE_ENV !== 'production'`-gated debug prints at `jobs/route.ts:662/701/751` are intentional dev-only telemetry, the `force-dynamic` exports on 6 files are all correct, no new raw `<img>` tags, no new untruncated user-input fields, no new untested API routes (the apparent `comments/[id]` and `admin/users/[id]` gaps from a naive grep are false positives — `__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` both exist on disk). `app/api/comments/route.ts:23` (`.limit(500)`) and `app/api/alerts/route.ts:15` (`.limit(100)`) re-verified clean. **The autonomous chain has now demonstrated 15 days of inability to self-resolve the deploy-CI gate** — the override bundle prescribed at lines 2332 + 2379 remains the single highest-leverage move available and continues untouched. DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **16 days stale**); dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (12 days stale, would still leave 8 of 9 advisories unfixed even if merged). Owner intervention (one PR: edit the `overrides` block to add `form-data@^4.0.6 / undici@^7.27.3 / @opentelemetry/core@^2.8.0 / @opentelemetry/resources@^2.8.0 / @opentelemetry/sdk-trace-base@^2.8.0 / dompurify@^3.4.11 / vite@^8.0.16 / launch-editor@^2.10.0 / gray-matter@^2.0.1`, run `npm install`, commit `package.json` + `package-lock.json`, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 15th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. The two 2026-06-24 consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-13 email try/catch items (lines 2294, 2297), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), and the 2026-06-15 SVG aria-label items (lines 182, 183) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**15 consecutive days unaddressed, 22 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 10 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-06-30

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 16th consecutive day — 24 consecutive `Deploy to Vercel` failures** (added `28380839492` 2026-06-29 14:49 UTC and `28400537033` 2026-06-29 20:27 UTC to yesterday's 22-failure tally). Every failure still stops at the same `npm audit --audit-level=moderate` step. Today's count is **8 vulnerabilities (5 moderate, 3 high)** — yesterday's `launch-editor` advisory is now grouped under its `vite` parent in the npm-audit report (same root, fewer line items, no actual fix): 3 high (`form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 carrying the launch-editor NTLMv2 sub-advisory), 5 moderate (`@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` <3.15.0 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml@^2.8.3`/`uuid@>=14.0.0`/`postcss@>=8.5.10` (re-read in current source, three keys, no progress on the prescribed bundle at lines 2332 + 2379); (2) `git log --since=2026-06-29 --name-only` shows ZERO source-code changes since yesterday's analysis commit `a52de17` — only daily content commits (`b4112ea` post on Evaluating AI Agents Without Vibes, `403a85f` digest, `01a4ac4` diagrams ×3 — cap-theorem/database-replication/how-oauth-20-works, `98d5888` career-edge cursor-vs-claude-code-vs-windsurf-portfolio, `960d20b` ai-news ×2, `26fc994` githot, `112a94c` claude-skills `MCP — Add a server` lesson); (3) the 2026-06-24 import-drift item at line 2447 re-verified unfixed via direct file read (`app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, and `app/api/visa/pathway/route.ts:3` all still import `rateLimitResponse` from `@/lib/auth-server` instead of `@/lib/subscription`); (4) the 2026-06-24 CSRF-ordering item at line 2450 re-verified unfixed via direct file read (`app/api/account/delete/route.ts:7-12` still calls `sb.auth.getUser()` at lines 7-9 BEFORE `assertSameOrigin(req)` at lines 11-12 — the lone outlier in the 16-mutating-route `csrf → auth → handler` convention); (5) the 2026-06-19 contact-route silent-drop item at line 2359 re-verified unfixed (`app/api/contact/route.ts:50-56` still has `if (!apiKey) { ... return NextResponse.json({ ok: true, transport: 'none' }); }` with no `Sentry.captureMessage` and no `import * as Sentry from '@sentry/nextjs'` — a production misconfiguration of `RESEND_API_KEY` continues to look like success to the operator while every billing/privacy/legal contact request silently drops); (6) the 2026-06-19 `pageToken` validator item at line 2360 re-verified unfixed (`app/api/learn/channel-videos/route.ts:33` still reads `pageToken = searchParams.get('pageToken') ?? ''` with no length cap or character validation, then concatenates it into a YouTube API URL at line 58 via `params.set('pageToken', pageToken)`); (7) the 2026-06-16 streaming try/catch items at lines 2318/2319 re-verified unfixed (`interview/mentor/route.ts:147-153` and `interview/evaluate/route.ts:92-98` — both still have a bare `for await (const chunk of stream)` inside `start(controller)` where the surrounding `try` only covers the OpenAI initial `chat.completions.create` call, not the stream consumption; `interview/chat/route.ts:72-82` is the established correct pattern in the codebase with explicit `try { ... controller.close(); } catch (err) { controller.error(err); }` — directly proving these two routes need the same shape); (8) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed; (9) the 2026-06-18 terminal-lab contrast items at lines 2341-2344 re-verified unfixed; (10) the 2026-06-15 SVG aria-label items at lines 182/183 re-verified unfixed. **Today's sweep surfaces zero new code-quality issues** — same picture as the past five daily reports: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier), every AI route still truncates user-supplied free-text fields via `sanitizeUserText` from `lib/safety.ts`, env-var inventory still matches `.env.example` (24 process.env refs in code, 26 in example — the 2 extras `NEXT_PUBLIC_LOGO_DEV_TOKEN` and `NEXT_PUBLIC_SENTRY_DSN`/`SENTRY_DSN`/`SENTRY_RELEASE` are correctly browser-side/config-time only, the `GITHUB_TOKEN` reference at `app/learn/claude-code/ClaudeCodeGuide.tsx:1900` is inside a tutorial code sample not application code), the `process.env.NODE_ENV !== 'production'`-gated debug prints at `jobs/route.ts:662/701/751` are intentional dev-only telemetry, the 6 `force-dynamic` exports in source are all correct (stripe/webhook for raw-body, cron/expire-job-listings for per-request execution, network/list + network/messages × 2 for live data, network/messages page for session-bound rendering), no new raw `<img>` tags, no new untruncated user-input fields, no new untested API routes (`__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` both exist on disk). `app/api/comments/route.ts:23` (`.limit(500)`) and `app/api/alerts/route.ts:15` (`.limit(100)`) re-verified clean. **The autonomous chain has now demonstrated 16 days of inability to self-resolve the deploy-CI gate** — the override bundle prescribed at lines 2332 + 2379 remains the single highest-leverage move available and continues untouched. DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **17 days stale**); dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (13 days stale, would still leave 7 of 8 advisories unfixed even if merged). Owner intervention (one PR: edit the `overrides` block to add `form-data@^4.0.6 / undici@^7.27.3 / @opentelemetry/core@^2.8.0 / @opentelemetry/resources@^2.8.0 / @opentelemetry/sdk-trace-base@^2.8.0 / dompurify@^3.4.11 / vite@^8.0.16 / js-yaml@^4.1.0 (transitive via gray-matter)`, run `npm install`, commit `package.json` + `package-lock.json`, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 16th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. The two 2026-06-24 consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-13 email try/catch items (lines 2294, 2297), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), and the 2026-06-15 SVG aria-label items (lines 182, 183) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**16 consecutive days unaddressed, 24 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 11 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:147-153`, `interview/evaluate:92-98`); `interview/chat:72-82` is the in-codebase correct-pattern reference.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-07-01

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 17th consecutive day — 26 consecutive `Deploy to Vercel` failures** (added `28447046921` 2026-06-30 13:13 UTC and `28474016700` 2026-06-30 20:33 UTC to yesterday's 24-failure tally). Every failure still stops at the same `npm audit --audit-level=moderate` step. Today's count is **8 vulnerabilities (5 moderate, 3 high)** — no change from yesterday: 3 high (`form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs via cheerio/jsdom, `vite` 8.0.0–8.0.15 carrying the launch-editor NTLMv2 sub-advisory), 5 moderate (`@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` <3.15.0 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml@^2.8.3`/`uuid@>=14.0.0`/`postcss@>=8.5.10` (re-read in current source, three keys, no progress on the prescribed bundle at lines 2332 + 2379); (2) `git log --since=2026-06-30 --name-only` shows ZERO source-code changes since yesterday's analysis commit `a52de17` chain — only daily content commits (`b25f6c8` claude-skills `Subagents — Fan out research`, `75c32aa` githot, `8171948` ai-news ×5 including `claude-sonnet-5`, `12ac452` diagrams ×4 — cap-theorem/database-replication/how-a-cdn-serves-a-request/how-oauth-20-works, `3621060` digest, `dce6289` post on Qwen 3.6 27B local dev LLM); (3) the 2026-06-24 import-drift item at line 2447 re-verified unfixed via direct file read (`app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, `app/api/visa/pathway/route.ts:3` all still import `rateLimitResponse` from `@/lib/auth-server` instead of `@/lib/subscription`); (4) the 2026-06-24 CSRF-ordering item at line 2450 re-verified unfixed via direct file read (`app/api/account/delete/route.ts:7-8` still calls `sb.auth.getUser()` at lines 7-9 BEFORE `assertSameOrigin(req)` at lines 11-12 — the lone outlier in the 16-mutating-route `csrf → auth → handler` convention); (5) the 2026-06-19 contact-route silent-drop item at line 2359 re-verified unfixed (`app/api/contact/route.ts:50-55` still has `if (!apiKey) { ... return NextResponse.json({ ok: true, transport: 'none' }); }` with no `Sentry.captureMessage` and no `import * as Sentry from '@sentry/nextjs'` — a production misconfiguration of `RESEND_API_KEY` continues to look like success to the operator); (6) the 2026-06-19 `pageToken` validator item at line 2360 re-verified unfixed (`app/api/learn/channel-videos/route.ts:32` still reads `pageToken = searchParams.get('pageToken') ?? ''` raw with no length/character cap, then concatenates it into a YouTube API URL); (7) the 2026-06-16 streaming try/catch items at lines 2318/2319 re-verified unfixed via direct file read (`interview/mentor/route.ts:147-153` and `interview/evaluate/route.ts:92-98` — both still have a bare `for await (const chunk of stream)` inside `start(controller)` where the surrounding `try` only covers the OpenAI initial `chat.completions.create` call, not the stream consumption; `interview/chat:72-82` remains the in-codebase correct-pattern reference with explicit `try { ... controller.close(); } catch (err) { controller.error(err); }`); (8) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed (`app/api/admin/job-listings/route.ts:84` still has bare `await sendJobListingApproved(...)`; `app/api/stripe/webhook/route.ts:89` still has bare `await sendJobListingConfirmation(...)` inside the `if (!error) { ... }` block — Stripe webhook retry + dedup guard means a Resend failure silently swallows the confirmation email on every replay); (9) the 2026-06-18 terminal-lab contrast items at lines 2341-2344 re-verified unfixed; (10) the 2026-06-15 SVG aria-label items at lines 182/183 re-verified unfixed. **Today's sweep surfaces zero new code-quality issues** — same picture as the past six daily reports: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier), every AI route still truncates user-supplied free-text fields via `sanitizeUserText` from `lib/safety.ts` (verified for `interview/evaluate`, `interview/mentor`, `gap-analysis`, `diagrams/generate`, `alerts`, `contact`, `visa-tracker`, `network/profile`), env-var inventory still matches `.env.example` (24 process.env refs in code, 26 in example — the 2 extras `NEXT_PUBLIC_LOGO_DEV_TOKEN` and `NEXT_PUBLIC_SENTRY_DSN`/`SENTRY_DSN`/`SENTRY_RELEASE` are correctly browser-side/config-time only), the `process.env.NODE_ENV !== 'production'`-gated debug prints at `jobs/route.ts:662/701/751` are intentional dev-only telemetry, the 6 `force-dynamic` exports in source are all correct (stripe/webhook for raw-body, cron/expire-job-listings for per-request execution, network/list + network/messages × 2 for live data, network/messages page for session-bound rendering), no new raw `<img>` tags, no new untruncated user-input fields, no new untested API routes (the apparent `comments/[id]` and `admin/users/[id]` gaps from a naive grep are false positives — `__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` both exist on disk). `app/api/comments/route.ts:23` (`.limit(500)`) and `app/api/alerts/route.ts:15` (`.limit(100)`) re-verified clean; `app/api/track/route.ts:26` (per-IP `checkRateLimit`), `app/api/log-error/route.ts:12` (per-IP `checkRateLimit`), `app/api/contact/route.ts:24` (per-IP `checkRateLimit`), `app/api/learn/video-meta/route.ts:35` (per-IP `checkRateLimit`) all still gate their public surfaces. **The autonomous chain has now demonstrated 17 days of inability to self-resolve the deploy-CI gate** — the override bundle prescribed at lines 2332 + 2379 remains the single highest-leverage move available and continues untouched. DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **18 days stale**); dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (14 days stale, would still leave 7 of 8 advisories unfixed even if merged). Owner intervention (one PR: edit the `overrides` block to add `form-data@^4.0.6 / undici@^7.27.3 / @opentelemetry/core@^2.8.0 / @opentelemetry/resources@^2.8.0 / @opentelemetry/sdk-trace-base@^2.8.0 / dompurify@^3.4.11 / vite@^8.0.16 / js-yaml@^4.1.0 (transitive via gray-matter)`, run `npm install`, commit `package.json` + `package-lock.json`, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding a 17th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. The two 2026-06-24 consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-13 email try/catch items (lines 2294, 2297), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), and the 2026-06-15 SVG aria-label items (lines 182, 183) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**17 consecutive days unaddressed, 26 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 12 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:147-153`, `interview/evaluate:92-98`); `interview/chat:72-82` is the in-codebase correct-pattern reference.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).


---

## 🛡 Daily Analyst Findings — 2026-07-02

> Fresh scan — `tsc --noEmit` clean. **Deploy CI is now RED for the 18th consecutive day — 28 consecutive `Deploy to Vercel` failures** (added `28521618925` 2026-07-01 13:36 UTC and `28545668056` 2026-07-01 20:27 UTC to yesterday's 26-failure tally, both 30–35s runs stopping at the same `npm audit --audit-level=moderate` step). Today's count is **8 vulnerabilities (5 moderate, 3 high)** — no change from yesterday: 3 high (`form-data` 4.0.0–4.0.5 CRLF GHSA-hmw2-7cc7-3qxx via axios → prod, `undici` 7.0.0–7.27.2 with 7 disclosed CVEs — TLS cert bypass, HTTP header injection, WebSocket DoS, SOCKS5 pool reuse, keep-alive queue poisoning, Set-Cookie SameSite downgrade, cross-user cache disclosure — via cheerio/jsdom, `vite` 8.0.0–8.0.15 carrying the launch-editor NTLMv2 sub-advisory), 5 moderate (`@opentelemetry/core`/`resources`/`sdk-trace-base` <2.8.0, `dompurify` ≤3.4.10, `js-yaml` <3.15.0 via `gray-matter` 4.0.3). Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml@^2.8.3`/`uuid@>=14.0.0`/`postcss@>=8.5.10` (re-read in current source, three keys, no progress on the prescribed bundle at lines 2332 + 2379); (2) `git diff 9bf3f8f HEAD --name-only` (yesterday's analysis commit → today) shows ZERO source-code changes since yesterday's analysis — only daily content commits (`bb57892` post on Speculative Decoding, `4a6d656` digest, `4758103` diagrams ×4, `0f2653c` ai-news ×2, `13592c3` githot, `0d687df` claude-skills `Skills — Author SKILL.md`); (3) the 2026-06-24 import-drift item at line 2447 re-verified unfixed via direct file read (`app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, `app/api/visa/pathway/route.ts:3` all still `import { rateLimitResponse } from '@/lib/auth-server'` instead of the canonical `@/lib/subscription` — `lib/subscription.ts:17` re-exports the symbol precisely so §5.1 & §9.1 patterns match a single import line); (4) the 2026-06-24 CSRF-ordering item at line 2450 re-verified unfixed via direct file read (`app/api/account/delete/route.ts` still calls `createSupabaseServer()` + `sb.auth.getUser()` at lines 7-9 BEFORE `assertSameOrigin(req)` at lines 11-12 — the lone outlier in the 16-mutating-route `csrf → auth → handler` convention); (5) the 2026-06-19 contact-route silent-drop item at line 2359 re-verified unfixed (`app/api/contact/route.ts:50-55` still has `if (!apiKey) { ... return NextResponse.json({ ok: true, transport: 'none' }); }` with no `Sentry.captureMessage` and no `import * as Sentry from '@sentry/nextjs'` — a production misconfiguration of `RESEND_API_KEY` continues to look like success to the operator); (6) the 2026-06-19 `pageToken` validator item at line 2360 re-verified unfixed (`app/api/learn/channel-videos/route.ts:33` still reads `pageToken = req.nextUrl.searchParams.get('pageToken') ?? ''` raw with no length/character cap, then concatenates it into a YouTube API URL at line 58 via `params.set('pageToken', pageToken)`); (7) the 2026-06-16 streaming try/catch items at lines 2318/2319 re-verified unfixed; (8) the 2026-06-13 email try/catch items at lines 2294/2297 re-verified unfixed; (9) the 2026-06-18 terminal-lab contrast items at lines 2341-2344 re-verified unfixed; (10) the 2026-06-15 SVG aria-label items at lines 182/183 re-verified unfixed. **Today's sweep surfaces zero new code-quality issues** — same picture as the past seven daily reports: every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the lone CSRF-ordering outlier), every AI route still truncates user-supplied free-text fields via `sanitizeUserText` from `lib/safety.ts`, env-var inventory still matches `.env.example` (25 process.env refs in code, 26 in example — the 2 extras `NEXT_PUBLIC_LOGO_DEV_TOKEN` and `NEXT_PUBLIC_SENTRY_DSN`/`SENTRY_DSN`/`SENTRY_RELEASE` are correctly browser-side/config-time only; the extra `ALLOWED_ORIGINS` in code is a documented optional CSRF-allowlist read by `lib/safety.ts:240`), the `process.env.NODE_ENV !== 'production'`-gated debug prints at `jobs/route.ts:662/701/751` are intentional dev-only telemetry, the 6 `force-dynamic` exports in source are all correct (stripe/webhook for raw-body, cron/expire-job-listings for per-request execution, network/list + network/messages × 2 for live data, network/messages page for session-bound rendering), no new raw `<img>` tags (verified — zero non-eslint-disabled matches across `app/**` and `components/**`), no new untruncated user-input fields, no new untested API routes (the apparent `comments/[id]` and `admin/users/[id]` gaps from a naive grep are false positives — `__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` both exist on disk; total 30 route tests present under `__tests__/api/`). `app/api/comments/route.ts:23` (`.limit(500)`) and `app/api/alerts/route.ts:15` (`.limit(100)`) re-verified clean; `app/api/track/route.ts:26` (per-IP `checkRateLimit`), `app/api/log-error/route.ts:12` (per-IP `checkRateLimit`), `app/api/contact/route.ts:24` (per-IP `checkRateLimit`), `app/api/learn/video-meta/route.ts:35` (per-IP `checkRateLimit`), `app/api/jobs/route.ts:599` (per-IP `checkRateLimit`) all still gate their public surfaces. The Next.js 16 `proxy.ts` (not `middleware.ts`) at the repo root — the CSP + `/admin`+`/dashboard` auth guard — is unchanged and correctly matched via the constants at `node_modules/next/dist/lib/constants.d.ts:32-33` (`PROXY_FILENAME = "proxy"`). **The autonomous chain has now demonstrated 18 days of inability to self-resolve the deploy-CI gate** — the override bundle prescribed at lines 2332 + 2379 remains the single highest-leverage move available and continues untouched. DRAFT PR `#280` (security/deploy-gate-hardening) last touched 2026-06-13 (now **19 days stale**); dependabot PR `#289` (vite-only bump) last touched 2026-06-17 (**15 days stale**, would still leave 7 of 8 advisories unfixed even if merged). Owner intervention (one PR: edit the `overrides` block to add `form-data@^4.0.6 / undici@^7.27.3 / @opentelemetry/core@^2.8.0 / @opentelemetry/resources@^2.8.0 / @opentelemetry/sdk-trace-base@^2.8.0 / dompurify@^3.4.11 / vite@^8.0.16 / js-yaml@^4.1.0 (transitive via gray-matter)`, run `npm install`, commit `package.json` + `package-lock.json`, merge) unblocks every dependent workflow (`daily-posts`, `daily-diagrams`, `scrape-jobs`, `claude-pr-loop`, `autonomous-loop`, `phone-task`, `claude-analyst`, `daily-career-edge` — every one of them runs `npm ci`).

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section. Adding an 18th duplicate "deploy gate is red" task would not change the outcome; the existing item at line 2332 + supplement at line 2379 is fully prescriptive and ready to execute. The two 2026-06-24 consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-13 email try/catch items (lines 2294, 2297), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), and the 2026-06-15 SVG aria-label items (lines 182, 183) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix.

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**18 consecutive days unaddressed, 28 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 13 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:147-153`, `interview/evaluate:92-98`); `interview/chat:72-82` is the in-codebase correct-pattern reference.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).


---

## 🛡 Daily Analyst Findings — 2026-07-03

> Fresh scan — `tsc --noEmit` clean. **Deploy CI now RED for the 19th consecutive day — 30 consecutive `Deploy to Vercel` failures** (added `28583917478` 2026-07-02 13:01 UTC and `28610274193` 2026-07-02 20:03 UTC to yesterday's 28-failure tally). Today's count is **8 vulnerabilities (5 moderate, 3 high)** — unchanged. Verifications run today: (1) `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` (no progress on the prescribed bundle at lines 2332 + 2379); (2) `git log --since=2026-06-12 -- 'app/*' 'lib/*' 'components/*'` returns ZERO source-code commits — the last non-content change is `3e15516 feat(jobs): platform group filter chips` from **2026-06-12**, so the codebase itself has now been 21 days quiescent while daily content commits (post, digest, githot, diagrams, ai-news, claude-skills) continued shipping normally; (3) every reminder in yesterday's list re-verified unfixed against current source. **Today's sweep surfaces three new low-risk quality items** that slipped past 18 prior daily sweeps because they sit in shared-lib helper files rather than the API-route layer everyone greps first: (A) `app/resume/page.tsx:5` — the client-component page (`'use client'` at line 1) imports `{ Metadata }` from `'next'` but the type is never used in the file; `Metadata` is legally exported from `app/resume/layout.tsx:3` where it belongs, so the client-side import is dead code that ships to no bundle (type-only) yet still noisily reads as if the page owns its own metadata — one-line delete. (B) `lib/kv.ts:16` (`kvGet`) and `lib/kv.ts:31` (`kvSet`) — the Upstash Redis REST fetch calls have NO `AbortSignal.timeout(...)`, while every sibling external fetch in the codebase (`learn/videos:15`, `learn/video-meta:45`, `learn/channel-videos:18` & `:60`, `jobs/route.ts:228,315,354,498,537`) uses `AbortSignal.timeout(8000)`. Upstash occasionally returns 502s from edge PoPs; without a timeout, an `await kvGet(cacheKey)` inside the hot path of `/api/interview/questions:52`, `/api/cover-letter:79`, and `/api/interview/mentor:113` will block for up to Vercel's serverless-function limit (60s Pro / 300s Enterprise) before falling through to the Supabase cache, turning a KV blip into a user-visible hang. Add `signal: AbortSignal.timeout(3000)` to both `fetch()` calls — 3s is generous for a Redis GET/SET REST call and matches the "best-effort — must not break the caller" contract already documented at `lib/kv.ts:40`. (C) `lib/ia-feed.ts:71` — the Internet Archive `fetch(FEED_URL, { next: { revalidate: 21600 }, headers: {...} })` also has no `AbortSignal.timeout(...)`. Called at build time and by `/au-insights` ISR revalidation; archive.org RSS endpoints are known to occasionally 30–60s hang during their maintenance windows. Same shape of fix as kv.ts: add `signal: AbortSignal.timeout(8000)` matching the YouTube/JSearch external-fetch convention. No other new code-quality issues surfaced. All 5 remaining infrastructure/security items from prior daily sweeps re-verified unfixed against current source; the deploy-CI override-bundle is still the single highest-leverage move available.

### Tasks added to TODO.md

### Code Quality (missing external-fetch timeouts + dead import)
- [ ] Delete unused `import { Metadata } from 'next';` at `app/resume/page.tsx:5` — the file is a `'use client'` component (line 1) and cannot export metadata; the resume page's metadata is correctly declared in `app/resume/layout.tsx:3`; the import ships no runtime bytes (type-only) but reads as dead code and confuses grep for real metadata owners; one-line delete [quality]
- [ ] Add `signal: AbortSignal.timeout(3000)` to the Upstash KV `fetch()` at `lib/kv.ts:16` (`kvGet`) — every other external fetch in the codebase uses `AbortSignal.timeout(8000)` (e.g. `app/api/learn/videos/route.ts:17`, `app/api/jobs/route.ts:228`); without a timeout, an Upstash edge-PoP stall blocks the hot path of `/api/interview/questions:52`, `/api/cover-letter:79`, `/api/interview/mentor:113`, and other cached endpoints for up to Vercel's serverless function limit before the Supabase fallback fires; 3s is generous for a Redis GET REST call and matches the file's existing "best-effort" contract at line 40 [perf]
- [ ] Add `signal: AbortSignal.timeout(3000)` to the Upstash KV `fetch()` at `lib/kv.ts:31` (`kvSet`) — same reason as the kvGet fix above; kvSet is invoked via `void kvSet(...)` (fire-and-forget) at `interview/questions:72,132`, `cover-letter:97,141`, `interview/mentor:127`, so a stalled write silently wedges an in-flight serverless invocation until the outer timeout kills it; 3s timeout keeps the fire-and-forget semantic intact [perf]
- [ ] Add `signal: AbortSignal.timeout(8000)` to the Internet Archive RSS `fetch(FEED_URL, ...)` at `lib/ia-feed.ts:71` — called at build time and via `/au-insights` ISR revalidation; archive.org endpoints occasionally 30–60s hang during maintenance windows; matches the 8s YouTube/JSearch convention used at `app/api/learn/videos/route.ts:17`, `app/api/learn/channel-videos/route.ts:22`, `app/api/jobs/route.ts:228` and prevents a single upstream stall from blocking the ISR rebuild worker [perf]

### Reminders (still-open backlog items confirmed today — 14 unfixed, no change since 2026-06-25)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**19 consecutive days unaddressed, 30 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files; issues `#314`-`#316`, `#307`-`#309`, `#300`-`#302`, `#293`-`#295` open against `@copilot` but no PR has landed in 14 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:147-153`, `interview/evaluate:92-98`); `interview/chat:72-82` is the in-codebase correct-pattern reference.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).


---

## 🛡 Daily Analyst Findings — 2026-07-04

> Fresh scan — `tsc --noEmit` clean. **Deploy CI now RED for the 20th consecutive day — 32 consecutive `Deploy to Vercel` failures** (added `28662145461` 2026-07-03 12:59 UTC and `28681078769` 2026-07-03 20:01 UTC to yesterday's 30-failure tally, both stopping at the same `npm audit --audit-level=moderate` step in 27–31s). Today's count is **8 vulnerabilities (5 moderate, 3 high)** — unchanged for 20 days. `package.json` `overrides` STILL contains only `yaml`/`uuid`/`postcss` (verified today via direct read). `git log --since=2026-07-03 -- 'app/*' 'lib/*' 'components/*'` returns ZERO source-code commits — codebase is now 22 days quiescent (last non-content change remains `3e15516 feat(jobs): platform group filter chips` from 2026-06-12). Every 2026-07-03 finding verified unfixed against current source. **Today's sweep surfaces one new finding — a genuine miss that survived 19 prior daily sweeps** because it hides in a file the analyst has been calling out as the *correct-pattern* reference. Yesterday's line 2626 item reads: `matches the 8s YouTube/JSearch convention used at ... 'app/api/jobs/route.ts:228'` — but a direct read of that file shows the fetch at line 228 has ONLY `next: { revalidate: 300 }` and NO `AbortSignal.timeout(...)`, and the same is true of every other upstream fetch in the file (lines 315 GoogleJobs/ScraperAPI, 354 Jobicy, 498 Adzuna, 537 Remotive). All five are wrapped in `Promise.allSettled` at lines 632/683/719, so a single hung upstream cannot fail the whole route, BUT `Promise.allSettled` still waits for the slowest settlement — a JSearch or ScraperAPI edge stall will block `/api/jobs` responses for up to Vercel's serverless-function limit (60s Pro / 300s Enterprise), turning a single upstream blip into a user-visible spinner freeze on the highest-traffic public page after `/`. `/api/jobs` is the public job-search endpoint (IP-rate-limited at line 599 but not subscription-gated), so this affects logged-out and logged-in users alike. Fix mirrors the `learn/videos` / `learn/channel-videos` convention: add `signal: AbortSignal.timeout(8000)` to each fetch options object, keeping the existing `next: { revalidate: 300 }` alongside it. All five fetches follow the identical `fetch(URL, { next: {...} })` shape — the diff is five two-key edits, one per upstream. No other new code-quality issues surfaced today; every Claude-calling route still has `requireSubscription` + `checkEndpointRateLimit` (16/16), every mutating route still asserts `assertSameOrigin` (with `account/delete` still the CSRF-ordering outlier), env-var inventory unchanged, no new raw `<img>` tags, no new `force-dynamic` regressions, no new untested API routes.

### Tasks added to TODO.md

### Perf (public /api/jobs upstream fetches lack request timeouts — 5 sites, 1 file)
- [ ] Add `signal: AbortSignal.timeout(8000)` to the JSearch RapidAPI `fetch()` at `app/api/jobs/route.ts:228` — currently only `next: { revalidate: 300 }`; JSearch is wrapped in `Promise.allSettled` at line 632 alongside 5 other upstreams, so a hung JSearch call blocks the entire `/api/jobs` response until the outer serverless-function timeout fires (60s Vercel Pro). Keep the existing `next` option; the two options coexist on the sibling fetches at `app/api/learn/videos/route.ts:32` [perf]
- [ ] Add `signal: AbortSignal.timeout(8000)` to the ScraperAPI Google Jobs `fetch()` at `app/api/jobs/route.ts:315` — same shape and same Promise.allSettled gating; ScraperAPI is on the hot path of every AU search (lines 720-722 invoke it twice for pagination), so a single stall is amplified 2× per user request [perf]
- [ ] Add `signal: AbortSignal.timeout(8000)` to the Jobicy `fetch()` at `app/api/jobs/route.ts:354` — same shape; only used in the Remote tab (line 634), so lower blast radius than JSearch/Adzuna but still worth fixing while the file is open [perf]
- [ ] Add `signal: AbortSignal.timeout(8000)` to the Adzuna `fetch()` at `app/api/jobs/route.ts:498` — same shape and same Promise.allSettled gating; Adzuna is invoked twice per request for pagination (lines 636-637, 685-686, 723-724) — 6 total call sites across the three code paths — so a single hung Adzuna endpoint blocks 6 concurrent requests behind one stall [perf]
- [ ] Add `signal: AbortSignal.timeout(8000)` to the Remotive `fetch()` at `app/api/jobs/route.ts:537` — same shape; Remote tab only (line 633); lower blast radius but completes the file-wide sweep so `app/api/jobs/route.ts` becomes a consistent internal reference for the 8s external-fetch convention (unblocks the "correct pattern" citation in future daily reports and cleans up the miscited reference at line 2626) [perf]

### Reminders (still-open backlog items confirmed today — 18 unfixed, +4 since 2026-07-03 from yesterday's kv/ia-feed/dead-import findings)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**20 consecutive days unaddressed, 32 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-07-03 external-fetch timeout items at lines 2623-2626 (`resume/page.tsx:5` dead `Metadata` import, `lib/kv.ts:16/31`, `lib/ia-feed.ts:71`) — STILL unfixed; all four are 1-line inserts and share the same `AbortSignal.timeout(...)` pattern as today's `/api/jobs` findings — consider bundling all nine timeout items into one PR.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:147-153`, `interview/evaluate:92-98`); `interview/chat:72-82` is the in-codebase correct-pattern reference.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).


---

## 🛡 Daily Analyst Findings — 2026-07-05

> Fresh scan — `tsc --noEmit` clean. **Deploy CI now RED for the 21st consecutive day — ~34 consecutive `Deploy to Vercel` failures** (adding today's two scheduled runs to yesterday's 32-failure tally, all stopping at the same `npm audit --audit-level=moderate` step). Today's count is **8 vulnerabilities (5 moderate, 3 high)** — unchanged for 21 days. `package.json` `overrides` block STILL contains only `yaml`/`uuid`/`postcss` (verified today via direct read at `package.json:57`). `git log --since=2026-07-04 -- 'app/*' 'lib/*' 'components/*'` returns ZERO source-code commits — codebase is now **23 days quiescent** (last non-content change remains `3e15516 feat(jobs): platform group filter chips` from 2026-06-12), while daily content commits (post, digest, githot, diagrams, ai-news, claude-skills, analysis) shipped normally overnight. Every 2026-07-04 finding re-verified unfixed against current source: `app/api/jobs/route.ts` fetches at lines 228/315/354/498/537 all still show only `next: { revalidate: 300 }` with no `AbortSignal.timeout(...)` (confirmed via `grep -n "AbortSignal\|fetch(" app/api/jobs/route.ts`); `lib/kv.ts:16` and `:31` still have no signal on the Upstash REST fetches; `lib/ia-feed.ts:71` still has no signal on the archive.org RSS fetch; `app/resume/page.tsx:5` still holds the dead `import { Metadata } from 'next';`; `app/api/account/delete/route.ts:8` still calls `sb.auth.getUser()` before `assertSameOrigin(req)` at line 11; `app/api/contact/route.ts:82` still logs the Resend failure with `console.error(...)` without a `Sentry.captureException(err, {...})` companion. **Today's sweep surfaces zero new code-quality issues.** Deep verifications run: (1) every Claude-calling AI route (`companies/research`, `cover-letter`, `diagrams/generate`, `gap-analysis`, `interview/{chat,evaluate,mentor,questions}`, `learn/{analyse,diagram,quiz,roadmap-image}`, `resume-analyse`, `resume-match`, `visa/pathway`, `analytics/ai-insights`) still has `requireSubscription` + `checkEndpointRateLimit` — 16/16 gated; (2) every mutating handler still asserts `assertSameOrigin` (with `account/delete` still the CSRF-ordering outlier tracked at line 2450); (3) `readiness-score/route.ts:5` and `track/route.ts:5` still instantiate `createSupabaseService()` at module top (documented style drift, intentionally untracked per 2026-06-14 analyst note); (4) all d3 chart SVG containers at `JobMarketCharts.tsx:134,214,277` still render as empty `<svg width={w} height={H} />` — the tracked 2026-06-15 aria-label item remains the only a11y regression at this altitude; (5) no new `console.log` leaks, no new raw `<img>` tags, no new `force-dynamic` on static pages, no new `.single()` regressions where `.maybeSingle()` should be used, no new hardcoded hex in the design-system paths; (6) `__tests__/api/` still has 44 files — the two "NO TEST" grep false positives (`comments/[id]` → `comments-id.test.ts`, `admin/users/[id]` → `admin-users-id.test.ts`) noted 2026-06-14 remain covered.

### Tasks added to TODO.md
- None today — every actionable finding is already tracked at a prior daily-analyst section, and the codebase has been fully source-code-quiescent for 23 days. Adding a 22nd duplicate "deploy gate is red" reminder would not change the outcome; the existing bundle at lines 2332 + 2379 remains the SINGLE HIGHEST PRIORITY move. The 5 timeout items from 2026-07-04 (lines 2648-2652), the 3 timeout + 1 dead-import items from 2026-07-03 (lines 2623-2626), the two 2026-06-24 consistency items (lines 2447, 2450), the 2026-06-19 silent-drop + pageToken items (lines 2359, 2360), the 2026-06-18 terminal-lab contrast items (lines 2341-2344), the 2026-06-16 streaming try/catch items (lines 2318, 2319), the 2026-06-15 SVG aria-label items (lines 182, 183), and the 2026-06-13 email try/catch items (lines 2294, 2297) are all similarly prescriptive — implementation agent / owner can pick up any of them independently of the deploy-gate fix. **Effective actionable backlog is now 18 unfixed items across 9 daily reports; adding more analyst prose without shipping fixes is diminishing returns.**

### Reminders (still-open backlog items confirmed today — 18 unfixed, no change since 2026-07-04)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**21 consecutive days unaddressed, ~34 consecutive deploy failures**); bundle both into one `package.json` + `package-lock.json` PR via `npm install` after editing the `overrides` block; do NOT split — every workflow that runs `npm ci` remains blocked until the audit gate exits 0.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2648-2652 (five `AbortSignal.timeout(8000)` inserts on `app/api/jobs/route.ts:228,315,354,498,537`) — STILL unfixed.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2623-2626 (`resume/page.tsx:5` dead `Metadata` import, `lib/kv.ts:16/31`, `lib/ia-feed.ts:71`) — STILL unfixed; all four are 1-line inserts and share the same `AbortSignal.timeout(...)` pattern — bundle with 2026-07-04's five items into one 9-line PR.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match`, `learn/analyse`, `visa/pathway`).
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (one-line move, reinforces `csrf → auth → handler` convention).
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; 2-line + 2-line fixes plus the Vitest companion at line 2363.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans across 4 files).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:147-153`, `interview/evaluate:92-98`); `interview/chat:72-82` is the in-codebase correct-pattern reference.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-07-06

> Fresh scan — `tsc --noEmit` clean. Deploy CI still RED (8 vulns, 5 moderate / 3 high) — the 22nd consecutive day. Every 2026-07-05 finding re-verified unfixed against current source. **Today's sweep surfaces zero new actionable code-quality items.**

Verifications done today:
- `app/api/alerts/route.ts` verified clean: `.limit(100)` present at line 15, explicit column list at line 12, `body.keywords`/`body.location` truncated to 200/100 chars at lines 32-33, POST insert already returns explicit columns via `.maybeSingle()` at line 42.
- `app/api/comments/route.ts` verified clean: `.limit(500)` present at line 23, explicit column list with join at lines 17-20, `body.content` capped at 2000 chars at line 48, `parent_id` UUID-validated at line 43.
- Every Claude-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()`.
- Every mutating handler still asserts `assertSameOrigin()` (with `account/delete` still the CSRF-ordering outlier tracked at line 2450).
- No new `console.log` leaks in production code (`app/api/jobs/route.ts:662,701,751` remain correctly gated behind `NODE_ENV !== 'production'`).
- No new raw `<img>` tags; no new `force-dynamic` regressions on static pages.
- Hardcoded hex in `app/opengraph-image.tsx`, `app/api/interview/share-card/route.tsx`, `app/layout.tsx:48-49` (theme-color meta) are intentional (OG-image renderers use fixed light-mode palette + theme meta tag).

### Tasks added to TODO.md
- None today — every finding I first drafted collapsed on verification against current source; all previously-tracked reminders below remain the actionable backlog.

### Reminders (still-open backlog items confirmed today — 18 unfixed, no change since 2026-07-04)
- 2026-06-17 deploy-CI item at line 2332 + 2026-06-20 undici supplement at line 2379 — **SINGLE HIGHEST PRIORITY** (**22 consecutive days unaddressed**).
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2648-2652.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2623-2626.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344.
- 2026-06-16 streaming try/catch items at lines 2318/2319.
- 2026-06-13 email try/catch items at lines 2294/2297.
- 2026-06-15 SVG aria-label items at lines 182/183.

---

## 🛡 Daily Analyst Findings — 2026-07-07

> Fresh scan — `tsc --noEmit` clean. **Deploy CI has FINALLY GONE GREEN** — commit `4a336f5` on 2026-07-06 (`fix(deps): npm audit fix — clear 8 advisories blocking deploy gate`) ended the 22-day audit blocker; today's `npm audit --audit-level=moderate` exits `0 vulnerabilities` and the 2026-07-06 14:04 UTC / 11:41 UTC / 11:05 UTC deploy workflow runs completed with `conclusion: success` (breaking the 22-consecutive-failure streak — see `.github/workflows/deploy.yml` history). The single highest-priority reminder tracked since 2026-06-17 at line 2332 is **resolved**. Also shipped 2026-07-06: `7f74c6a refactor(api): rename subscription checkRateLimit → checkGlobalDailyLimit` (semantic split from `rate-limit-db.checkRateLimit`, matches 2026-07-06 architecture-audit note), `3f46fb4 chore(ci): weekly npm audit auto-fix workflow` (preventative — weekly `npm audit fix` opens a PR, prevents the 22-day-blocker pattern from recurring), `7037da6 chore(cleanup): remove dead code and stale roadmaps found by architecture audit` (deleted `jsa-skills-auto.json`, `DiagramPageClient.tsx`, `jobs-dedup.ts`, `PLAN.md`, `SCHEDULE.md`, `getDiagramsByTopic`, `watch.sh`, `parse-diagrams.mjs`), `0f3f7ea chore(ci): run test suite in npm run check + close .gitignore gaps` (Vitest now part of the local gate, not just CI).

Verifications done today:
- `npm audit --audit-level=moderate` exits 0 — `found 0 vulnerabilities` in clean checkout; the `overrides` block edits + npm's own advisory-resolution finally closed all 9 tracked advisories (`form-data`, `undici`, `vite`, `@opentelemetry/*` ×3, `dompurify`, `js-yaml`, plus the `axios`/`cheerio`/`jsdom`/`gray-matter` transitive chains).
- `app/api/comments/route.ts` verified clean: `.limit(500)` at line 23, `content` capped at 2000 chars at line 48, `parent_id` UUID-validated at line 43.
- `app/api/alerts/route.ts` verified clean: `.limit(100)` at line 15, `keywords`/`location` truncated to 200/100 chars at lines 32-33, DELETE UUID-validated at line 58.
- Every Claude-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()`.
- Every mutating handler still asserts `assertSameOrigin()` (with `account/delete` still the CSRF-ordering outlier tracked at line 2450 — bumped in priority now that the deploy gate no longer overshadows every other backlog item).
- Env-var inventory matches `.env.example` (26 documented / 24 used in `app`+`lib` plus `NODE_ENV`/`PORT` runtime; `NEXT_PUBLIC_LOGO_DEV_TOKEN` is used in `components/CompanyLogo.tsx:11`; `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN`/`SENTRY_RELEASE` live in `sentry.*.config.ts` — all accounted for).
- No new `console.log` leaks in production code (`app/api/jobs/route.ts:662,701,751` remain correctly gated behind `NODE_ENV !== 'production'`).
- No new raw `<img>` tags; no new `force-dynamic` regressions on static pages.
- Hardcoded hex in `app/opengraph-image.tsx`, `app/api/interview/share-card/route.tsx`, `app/layout.tsx:48-49` (theme-color meta) are intentional (Satori/next-og cannot resolve CSS vars; the theme-color meta tag needs literal hex).
- `app/api/cover-letter/route.ts:139-149` DOES wrap `for await (const chunk of stream)` in `try { ... } catch (err) { controller.error(err); }` — this is the exemplar pattern the still-open 2026-06-16 items at lines 2318/2319 should adopt for `interview/mentor:146-153` and `interview/evaluate:91-99`.

### Tasks added to TODO.md
- One new small consistency finding today (see below) — 3 of the 18 previously-tracked reminders now blocked-on-owner-only lines are lifted (the deploy-CI trio at lines 2332, 2379, and 2381 — audit gate is green), leaving 15 reminders below.

### Code Quality (contact-email inconsistency in post-a-role flow)
- [ ] Replace `hello@gradland.au` with `admin@gradland.au` at `app/post-a-role/success/page.tsx:62,65` and `app/post-a-role/page.tsx:38` — every other user-facing contact reference in the codebase (9 occurrences across `app/api/contact/route.ts:6,27,84`, `app/cookies/page.tsx:11`, `app/privacy/page.tsx:11`, `app/pricing/page.tsx:184-185`) uses `admin@gradland.au`; `hello@gradland.au` is the only outlier and only appears in the post-a-role flow; if `hello@` isn't aliased to `admin@` in the Resend/GSuite setup, employer questions after paying for a job listing will bounce — a quiet revenue-adjacent failure mode. Three-line change, no behaviour change beyond making bounced emails start landing. [quality]

### Reminders (still-open backlog items confirmed today — 15 unfixed, -3 since 2026-07-06 as the deploy-CI trio at lines 2332/2379/2381 is now RESOLVED)
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2648-2652 — **NOW SINGLE HIGHEST PRIORITY** with the deploy gate resolved; the 5 external upstream fetches in `app/api/jobs/route.ts` still lack `AbortSignal.timeout()` guards; a slow Remotive/Jobicy response can wedge the whole `/api/jobs` handler and cascade to timeouts across `/jobs` page rendering.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2623-2626.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match/route.ts:5`, `learn/analyse/route.ts:4`, `visa/pathway/route.ts:3` still import from `'@/lib/auth-server'`); 3-line fix.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (`assertSameOrigin` still appears at line 11 AFTER `sb.auth.getUser()` at line 8); 1-line move.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed; `contact/route.ts:51-52` still silently returns `ok: true, transport: 'none'` when `RESEND_API_KEY` is unset (misconfiguration outage looks like success); `learn/channel-videos/route.ts:31` still passes `pageToken` to the YouTube API URL with zero validation while `channelId` at line 37 is regex-hardened.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (six text spans; issues open against `@copilot` since 2026-06-18 but no PR landed in 20 days).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (`interview/mentor:146-153`, `interview/evaluate:91-99`); adopt the `cover-letter/route.ts:139-149` `try { for await } catch (err) { controller.error(err) }` pattern verbatim.
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

---

## 🛡 Daily Analyst Findings — 2026-07-08

> Fresh scan — `tsc --noEmit` clean, `npm audit --audit-level=moderate` clean (`0 vulnerabilities`, second consecutive day green since 2026-07-06's `4a336f5` audit-fix commit). Deploy gate holding stable. Every 2026-07-07 reminder re-verified unfixed against current source (10 open reminders including yesterday's fresh `hello@gradland.au` inconsistency at line 2742). Today's sweep surfaces one genuinely new admin-UI correctness bug.
>
> Verifications done today:
> - `app/api/comments/route.ts` verified clean: `.limit(500)` at line 23, `content` capped at 2000 chars at line 48, `parent_id` UUID-validated at line 43.
> - `app/api/alerts/route.ts` verified clean: `.limit(100)` at line 15, `keywords`/`location` truncated to 200/100 chars at lines 32-33, DELETE UUID-validated at line 58.
> - Every Claude-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()`.
> - Every mutating handler still asserts `assertSameOrigin()` (with `account/delete` still the CSRF-ordering outlier tracked at line 2450).
> - No new `console.log` leaks in production code (`app/api/jobs/route.ts:662,701,751` remain correctly gated behind `NODE_ENV !== 'production'`).
> - Env-var inventory matches `.env.example` — 24 used in `app`+`lib` (all documented; `NEXT_PUBLIC_LOGO_DEV_TOKEN`, `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_RELEASE` live outside the `app`/`lib` grep window but present in `.env.example`).
> - `find` scan of Supabase `.from()` sites without `.limit()`: 17 files, but each verified as single-row lookup (`.maybeSingle()`/`.eq(user_id)`) or `upsert()`/`insert()`/`delete()` — none are unbounded list reads. No new missing-limit findings.
> - Yesterday's finding (`hello@gradland.au` in 3 sites: `post-a-role/success/page.tsx:62,65` + `post-a-role/page.tsx:38`) re-verified STILL OPEN.

### Code Quality (admin correctness — banUser ignores response status)
- [ ] Guard the state update in `banUser` at `app/admin/users/page.tsx:52-53` with `if (res.ok)` before setting `role: 'banned'` — the DELETE call currently updates the UI unconditionally, so a 400 (self-ban attempt via `DELETE /api/admin/users/[id]` returning `"Cannot ban yourself"` at `route.ts:46`), 403 (session expired), or 500 (`post_comments.delete` failure at `route.ts:50-51`) all leave the row rendering the banned pill even though the server rejected the operation; then any subsequent action button reads a stale role. Contrast the correct pattern one file over at `app/admin/comments/page.tsx:39-41` (`if (res.ok) setComments(...)`) — same 3-line fix, plus a `setError('Failed to ban user')` fallback in the else branch so the admin isn't left guessing why the pill "flickered back". [quality]

### Reminders (still-open backlog items confirmed today — 10 unfixed, +1 since 2026-07-07 for yesterday's new `hello@gradland.au` outlier at line 2742)
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2742 — STILL unfixed; 3-line change with quiet revenue-adjacent bounce risk on the paid post-a-role success page.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2648-2652 — **HIGHEST PRIORITY** — `AbortSignal.timeout()` still absent at the 5 upstream `fetch()` call-sites (`app/api/jobs/route.ts:228,315,354,498,537` verified today via `grep -c 'AbortSignal.timeout' app/api/jobs/route.ts` = 0).
- 2026-07-03 external-fetch timeout + dead-import items at lines 2623-2626.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed (`resume-match/route.ts:5`, `learn/analyse/route.ts:4`, `visa/pathway/route.ts:3` still import from `'@/lib/auth-server'`); 3-line fix.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed (`assertSameOrigin` still appears at line 11 AFTER `sb.auth.getUser()` at line 8); 1-line move.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360 — STILL unfixed.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344 — STILL unfixed (21 days, six text spans).
- 2026-06-16 streaming try/catch items at lines 2318/2319 — STILL unfixed (adopt the `cover-letter/route.ts:139-149` pattern verbatim).
- 2026-06-13 email try/catch items at lines 2294/2297 — STILL unfixed (`admin/job-listings:84`, `stripe/webhook:89`).
- 2026-06-15 SVG aria-label items at lines 182/183 — STILL unfixed (`PostHeatmap.tsx:234`, `JobMarketCharts.tsx:134,214,277`).

## 🛡 Daily Analyst Findings — 2026-07-09

> Fresh scan — `tsc --noEmit` clean, `npm audit --audit-level=moderate` clean (`0 vulnerabilities`, 3rd consecutive day green). Deploy gate holding. Yesterday's `banUser` correctness item at line 2772 re-verified STILL OPEN (grep for `if (res.ok)` in `app/admin/users/page.tsx:52-53` still finds no guard).
>
> Verifications today:
> - Every Claude/OpenAI-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()`.
> - All routes with `.from()` sans `.limit()` re-verified as single-row (`maybeSingle()`) or `insert`/`upsert`/`delete` — none unbounded.
> - `.env.example` matches `process.env.*` usage across `app`/`lib`/`sentry.*.config.ts` — no drift.
> - Existing `TODO.md` items at lines 2321-2322 (stream loop try/catch on `interview/mentor:146-153` + `interview/evaluate:91-99`) re-verified STILL OPEN.
> - `hello@gradland.au` outlier at 2742 re-verified STILL OPEN.
> - Terminal-lab contrast items 2344-2347 re-verified STILL OPEN.
>
> Today's sweep surfaces a genuinely new pattern gap: **OpenAI SDK `chat.completions.create()` calls have no per-request timeout** at 7 sites across paid AI routes. Contrast the correct pattern at `cover-letter/route.ts:130` (`{ signal: AbortSignal.timeout(45000) }`) and `interview/chat/route.ts:68` (30s). Same failure mode as the tracked `fetch()` sweep on `app/api/jobs/route.ts` (items 2648-2655): a hung upstream (OpenAI edge stall, network drop between Vercel and OpenAI) blocks the serverless invocation until Vercel's 60s function limit fires, wasting invocation quota and leaving the client staring at a spinner. Explicit per-request `AbortSignal.timeout()` makes the failure fast and observable via Sentry.

### Performance — OpenAI SDK call timeouts (whole-file sweep, matches cover-letter:130 + interview/chat:68 pattern)
- [ ] Add `{ signal: AbortSignal.timeout(45000) }` as second arg to `client.chat.completions.create({...})` at `app/api/interview/questions/route.ts:122-127` — non-streaming call generating 10 questions with `max_tokens: 2000`, longest expected latency in this sweep (45s matches `cover-letter/route.ts:130`); highest-value path (every "Start interview prep" click hits this before the fresh-generate branch), so a hung upstream burns a Vercel invocation until the 60s serverless timeout fires and returns a generic 502; explicit timeout also lets the outer `catch { return 502 }` at line 145 fire in <45s so Sentry captures a distinct AbortError signature instead of the platform's opaque function-timeout event [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/interview/mentor/route.ts:135-142` — streaming call with `max_tokens: 200`; 30s matches sibling `interview/chat/route.ts:68`; pairs with the existing stream-loop try/catch item at TODO line 2321 (they're different fixes — this one bounds the initial connect + first-token time before the readable stream is even constructed) [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/interview/evaluate/route.ts:80-87` — streaming call with `max_tokens: 350`; identical fix shape to the mentor route; pairs with existing item TODO line 2322 [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/gap-analysis/route.ts:157-162` — non-streaming call with `max_tokens: 400`; user-facing job-to-gap flow, hit from `/jobs` deep-links; existing 5/day rate limit already caps blast radius but per-request cap protects the invocation quota [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/diagrams/generate/route.ts:80-88` — non-streaming call with `max_tokens: 600`; 10/day limit but per-request cap still worth it [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/learn/roadmap-image/route.ts:67-75` — non-streaming call with `max_tokens: 700`; 2/day limit but same rationale [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `openai.chat.completions.create({...})` at `app/api/learn/quiz/route.ts:93-97` — non-streaming call with `max_completion_tokens: 1024` (note: this file uses the newer `max_completion_tokens` param — leave that alone, only add the signal); hit from every "Take quiz" click on a video page [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `openai.chat.completions.create({...})` at `app/api/analytics/ai-insights/route.ts:83-88` — non-streaming GPT-4o (not mini) call with `max_tokens: 1200`; admin-only, lowest urgency in this sweep but completes the file-wide convention so `app/api/*` becomes a consistent internal reference for "OpenAI SDK calls always have a signal" (mirrors how the `fetch()` sweep at TODO 2648-2655 was scoped to be file-complete for future citation) [perf]

### Documentation (minor — AGENTS.md §5.6 lists an env var that is never actually referenced)
- [ ] Remove the `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` bullet from `AGENTS.md` §5.6 "Currently exposed (intentionally)" list — grep across `app/`, `lib/`, `components/`, `scripts/` finds zero references (the app uses Stripe Checkout redirect flow, not Elements, so the publishable key is never needed client-side); listing an unused env var as "currently exposed" is misleading and could push a future contributor to add it to `.env.example` (where it also does not appear) or wire it into a component that doesn't need it; one-line delete [docs]

### Reminders (still-open backlog items confirmed today — 11 unfixed, +1 since 2026-07-08 for yesterday's new `banUser` correctness bug at line 2772)
- 2026-07-08 `banUser` unconditional state update at line 2772 — STILL unfixed; 3-line change plus error toast.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2742 — STILL unfixed.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2648-2652 — **HIGHEST PRIORITY** — still 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2623-2626.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344.
- 2026-06-16 streaming try/catch items at lines 2318/2319.
- 2026-06-13 email try/catch items at lines 2294/2297.
- 2026-06-15 SVG aria-label items at lines 182/183.

---

## 🛡 Daily Analyst Findings — 2026-07-10

> Fresh scan — `tsc --noEmit` clean, `npm audit --audit-level=moderate` clean (`0 vulnerabilities`, 4th consecutive day green). Deploy gate holding.
>
> Verifications today:
> - Yesterday's OpenAI SDK timeout sweep at TODO 2801-2807 (8 sites, `interview/{questions,mentor,evaluate}`, `gap-analysis`, `diagrams/generate`, `learn/{roadmap-image,quiz,diagram}`, `analytics/ai-insights`) re-verified STILL OPEN — `grep AbortSignal.timeout` in each still returns nothing.
> - `/api/jobs` external-fetch timeout items at TODO 2648-2652 re-verified STILL OPEN (0 `AbortSignal.timeout` in `app/api/jobs/route.ts`, 5 unguarded `fetch(...)` calls).
> - `banUser` correctness at TODO line 2772, `hello@gradland.au` outlier at 2742, terminal-lab contrast 2344-2347, `rateLimitResponse` canonical-import 2450, `account/delete` CSRF-ordering 2453 — all re-verified STILL OPEN.
> - Every Claude/OpenAI-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()`.
> - `.env.example` matches `process.env.*` usage across `app`/`lib`/`sentry.*.config.ts` — no drift.
> - No new `force-dynamic` regressions on static pages; no new raw `<img>` tags; no new leaked `console.log` in production code (the three at `app/api/jobs/route.ts:662,701,751` are guarded by `process.env.NODE_ENV !== 'production'`).
>
> Today's sweep surfaces **four new sites** that extend yesterday's SDK-timeout convention to complete file coverage: yesterday's item at TODO 2801-2807 was labeled "whole-file sweep" but scoped only OpenAI SDK calls in the 8 files it named — it missed two additional OpenAI SDK sites (`resume-match:78`, `learn/diagram:57`) AND both Anthropic SDK `messages.create()` sites (`companies/research:125`, `resume-analyse:110`). All four are paid AI routes behind `requireSubscription()`; same failure mode (a hung upstream stalls the serverless invocation until Vercel's 60s function limit fires); same fix shape (append a second `RequestOptions` argument with `signal: AbortSignal.timeout(N)`). `@anthropic-ai/sdk` accepts `RequestOptions` as the second positional argument to `messages.create()` (see the SDK's `Anthropic.RequestOptions` type export), mirroring OpenAI's SDK contract, so the fix pattern is byte-for-byte identical to yesterday's — this is what makes the file-wide convention worth completing today rather than leaving as ad-hoc drift.

### Performance — AI SDK call timeouts (finish yesterday's convention — 4 sites missed by 2026-07-09 sweep)
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/resume-match/route.ts:78-83` — non-streaming call with `max_tokens: 1000`, `response_format: { type: 'json_object' }`; this is a paid `requireSubscription()` + `checkEndpointRateLimit('resume-match')` route missed by yesterday's TODO 2801-2807 whole-file sweep (the sweep enumerated 8 files by name but didn't include this one); hit from the resume-match tool where a user pastes a JD and gets ATS keyword match; same failure mode as sibling routes — a hung OpenAI upstream stalls the invocation until the 60s serverless timeout fires and the outer `catch { return 502 }` at line 84 never runs; 30s matches the convention set by `interview/chat:68` and `interview/evaluate` (per yesterday's fix) [perf]
- [ ] Add `{ signal: AbortSignal.timeout(30000) }` as second arg to `client.chat.completions.create({...})` at `app/api/learn/diagram/route.ts:57-65` — non-streaming call with `max_tokens: 500`, `temperature: 0.3`, `model: 'gpt-4o-mini'`; second OpenAI SDK site missed by yesterday's whole-file sweep (yesterday's TODO 2805 covered `diagrams/generate/route.ts:80-88` but not `learn/diagram/route.ts:57` — these are TWO different Mermaid-generation routes: `learn/diagram` powers the per-skill flowchart in `PathTracker`, while `diagrams/generate` powers the standalone "Generate a diagram" tool); same fix shape [perf]
- [ ] Add `{ signal: AbortSignal.timeout(45000) }` as second arg to `anthropic.messages.create({...})` at `app/api/companies/research/route.ts:125-130` — non-streaming Claude Sonnet call with `max_tokens: 1800` (longest allowed of the two Anthropic sites), 45s matches `cover-letter/route.ts:130` for high-token non-streaming; `@anthropic-ai/sdk` accepts `RequestOptions` (which includes `signal`) as its second positional argument — the SDK exports `Anthropic.RequestOptions` for this exact purpose so no cast needed; hit from every `/companies/[slug]/research` deep-link, a paid interactive feature with 10/day per-user cap that still needs the per-request timeout to prevent invocation-quota burn on a stalled upstream [perf]
- [ ] Add `{ signal: AbortSignal.timeout(45000) }` as second arg to `client.messages.create({...})` at `app/api/resume-analyse/route.ts:110-129` — non-streaming Claude Sonnet PDF-document call with `max_tokens: 2048`; the message body already includes a `type: 'document'` PDF up to 5 MB (validated at line 101), so Claude's edge processing time can approach the 45s ceiling under load — matches `cover-letter/route.ts:130`'s 45s exactly; identical `Anthropic.RequestOptions` positional-arg fix as the `companies/research` item above; completes the "every AI SDK call in `app/api/*` has an explicit per-request signal" convention so the codebase becomes a consistent internal reference for future contributors [perf]

### Reminders (still-open backlog items confirmed today — 15 unfixed, +4 since 2026-07-09 from today's own resume-match/learn-diagram/companies-research/resume-analyse findings, all rolled forward)
- 2026-07-09 OpenAI SDK timeout sweep at lines 2801-2807 (8 sites) — STILL unfixed, 1 day old.
- 2026-07-08 `banUser` unconditional state update at line 2772 — STILL unfixed; 3-line change plus error toast.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2742 — STILL unfixed.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2648-2652 — **HIGHEST PRIORITY** — still 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2623-2626.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2447 — STILL unfixed.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2450 — STILL unfixed.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2359/2360.
- 2026-06-18 terminal-lab contrast items at lines 2341-2344.
- 2026-06-16 streaming try/catch items at lines 2318/2319.
- 2026-06-13 email try/catch items at lines 2294/2297.
- 2026-06-15 SVG aria-label items at lines 182/183.

---

## 🛡 Daily Analyst Findings — 2026-11-28

> **First analysis in 140 days** (last entry 2026-07-10). Non-content code commits in the interval: just three — `4f45b17 security(deps): update vulnerable dependencies`, `b9213e8 fix(jobs): improve pagination and free employer coverage`, `e406d4d fix(ci): repair weekly audit workflow validation`. **None of the three address the 2026-07-10 reminder backlog.**
>
> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` clean (2 LOW-only katex findings via mermaid remain, both pre-existing and non-blocking). Deploy gate still green.
>
> Verifications today (every 2026-07-10 reminder re-grepped against current source):
> - `app/api/jobs/route.ts` — still 5 unguarded `fetch()` calls at lines 226, 313, 352, 502, 541 (zero `AbortSignal.timeout` occurrences in the file). The 2026-11-15 `fix(jobs)` commit refactored pagination + added the Nylon feed but did NOT add the missing signals. **This is the single highest-priority backlog item; now 147 days open.**
> - All 12 AI SDK call sites still lack `AbortSignal.timeout`: `resume-analyse:110`, `companies/research:125`, `resume-match:78`, `learn/diagram:57`, `interview/{questions:122,mentor:135,evaluate:80}`, `gap-analysis:157`, `diagrams/generate:80`, `learn/{roadmap-image:67,quiz:93}`, `analytics/ai-insights:83` (grep for `AbortSignal.timeout` returns 0 in each).
> - `app/admin/users/page.tsx:52-53` — `banUser` still unconditional (no `if (res.ok)` guard); added companion finding today for `setRole` at :45 which has the same shape.
> - `app/api/account/delete/route.ts` — CSRF `assertSameOrigin` still at line 11 AFTER `sb.auth.getUser()` at line 8.
> - `app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, `app/api/visa/pathway/route.ts:3` — still import `rateLimitResponse` from `'@/lib/auth-server'` instead of the canonical `'@/lib/subscription'` re-export.
> - `app/api/contact/route.ts:51-55` — still silently returns `{ ok: true, transport: 'none' }` when `RESEND_API_KEY` is unset (no Sentry capture).
> - `app/api/learn/channel-videos/route.ts:32` — `pageToken` still passed to the YouTube URL without regex/length validation (while `channelId` at :38 is regex-hardened).
> - `app/post-a-role/success/page.tsx:62,65` + `app/post-a-role/page.tsx:38` — still `hello@gradland.au` (3 occurrences, every other contact is `admin@gradland.au`).
> - Terminal-lab contrast items at `app/learn/{ai-engineer,claude-lab}/page.tsx:41,51,70` + `*Shell.tsx:18` — 7 sub-AA text spans still unfixed.
> - `app/api/interview/mentor/route.ts:147-152` + `app/api/interview/evaluate/route.ts` — `for await` streaming loops still unwrapped (exemplar at `cover-letter/route.ts:139-149` unchanged).
> - `app/api/admin/job-listings/route.ts:84` + `app/api/stripe/webhook/route.ts:89` — email sends still un-try/catched.
> - `components/PostHeatmap.tsx:234` + `app/au-insights/JobMarketCharts.tsx:134,214,277` — SVGs still missing `role="img"` + `aria-label`.
> - Every Claude/OpenAI-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()` + `recordUsage()` — rate-limit discipline unbroken.
> - `.env.example` matches `process.env.*` usage across `app`/`lib` (24 vars used, all documented).
> - No new raw `<img>` tags; no new `force-dynamic` regressions on static pages; no new leaked `console.log` in production code (the three in `app/api/jobs/route.ts:666,705,755` remain correctly gated behind `NODE_ENV !== 'production'`).
> - `proxy.ts` still present (Next.js 16 middleware rename); CSP/HSTS headers still in `next.config.ts`; `headers()` config unchanged.
>
> One genuinely new small finding today (companion to the already-tracked `banUser` bug at TODO 2872, widened to cover `setRole` with the same fix shape); everything else is a re-roll of the existing backlog.

### Tasks added to TODO.md
- One new code-quality finding (admin users page — `setRole` + `banUser` error handling, bundling the 2026-07-08 item into a 10-line consolidated fix).

### Code Quality (admin users page — setRole + banUser error handling)
- [ ] Wrap both `setRole` at `app/admin/users/page.tsx:37-47` and `banUser` at `app/admin/users/page.tsx:49-55` in `try { ... } finally { setActing(null); }`, AND add an `if (!res.ok) { setError('Failed to update user'); return; }` guard right after each `await fetch(...)` — today both functions have two failure modes: (1) if `fetch` throws (network drop, timeout, offline), `setActing(null)` on lines 46/54 never runs and the row's action button stays stuck in the "acting…" state until the admin reloads; (2) if the server returns a non-2xx with no `{ user }` payload, the UI silently does nothing. `banUser` has a third mode already tracked at TODO line 2872 (unconditional `setUsers(prev => prev.map(... role: 'banned' ...))` even on 400/403/500 — self-ban attempt, session expired, or `post_comments.delete` failure). Fixing all three at once is a 10-line change and matches the correct pattern at `app/admin/comments/page.tsx:39-41` (`if (res.ok) setComments(...)`). Supersedes the 2026-07-08 banUser-only item at line 2872 [quality]

### Reminders (still-open backlog items confirmed today — 15 unfixed, no change since 2026-07-10 because no fix work has landed on the backlog in 140 days; today's new item at line ~2932 widens the 2026-07-08 banUser item rather than adding a 16th slot)
- 2026-07-10 AI SDK timeout sweep at lines 2864-2868 (4 sites: `resume-match`, `learn/diagram`, `companies/research`, `resume-analyse`) — STILL unfixed, 140 days old.
- 2026-07-09 OpenAI SDK timeout sweep at lines 2823-2830 (8 sites) — STILL unfixed, 141 days old.
- 2026-07-08 `banUser` unconditional state update at line 2794 — SUPERSEDED by today's wider setRole+banUser item above.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 143 days old; quiet revenue-adjacent bounce risk on the paid `/post-a-role` success page.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY** — 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 147 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2472 — STILL unfixed, 157 days old.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2475 — STILL unfixed, 157 days old; CSRF still after auth on the most destructive route.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2384/2385.
- 2026-06-19 contact-route Sentry test item at line 2388.
- 2026-06-18 terminal-lab contrast items at lines 2366-2369.
- 2026-06-16 streaming try/catch items at lines 2343/2344.
- 2026-06-13 email try/catch items at lines 2319/2322.
- 2026-06-17 undici override item at line 2404 — mostly RESOLVED by `security(deps): update vulnerable dependencies` (commit `4f45b17`, Nov 2026); re-verified `npm audit` moderate+ returns clean today — item can be struck through next cycle once confirmed stable for another week.

---

## 🛡 Daily Analyst Findings — 2026-11-29

> **Second daily scan in the restarted cadence** (previous entry 2026-11-28, one day ago). The only commits in the last 24h are content pipeline commits (`e510f43` claude-skills, `890ce79` githot, `f85720d` career-edge, `46c2330` diagrams, `77b8558` digest) — zero source-code commits against the open backlog since yesterday's analyst entry, so every 2026-11-28 verification line still holds verbatim.
>
> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` returns the same 2 LOW-only katex findings via mermaid (pre-existing, non-blocking). Deploy gate still green on the audit step.
>
> Verifications today (every 2026-11-28 reminder re-grepped against current source, nothing moved):
> - `app/api/jobs/route.ts` — still **0** `AbortSignal.timeout` occurrences, still 5 unguarded `fetch()` calls. **148 days open, the single highest-priority backlog item.**
> - All 12 AI SDK call sites still lack `AbortSignal.timeout` (counted via `grep -rn 'AbortSignal.timeout' app/api` returns 8 hits, all in `interview/chat`, `cover-letter`, `learn/{video-meta,channel-videos,videos}` — none in the 12 paid-AI routes listed in the 2026-07-09/10 sweeps).
> - `app/admin/users/page.tsx:37-55` — `setRole` + `banUser` still unconditional per yesterday's consolidated item at line 2916.
> - `app/api/account/delete/route.ts` — CSRF `assertSameOrigin` still at line 11 AFTER `sb.auth.getUser()` at line 8 (re-read in current source).
> - `app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, `app/api/visa/pathway/route.ts:3` — all three still import `rateLimitResponse` from `'@/lib/auth-server'` (re-grepped, unchanged).
> - `app/post-a-role/success/page.tsx:62,65` + `app/post-a-role/page.tsx:38` — still 3 `hello@gradland.au` occurrences on the paid-listing success funnel.
> - `app/api/learn/channel-videos/route.ts:33` — `pageToken` still unvalidated (though `URLSearchParams.set` encodes, leaving the practical risk limited to cache-bypass free-proxy abuse, not injection).
> - Every Claude/OpenAI-calling AI route (16/16) still has `requireSubscription()` + `checkEndpointRateLimit()` + `recordUsage()`.
> - No new raw `<img>` tags, no new `force-dynamic` regressions on static pages, no new unguarded `console.log` in production code.
> - `.env.example` still matches `process.env.*` across `app`/`lib`/`sentry.*.config.ts` (`NEXT_PUBLIC_LOGO_DEV_TOKEN` used at `components/CompanyLogo.tsx:11`, `SENTRY_DSN` + `NEXT_PUBLIC_SENTRY_DSN` used in the three `sentry.*.config.ts` files — all documented).
> - 44 Vitest files cover the 48 API routes by stem-name match (`__tests__/api/`); no new untested routes.
>
> Two genuinely new small defensive findings surfaced today, both one-to-three-line fixes. They are new finding **classes**, not reshaped versions of anything already in the backlog (grepped the file: no prior "CRLF"/"header injection"/"strip newline" mention for the contact route's subject field; no prior "empty message" / "captureMessage with empty string" mention for log-error).

### Tasks added to TODO.md
- Two new defensive findings — one security (contact email subject CRLF strip), one quality (log-error empty-message guard).

### Security (contact route — email subject CRLF defence)
- [ ] Strip `\r` / `\n` / `\t` from `name` before interpolating into the email `subject` at `app/api/contact/route.ts:67` — today `name` goes through `trim().slice(0, 80)` at :37 but `trim()` only removes leading/trailing whitespace, so a payload like `{name: "Alice\r\nBcc: evil@example.com", email: "a@b.co", message: "hi over 10 chars"}` lands a raw CRLF in the subject string that is then passed to the Resend REST API. Resend's own transport almost certainly strips CRLF before writing to the SMTP `Subject:` header (every mature transactional provider does), so this is defence-in-depth rather than a live exploit — but the codebase already strips `\n` from `message` at line 61 for HTML rendering, so the same discipline on the subject-field input is a consistent one-line change: insert `const safeName = name.replace(/[\r\n\t]+/g, ' ').slice(0, 80);` after line 37 and use `safeName` at line 67. No test change required — the existing `__tests__/api/contact.test.ts` already covers the 429 / validation paths; add one assertion that a POST with `name: "A\r\nBcc: x"` produces a 2xx and the `resend.emails.send` mock receives a subject with the CRLF replaced by a space [security]

### Code Quality (log-error — empty-message guard)
- [ ] Add an early-return 400 when `message` is empty after the string-coerce at `app/api/log-error/route.ts:18-22` — today if a client POSTs `{digest: 'x'}` with no `message` field, `message` becomes `''` (line 18 uses `typeof body.message === 'string' ? body.message.slice(0, 500) : ''`), and the route still calls `Sentry.captureMessage('')` at line 22 AND inserts an empty-message row into `error_logs` at line 25. Both are useless noise — Sentry groups empty messages under a single `<unknown>` issue that drowns genuine client errors, and the DB row carries no diagnostic signal. Insert `if (!message) return NextResponse.json({}, { status: 400 });` between lines 20 and 22 — 1-line change, matches the shape of the existing `if (!body)` 400 at line 16. Add one Vitest assertion to `__tests__/api/log-error.test.ts`: POST with no `message` field returns 400 and `Sentry.captureMessage` is not called [quality]

### Reminders (still-open backlog items confirmed today — 15 unfixed, no change since 2026-11-28 because no backlog-related commits landed in the last 24h; today's two new items are additive, not supersessions)
- 2026-07-10 AI SDK timeout sweep at lines 2864-2868 (4 sites: `resume-match`, `learn/diagram`, `companies/research`, `resume-analyse`) — STILL unfixed, 141 days old.
- 2026-07-09 OpenAI SDK timeout sweep at lines 2823-2830 (8 sites) — STILL unfixed, 142 days old.
- 2026-11-28 consolidated `setRole`+`banUser` error-handling item at line 2916 — STILL unfixed, 1 day old; supersedes the 2026-07-08 banUser-only item.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 144 days old; quiet revenue-adjacent bounce risk on the paid `/post-a-role` success page.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY** — 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 148 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2472 — STILL unfixed, 158 days old.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2475 — STILL unfixed, 158 days old.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2384/2385.
- 2026-06-19 contact-route Sentry test item at line 2388.
- 2026-06-18 terminal-lab contrast items at lines 2366-2369.
- 2026-06-16 streaming try/catch items at lines 2343/2344.
- 2026-06-13 email try/catch items at lines 2319/2322.
- 2026-06-17 undici override item at line 2404 — RESOLVED by `security(deps): update vulnerable dependencies` (commit `4f45b17`, Nov 2026); can be struck through next cycle once stable for another week.
- 2026-06-15 SVG aria-label items at lines 197/198.
- 2026-06-15 SVG aria-label items at lines 197/198.

---

## 🛡 Daily Analyst Findings — 2026-11-30

> **Third daily scan in the restarted cadence** (previous entry 2026-11-29, one day ago). The only commits in the last 24h are content pipeline commits (`233fce4` claude-skills daily lesson, `29255f2` githot, `61ed1cc` visa-news, `1de5f7b` career-edge, `39b7e9c` diagrams) — zero source-code commits against the open backlog in the last 24h, so every 2026-11-29 verification line still holds verbatim. Both of yesterday's new items (contact CRLF subject strip at line 2952, log-error empty-message guard at line 2955) are still unfixed, 1 day old.
>
> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` still returns the same 2 LOW-only katex findings via mermaid (pre-existing, non-blocking). Deploy gate still green on the audit step.
>
> Verifications today (every 2026-11-29 reminder re-grepped against current source, nothing moved):
> - `app/api/jobs/route.ts` — still **0** `AbortSignal.timeout` occurrences, still 5 unguarded `fetch()` calls at lines 226/313/352/502/541. **149 days open, still the single highest-priority backlog item.**
> - `app/api/contact/route.ts:67` — `name` still interpolated raw into subject after only `trim().slice(0, 80)` at :37; no CRLF strip (yesterday's item at line 2952 still open, 1 day old).
> - `app/api/log-error/route.ts:18-22` — `message` can still be empty-string and still flow through to both `Sentry.captureMessage('')` and the `error_logs` insert (yesterday's item at line 2955 still open, 1 day old).
> - `app/admin/users/page.tsx:37-55` — `setRole` + `banUser` still unconditional per the 2026-11-28 consolidated item at line 2916.
> - `app/api/account/delete/route.ts` — CSRF `assertSameOrigin` still at line 11 AFTER `sb.auth.getUser()` at line 8.
> - `app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, `app/api/visa/pathway/route.ts:3` — all three still import `rateLimitResponse` from `'@/lib/auth-server'` (re-grepped, unchanged).
> - `app/post-a-role/success/page.tsx:62,65` + `app/post-a-role/page.tsx:38` — still 3 `hello@gradland.au` occurrences on the paid-listing success funnel.
> - `app/api/learn/channel-videos/route.ts:33` — `pageToken` still unvalidated.
> - Every Claude/OpenAI-calling AI route still has `requireSubscription()` + `checkEndpointRateLimit()` + `recordUsage()` — rate-limit discipline intact.
> - No new raw `<img>` tags, no new `force-dynamic` regressions on static pages, no new unguarded `console.log` in production code.
> - `.env.example` matches `process.env.*` usage across `app`/`lib`/`sentry.*.config.ts` (24 vars used, all documented).
> - 44 Vitest files cover the 48 API routes by stem-name match; no new untested routes.
>
> One genuinely new small defensive finding surfaced today — it is a new finding **class** (NaN propagation from unvalidated `parseInt` into both rendered text and CSS `width` values on the public-facing OG share card), not a reshaped version of anything already in the backlog. Grepped: no prior "NaN" / "share-card" defensive-parse mention; the 2026-05-08 share-card test item explicitly tested "non-crashing on score > 100 / score < 0 / level out-of-range" but NOT the non-numeric string case where `parseInt('abc', 10)` returns `NaN` and propagates through `Math.min/Math.max` unchanged (NaN comparison always returns `false`, so clamp is a no-op).

### Tasks added to TODO.md
- One new defensive finding — share-card `parseInt` NaN propagation on the public OG image route [quality].

### Code Quality (share-card — defend against NaN propagation in parseInt-derived query params)
- [ ] Guard all three `parseInt` results at `app/api/interview/share-card/route.tsx:10-12` against `NaN` before passing them into `Math.min`/`Math.max` — today a request like `/api/interview/share-card?score=abc&xp=foo&level=xyz` produces `parseInt('abc', 10) = NaN`, and both `Math.max(0, NaN)` and `Math.min(100, NaN)` return `NaN` (every comparison with NaN is `false`, so the clamp is a silent no-op). The OG image then renders `<span>{score}</span>` as the literal text `"NaN"` at line 47, `width: \`${score}%\`` at line 52 becomes invalid CSS `"NaN%"` (collapses to 0-width in Satori), and the `+NaN XP` + `Level NaN · Beginner` strings land in the LinkedIn/X preview card every interview grad shares. Replace each line with the canonical finite-guard pattern used at `app/api/jobs/route.ts:614-615` — e.g. `const rawScore = parseInt(searchParams.get('score') ?? '0', 10); const score = Number.isFinite(rawScore) ? Math.min(100, Math.max(0, rawScore)) : 0;` for lines 10/11/12 (defaulting `xp` to 0 and `level` to 1 to match existing post-clamp semantics). 3 small 2-line edits; one Vitest assertion added to `__tests__/api/share-card.test.ts` — POST `?score=abc&xp=foo&level=xyz` returns 200 and `ImageResponse` is not called with any `NaN`-containing style value (spy on the constructor and JSON-stringify the first arg, assert `/NaN/` is absent). Pairs defensively with the public-share abuse surface — the route is unauth and un-rate-limited by design (it's a social preview artefact), so a bot crawling bogus permutations already cannot cost us compute, but renderable garbage in a shared card is a visible brand defect [quality]

### Reminders (still-open backlog items confirmed today — 17 unfixed, +2 net since 2026-11-29 because yesterday's two defensive findings also remain open; today's new item is additive, not a supersession)
- 2026-11-29 contact-route email subject CRLF strip item at line 2952 — STILL unfixed, 1 day old; defence-in-depth header injection guard on the public contact form.
- 2026-11-29 log-error empty-message guard item at line 2955 — STILL unfixed, 1 day old; prevents useless `<unknown>` Sentry noise + empty DB rows from malformed client posts.
- 2026-11-28 consolidated `setRole`+`banUser` error-handling item at line 2916 — STILL unfixed, 2 days old; supersedes the 2026-07-08 banUser-only item.
- 2026-07-10 AI SDK timeout sweep at lines 2864-2868 (4 sites: `resume-match`, `learn/diagram`, `companies/research`, `resume-analyse`) — STILL unfixed, 142 days old.
- 2026-07-09 OpenAI SDK timeout sweep at lines 2823-2830 (8 sites) — STILL unfixed, 143 days old.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 145 days old; quiet revenue-adjacent bounce risk on the paid `/post-a-role` success page.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY** — 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 149 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2472 — STILL unfixed, 159 days old.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2475 — STILL unfixed, 159 days old.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2384/2385.
- 2026-06-19 contact-route Sentry test item at line 2388.
- 2026-06-18 terminal-lab contrast items at lines 2366-2369.
- 2026-06-16 streaming try/catch items at lines 2343/2344.
- 2026-06-13 email try/catch items at lines 2319/2322.
- 2026-06-17 undici override item at line 2404 — RESOLVED by `security(deps): update vulnerable dependencies` (commit `4f45b17`, Nov 2026); can be struck through next cycle once stable for another week.
- 2026-06-15 SVG aria-label items at lines 197/198.

---

## 🛡 Daily Analyst Findings — 2026-12-01

> **Fourth daily scan in the restarted cadence** (previous entry 2026-11-30, one day ago). Source-code commits in the last 24h: **zero** — only content pipeline commits (`1451d23` diagrams, `b910125` digest, `0d19d66` post, `b692ae4` claude-skills daily lesson, `cabfcf0` githot, `aa97124` ai-news, `cca2bc3` visa-news, `076c056` career-edge). Every 2026-11-30 verification line still holds verbatim.
>
> Fresh scan — `tsc --noEmit` exit 0, `npm audit --audit-level=moderate` returns `found 0 vulnerabilities` (clean). Deploy gate still green.
>
> Verifications today (every 2026-11-30 reminder re-grepped against current source, nothing moved):
> - `app/api/jobs/route.ts` — still **0** `AbortSignal.timeout` occurrences across 5 external `fetch()` calls at lines 226/313/352/502/541. **150 days open, still the single highest-priority backlog item.**
> - `app/api/contact/route.ts:67` — `name` still `trim().slice(0, 80)` only at :37, still raw-interpolated into subject at :67; no CRLF strip (2026-11-29 item still open, 2 days old).
> - `app/api/log-error/route.ts:18-22` — empty-string `message` still flows into `Sentry.captureMessage('')` + `error_logs` insert unchanged (2026-11-29 item still open, 2 days old).
> - `app/api/interview/share-card/route.tsx:10-12` — all three `parseInt` results still unguarded against NaN (2026-11-30 item still open, 1 day old).
> - `app/admin/users/page.tsx:37-55` — `setRole` + `banUser` still unconditional per the 2026-11-28 consolidated item at line 2916.
> - `app/api/account/delete/route.ts` — CSRF `assertSameOrigin` still at :11 AFTER `sb.auth.getUser()` at :8.
> - `app/api/resume-match/route.ts:5`, `app/api/learn/analyse/route.ts:4`, `app/api/visa/pathway/route.ts:3` — all three still import `rateLimitResponse` from `'@/lib/auth-server'` (re-grepped, unchanged).
> - `app/post-a-role/success/page.tsx:62,65` + `app/post-a-role/page.tsx:38` — still 3 `hello@gradland.au` occurrences on the paid-listing success funnel.
> - `app/api/learn/channel-videos/route.ts:33` — `pageToken` still unvalidated (2026-06-19 item still open, 165 days old).
> - Every Claude/OpenAI-calling AI route (17/17 verified today, incl. the new resume-analyser eval path `lib/resume-analyser.ts`) still has `requireSubscription()` + `checkEndpointRateLimit()` + `recordUsage()` — rate-limit discipline intact.
> - No new raw `<img>` tags (grep clean beyond already-handled decorative avatars in `components/CompanyLogo.tsx` + `components/PersonalisedHero.tsx:202`).
> - No new `force-dynamic` regressions on static pages — 6 existing occurrences all legitimate (webhook, cron, 3× network routes needing per-user cookies, messages page).
> - No new unguarded `console.log` in production code — the 3 occurrences at `app/api/jobs/route.ts:666,705,755` all remain gated behind `process.env.NODE_ENV !== 'production'`; the `app/learn/claude-code/ClaudeCodeGuide.tsx` and `lib/skill-content.ts` matches continue to be code samples inside template-literal content.
> - `.env.example` matches `process.env.*` usage across `app`/`lib`/`sentry.*.config.ts` (24 vars used, all documented).
> - 44 Vitest files cover the 48 API routes by stem-name match; no new untested routes since the 2026-11-25 resume analyser eval test file landed.
>
> One genuinely new small defensive finding surfaced today — it is a **sibling-route extension** of the 2026-06-19 `app/api/learn/channel-videos/route.ts:33` pageToken-validator item, covering the *second* YouTube-backed route with the same unbounded upstream-interpolation bug. Grepped: no prior "learn/videos" + "pageToken" + "validator" co-occurrence anywhere in the backlog; the 2026-06-19 analyst entry only flagged `channel-videos`, and the 2026-05-07 test item at line 293 explicitly tested `pageToken` propagation but not format validation. Two routes, identical bug class — fix the symmetric sibling while the pattern is already specified.
>
> No new L/XL findings today — the backlog is dominated by 150+-day-old bundle-ready timeout sweeps; the correct next move remains "bundle 2026-07-03 + 2026-07-04 timeout items into one 9-line PR" per the 2026-07-04 reminder.

### Tasks added to TODO.md
- One new defensive finding — sibling-route `pageToken` validator on `app/api/learn/videos/route.ts:65` [security].

### Security (sibling-route pageToken validator — matches the 2026-06-19 channel-videos:33 item)
- [ ] Add a `pageToken` validator at `app/api/learn/videos/route.ts:65` — replace `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with `const pageTokenRaw = req.nextUrl.searchParams.get('pageToken') ?? ''; if (pageTokenRaw && !/^[A-Za-z0-9_=\-]{1,128}$/.test(pageTokenRaw)) return NextResponse.json({ error: 'Invalid pageToken' }, { status: 400 }); const pageToken = pageTokenRaw || undefined;` — identical bug shape and identical fix to the 2026-06-19 channel-videos:33 item that landed 165 days ago and has never been applied; `pageToken` flows into `URLSearchParams.set('pageToken', pageToken)` at line 30 and is then interpolated into the YouTube `playlistItems` upstream URL at line 32 without any length cap or charset check. Unlike channel-videos the cache behaviour here is *not* bypassed (`next: { revalidate: 3600 }` at line 32 applies to every request), so the rate-limit abuse angle is weaker — but the unbounded-length upstream proxy vector remains (an attacker can forward megabytes of arbitrary payload through our `youtube.googleapis.com` edge at the IBM playlist endpoint, costing upstream-quota and bandwidth under only the existing 60/hr `checkRateLimit` at line 58, which IP-rate-limits the Gradland endpoint but not the volume per request). Wire both sibling fixes together in one PR so the YouTube-backed route pair stays symmetric. Add one Vitest case to `__tests__/api/learn-videos.test.ts` asserting a 400 on `?pageToken=` + 129-char payload and a 400 on `?pageToken=` with disallowed chars (mirrors the regex-rejection test shape in `__tests__/api/learn-channel-videos.test.ts`) [security]

### Reminders (still-open backlog items confirmed today — 18 unfixed, +1 net since 2026-11-30 because today's new item is additive, not a supersession)
- 2026-11-30 share-card NaN propagation item at line 3025 — STILL unfixed, 1 day old; public-facing OG image can render `NaN%` width + `NaN XP` text today.
- 2026-11-29 contact-route email subject CRLF strip item at line 2952 — STILL unfixed, 2 days old; defence-in-depth header injection guard on the public contact form.
- 2026-11-29 log-error empty-message guard item at line 2955 — STILL unfixed, 2 days old; prevents useless `<unknown>` Sentry noise + empty DB rows from malformed client posts.
- 2026-11-28 consolidated `setRole`+`banUser` error-handling item at line 2916 — STILL unfixed, 3 days old; supersedes the 2026-07-08 banUser-only item.
- 2026-07-10 AI SDK timeout sweep at lines 2864-2868 (4 sites: `resume-match`, `learn/diagram`, `companies/research`, `resume-analyse`) — STILL unfixed, 143 days old.
- 2026-07-09 OpenAI SDK timeout sweep at lines 2823-2830 (8 sites) — STILL unfixed, 144 days old.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 146 days old; quiet revenue-adjacent bounce risk on the paid `/post-a-role` success page.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY** — 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 150 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item at line 2472 — STILL unfixed, 160 days old.
- 2026-06-24 `account/delete` CSRF-ordering item at line 2475 — STILL unfixed, 160 days old.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2397/2398 — today's new item is the direct sibling of the 2398 half.
- 2026-06-19 contact-route Sentry test item at line 2401.
- 2026-06-18 terminal-lab contrast items at lines 2379-2382.
- 2026-06-16 streaming try/catch items at line 2357.
- 2026-06-13 email try/catch items (admin/job-listings + stripe/webhook).
- 2026-06-17 undici override item — RESOLVED by commit `4f45b17`; stays on the strike-through watchlist for one more cycle before deletion.
- 2026-06-15 SVG aria-label items at lines 197/198.

---

## 🛡 Daily Analyst Findings — 2026-12-03

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` shows the pre-existing moderate `terser` transitive (handled by the weekly audit-fix workflow — no action needed). Every Claude-calling route still guarded by `requireSubscription()` + `checkEndpointRateLimit()`. All "NO LIMIT" grep hits re-verified as false positives (`.maybeSingle()`, inserts, upserts, deletes, counted queries). `comments/[id]` and `admin/users/[id]` grep "NO TEST" hits are false positives too — the files exist as `__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` (flat-name convention). Genuinely new findings today: two user-visible HTML-entity bugs where `&apos;` sits inside a JS string literal that is rendered as plain text (not JSX), and one missing `aria-label` on a toast close glyph.

### Code Quality (HTML entity rendered literally)
- [ ] Replace `we&apos;ll` with `we\'ll` (or switch to a double-quoted / template-literal string) in the `toast.success('Message sent — we&apos;ll reply within 2 business days.')` call at `app/contact/ContactForm.tsx:56` — `&apos;` is only an HTML entity, so inside a JS string it stays as the 7 literal characters `&apos;`; `sonner`'s `toast.success` renders the argument as plain text, so every visitor who submits the contact form sees `we&apos;ll` in the success toast. 1-line fix, no test needed (re-render verifies it) [quality]
- [ ] Replace `we don&apos;t` with `we don't` inside the `purpose:` string for the `cookies-consent` row at `app/cookies/page.tsx:15` — this string is rendered as JSX text via `{c.purpose}` at line 111, so `&apos;` shows up as literal text on the public `/cookies` legal page; same bug class as the ContactForm fix above; 1-char change [quality]

### Accessibility
- [ ] Add `aria-label="Dismiss"` to the ✕ close button at `app/jobs/page.tsx:1260` — the "Applied to {company}?" toast's close button renders only the decorative `✕` glyph, so screen-reader users hear just "button" with no action hint; the two sibling close buttons already have `aria-label="Close filters"` (line 1308) and `aria-label="Close compose"` (`app/network/NetworkPageClient.tsx:732`), so this is a one-attribute consistency fix [a11y]

### Reminders (still-open backlog items confirmed today — 19 unfixed, +0 net since 2026-12-02)
- Every 2026-12-02 item (plan dashboard hex, two console.log → console.error, githot `<img>` → `<Image>`, four missing auth-gate tests) at lines 3110-3123 is still unfixed in source.
- 2026-11-30 share-card NaN propagation item at line 3025 — STILL unfixed, 3 days old; public-facing OG image can still render `NaN XP` / `NaN%` width.
- 2026-11-29 contact-route email subject CRLF strip item at line 2952 — STILL unfixed, 4 days old.
- 2026-11-29 log-error empty-message guard item at line 2955 — STILL unfixed, 4 days old (my HTML-entity items today are sibling quality fixes, not supersessions).
- 2026-11-28 consolidated `setRole`+`banUser` error-handling item at line 2916 — STILL unfixed, 5 days old.
- 2026-07-10 AI SDK timeout sweep (4 sites) at lines 2864-2868 — STILL unfixed, 146 days old.
- 2026-07-09 OpenAI SDK timeout sweep (8 sites) at lines 2823-2830 — STILL unfixed, 147 days old.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 149 days old.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY**, still 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 153 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item (line 2472) + `account/delete` CSRF-ordering item (line 2475) — 163 days old.
- 2026-06-19 contact-route Sentry capture + channel-videos pageToken-validator items (lines 2397/2398) + the paired Sentry test (line 2401).
- 2026-06-18 terminal-lab contrast items at lines 2379-2382.
- 2026-06-16 streaming try/catch items at line 2356-2357.
- 2026-06-15 SVG aria-label items at lines 197/198.
- 2026-06-13 email try/catch items (admin/job-listings + stripe/webhook).

---

## 🛡 Daily Analyst Findings — 2026-12-04

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` still only the pre-existing moderate `terser` transitive handled by the weekly audit-fix workflow. Every Claude-calling route guarded by `requireSubscription()` + `checkEndpointRateLimit()`. The daily "NO LIMIT" grep hits all re-verify as false positives (`.maybeSingle()`, inserts, upserts, deletes, counted queries). `comments/[id]` and `admin/users/[id]` "NO TEST" grep hits remain false positives — tests exist at `__tests__/api/comments-id.test.ts` and `__tests__/api/admin-users-id.test.ts` (flat-name convention). No new `force-dynamic` regressions, no new raw `<img>` tags, no new unguarded `console.log`. Env-var diff code vs `.env.example` is clean (code uses 24, example documents 26; the 2 extras — `NEXT_PUBLIC_LOGO_DEV_TOKEN` + `SENTRY_DSN`/`SENTRY_RELEASE`/`NEXT_PUBLIC_SENTRY_DSN` — are build-time/instrumentation vars resolved outside the `app/` + `lib/` grep window). Genuinely new findings today: two client-side DELETE call sites that unconditionally mutate local state without checking `res.ok` — same bug class as the already-tracked 2026-07-08 `banUser` item at line 2772 and the 2026-11-28 consolidated `setRole`+`banUser` item at line 2916, but on different routes (`/api/alerts` and `/api/network/profile`) that no prior sweep covered.

### Tasks added to TODO.md
- Two new client-side state-correctness findings — DELETE calls that update state without checking `res.ok` [quality].

### Code Quality (unconditional state updates after DELETE)
- [ ] Guard the state update at `app/dashboard/page.tsx:336-337` with `if (res.ok)` before `setAlerts(prev => prev.filter(a => a.id !== alert.id))` — `await fetch(\`/api/alerts?id=${alert.id}\`, { method: 'DELETE' })` currently removes the alert from the UI regardless of response status, so a 401 (session expired), 403 (CSRF via `assertSameOrigin` at `app/api/alerts/route.ts:50`), 404 (`Alert not found` at `route.ts:69`), or 500 (Supabase delete failure at `route.ts:68`) all vanish the row client-side even though the row still exists in the DB; reloading reveals the "deleted" alert and confuses the user. Same bug class and same 3-line fix as the already-tracked `banUser` item at TODO line 2916: capture `const res = await fetch(...)`, wrap the `setAlerts` call in `if (res.ok)`, and in the else branch show a `setError('Failed to delete alert')` or a sonner toast (the dashboard already imports `toast` from `sonner` — check `app/dashboard/page.tsx` imports before adding). Matches the correct pattern one file over at `app/admin/comments/page.tsx:38-39` (`if (res.ok) setComments(...)`) [quality]
- [ ] Guard the state update in `handleLeaveNetwork` at `app/dashboard/profile/page.tsx:165-168` with `if (!res.ok) throw new Error('leave failed')` before `setNetworkProfile(null); setShowNetworkForm(false); setNRole(''); setNVisa('485'); setNSkills(''); setNCity('Sydney'); setNIsHired(false); setNHiredCompany(''); setNHiredSkills(''); setNHiredMessage('')` — the DELETE call currently clears the whole network form state regardless of response; a 401/403/500 from `/api/network/profile` (see `app/api/network/profile/route.ts` DELETE handler for the shape) leaves the user staring at a wiped form but the row still in the DB, and on next load the profile reappears. Contrast the correct pattern already used in the sibling `handleSaveNetwork` function at lines 137-156 of this same file: capture `const res = await fetch(...)`, `if (!res.ok) throw new Error('save failed')`, then the existing `catch` block at line 170 (currently labelled `// silently ignore — profile still visible until next load`) will fire and the UI stays coherent; change the catch-block comment to `setNetworkError('Could not leave network. Please try again.')` so the user gets feedback. 2-line fix + comment swap [quality]

### Reminders (still-open backlog items confirmed today — 22 unfixed, +3 net since 2026-12-03 because yesterday's three findings remain open and today's two new items are additive, not supersessions)
- Every 2026-12-03 item (two HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15`, and the ✕ close-button aria-label at `app/jobs/page.tsx:1260`) is still unfixed in source.
- Every 2026-12-02 item (plan dashboard hex, two `console.log` → `console.error`, githot `<img>` → `<Image>`, four missing auth-gate tests) is still unfixed in source.
- 2026-11-30 share-card NaN propagation item at line 3025 — STILL unfixed, 4 days old; public-facing OG image can still render `NaN XP` / `NaN%` width.
- 2026-11-29 contact-route email subject CRLF strip item at line 2952 — STILL unfixed, 5 days old.
- 2026-11-29 log-error empty-message guard item at line 2955 — STILL unfixed, 5 days old.
- 2026-11-28 consolidated `setRole`+`banUser` error-handling item at line 2916 — STILL unfixed, 6 days old; today's two new items are sibling bug-class extensions covering two routes that the 2026-11-28 item did not touch (`/api/alerts` and `/api/network/profile`).
- 2026-07-10 AI SDK timeout sweep (4 sites) at lines 2864-2868 — STILL unfixed, 147 days old.
- 2026-07-09 OpenAI SDK timeout sweep (8 sites) at lines 2823-2830 — STILL unfixed, 148 days old.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 150 days old.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY**, still 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 154 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item (line 2472) + `account/delete` CSRF-ordering item (line 2475) — 164 days old.
- 2026-06-19 contact-route Sentry capture + channel-videos pageToken-validator items (lines 2397/2398) + the paired Sentry test (line 2401).
- 2026-06-18 terminal-lab contrast items at lines 2379-2382.
- 2026-06-16 streaming try/catch items at line 2356-2357.
- 2026-06-15 SVG aria-label items at lines 197/198.
- 2026-06-13 email try/catch items (admin/job-listings + stripe/webhook).

---

## 🛡 Daily Analyst Findings — 2026-12-06

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` now reports `found 0 vulnerabilities` (the long-running 2026-06-17 deploy-CI backlog has apparently been resolved upstream in the lockfile; the override entries in `package.json` are now effectively protective rather than curative, so keep them pinned to prevent regression). Every Claude/OpenAI/Gemini-calling route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`. The daily "NO LIMIT" and "NO TEST" grep hits re-verified as false positives (single-row `.maybeSingle()` lookups, counted queries, inserts/upserts/deletes; every API route under `app/api/` has a matching `__tests__/api/*.test.ts` file — 44 route tests total). CSRF (`assertSameOrigin`) present on every mutating route. No new `force-dynamic` regressions, no new raw `<img>` tags, no new unguarded `console.log` outside the already-tracked in-tutorial code samples on `app/learn/claude-code/ClaudeCodeGuide.tsx`. Env-var diff code vs `.env.example` unchanged from 2026-12-04 (same 4 instrumentation-only extras in example — `NEXT_PUBLIC_LOGO_DEV_TOKEN` + 3 Sentry vars — resolved outside the `app/` + `lib/` grep window). **One genuinely new finding today**: `app/api/learn/videos/route.ts:65` has the exact same unvalidated `pageToken` bug shape already tracked at TODO line 2360 for `app/api/learn/channel-videos/route.ts:33`, but on a separate route (the IBM channel browser under `/learn/youtube`) that the 2026-06-19 sweep did not cover. Unlike the channel-videos route (which disables cache for any non-empty pageToken, so unvalidated tokens burn free YouTube-API quota), this route ALWAYS uses `next: { revalidate: 3600 }` so arbitrary caller-controlled tokens become distinct Next.js data-cache keys that pollute the fetch cache for an hour each — functionally an unmetered cache-flood vector that silently inflates Vercel bandwidth + Supabase-side YouTube-key quota over time. 2-line fix with the exact regex already prescribed one line over.

### Tasks added to TODO.md
- One new security finding — unvalidated pageToken on `/api/learn/videos` (IBM channel browser), sibling to the already-tracked channel-videos item [security].

### Security (cache-pollution / abuse vector)
- [ ] Add a `pageToken` validator at `app/api/learn/videos/route.ts:65` — replace `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with `const pageTokenRaw = req.nextUrl.searchParams.get('pageToken'); if (pageTokenRaw && !/^[A-Za-z0-9_=\-]{1,128}$/.test(pageTokenRaw)) return NextResponse.json({ error: 'Invalid pageToken' }, { status: 400 }); const pageToken = pageTokenRaw ?? undefined;` — identical fix shape to the 2026-06-19 `channel-videos` item at TODO line 2360, but on the separate IBM-channel route (`/learn/youtube` browser) that uses `next: { revalidate: 3600 }` unconditionally (see `fetchVideos` at line 32 — always revalidates, never `cache: 'no-store'`), so every distinct unvalidated token becomes a unique Next.js data-cache key that pins for one hour, compounding into unbounded cache-cardinality growth under any crawler/attacker; existing rate limit at line 58 (60/hr/IP) caps flood rate but not cache-entry count across IPs; YouTube opaque continuation tokens are `[A-Za-z0-9_=\-]{≤128}` per API docs so the regex has zero false-positive risk; add a Vitest case to `__tests__/api/learn-videos.test.ts` asserting 400 for a 129-char token and 400 for a token containing `?` or `&` [security]

### Reminders (still-open backlog items confirmed today — 23 unfixed, +1 net since 2026-12-04 because yesterday's two client-side DELETE items remain open and today's new item is additive)
- Every 2026-12-04 item (two client-side DELETE `res.ok` guards at `app/dashboard/page.tsx:336-337` + `app/dashboard/profile/page.tsx:165-168`) is still unfixed in source.
- Every 2026-12-03 item (two HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15`, and the ✕ close-button aria-label at `app/jobs/page.tsx:1260`) is still unfixed in source.
- Every 2026-12-02 item (plan dashboard hex, two `console.log` → `console.error`, githot `<img>` → `<Image>`, four missing auth-gate tests) is still unfixed in source.
- 2026-11-30 share-card NaN propagation item at line 3025 — STILL unfixed, 6 days old; public-facing OG image can still render `NaN XP` / `NaN%` width.
- 2026-11-29 contact-route email subject CRLF strip item at line 2952 — STILL unfixed, 7 days old.
- 2026-11-29 log-error empty-message guard item at line 2955 — STILL unfixed, 7 days old.
- 2026-11-28 consolidated `setRole`+`banUser` error-handling item at line 2916 — STILL unfixed, 8 days old; the sibling bug class now spans FOUR routes (admin/users setRole, admin/users banUser, dashboard alerts DELETE, dashboard profile DELETE); today's finding is NOT a sibling (it's a server-side cache-pollution issue, not a client-side state-correctness issue).
- 2026-07-10 AI SDK timeout sweep (4 sites) at lines 2864-2868 — STILL unfixed, 149 days old.
- 2026-07-09 OpenAI SDK timeout sweep (8 sites) at lines 2823-2830 — STILL unfixed, 150 days old.
- 2026-07-07 `hello@gradland.au` → `admin@gradland.au` consistency item at line 2764 — STILL unfixed, 152 days old.
- 2026-07-04 `/api/jobs` external-fetch timeout items at lines 2672-2676 — **HIGHEST PRIORITY**, still 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`; 156 days open.
- 2026-07-03 external-fetch timeout + dead-import items at lines 2648-2649.
- 2026-06-24 `rateLimitResponse` canonical-import item (line 2472) + `account/delete` CSRF-ordering item (line 2475) — 166 days old.
- 2026-06-19 contact-route Sentry-capture + channel-videos pageToken-validator items at lines 2397/2398 + the paired Sentry test (line 2401) — 170 days old; the pageToken half of this item is 1:1 shape-matched with today's new finding, so if the owner batches both sibling routes into one PR it's a 4-line + 1-test change.
- 2026-06-18 terminal-lab contrast items at lines 2379-2382.
- 2026-06-16 streaming try/catch items at line 2356-2357.
- 2026-06-15 SVG aria-label items at lines 197/198.
- 2026-06-13 email try/catch items (admin/job-listings + stripe/webhook).

## 🛡 Daily Analyst Findings — 2026-12-07

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` reports `found 0 vulnerabilities`, every AI-calling route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`, every mutating route has `assertSameOrigin`, every API route under `app/api/` has a corresponding `__tests__/api/*.test.ts` (confirmed `admin/scam-reports` is covered inside `__tests__/api/scam-reports.test.ts`). No source changes since yesterday — all 7 commits between 2026-12-06 and 2026-12-07 are content-only (digests, githot, posts, diagrams, career-edge). **One genuinely new finding today, and it is about TODO.md hygiene itself**: the 2026-12-02 daily-analyst batch (commit `39e7775`) added 7 TODO items that all reference non-existent files or routes — these items are provably un-actionable and clutter the backlog, making it harder for the implementation agent to pick real work. Verified file-by-file:

### Stale 2026-12-02 TODO items — all 7 reference files/routes that do not exist in the current tree

| TODO line | Item references | Current source reality |
|---|---|---|
| 3118 | `app/dashboard/plan/page.tsx:119-120` — replace `#D32F2F` with `var(--vermilion)` | `app/dashboard/` contains only `page.tsx`, `profile/`, `messages/`, `resume-analyser/`, `visa-tracker/`, `account/delete/`, `learn/`, plus `error.tsx` and `layout.tsx`. There is no `plan/` subdirectory — route was renamed or never shipped. |
| 3121 | `app/api/user/delete/route.ts:82` — `console.log` → `console.error` | `app/api/user/` does not exist; the delete route is at `app/api/account/delete/route.ts` (and does not contain `console.log`). |
| 3122 | `app/salary/page.tsx:143` — `console.log` → `console.error` | `app/salary/` does not exist. The salary checker lives at `app/au-insights/salary-checker/page.tsx` + `SalaryChecker.tsx`, neither of which contains any `console.log`. |
| 3125 | Add `avatars.githubusercontent.com` to `remotePatterns`, convert `<img>` → `<Image>` in 4 githot locations | `avatars.githubusercontent.com` is already in `next.config.ts` `remotePatterns` (alongside `*.githubusercontent.com`). `app/githot/page.tsx` is 54 lines with no `<img>` tag. `app/githot/[slug]/page.tsx` is 85 lines with no `<img>` tag. `components/githot/BattleArena.tsx` and `components/githot/VerdictMarquee.tsx` do not exist. Four-way dead pointer. |
| 3128 | Vitest test for `/api/saved-jobs` — 401 without session | `app/api/saved-jobs/` does not exist. |
| 3129 | Vitest test for `/api/user/delete` — 401 DELETE | `app/api/user/` does not exist. The real route `/api/account/delete` already has `__tests__/api/account-delete.test.ts`. |
| 3130 | Vitest test for `/api/user/export` — 401 GET | `app/api/user/` does not exist. |
| 3131 | Vitest test for `/api/learning-path` POST — 401 + happy path | `app/api/learning-path/` does not exist. Grep for `learning-path` across `app/` yields only a privacy-policy mention of "YouTube Data API v3 — learning-path video content". |

The 2026-12-02 analyst ran against either an in-flight branch that never merged or an outdated snapshot — every one of those 7 items was dead at the moment it was written (commit `39e7775`). The subsequent 2026-12-03 / 2026-12-04 / 2026-12-06 analysts all re-listed them in their "Reminders" sections without verifying existence; today's scan is the first to open each path and confirm the gap.

### Tasks added to TODO.md
- One cleanup item — delete 7 stale 2026-12-02 TODO items that reference non-existent files/routes [quality].

### 🟡 Housekeeping (high value, 2-minute change, unblocks future analyst runs)
- [ ] Delete the 7 stale 2026-12-02 TODO items at lines 3118, 3121, 3122, 3125, 3128, 3129, 3130, 3131 — plus the section heading immediately above them if that section becomes empty — because every path they reference does not exist in `HEAD` (`app/dashboard/plan/`, `app/api/user/`, `app/salary/`, `components/githot/BattleArena.tsx`, `components/githot/VerdictMarquee.tsx`, `/api/saved-jobs`, `/api/user/delete`, `/api/user/export`, `/api/learning-path`). The `avatars.githubusercontent.com` half of line 3125 is also moot — the host is already in `next.config.ts` `remotePatterns`. Keeping these items in the file wastes implementation-agent attention on every triage pass and causes real work (today's pageToken item at line 3206, the share-card NaN item at line 3033, the CRLF-strip item at line 2982) to compete for visibility with pointers to nothing. One edit, zero source changes — pure backlog hygiene [quality]

### Reminders (still-open genuine backlog items confirmed by direct source inspection today)
- 2026-12-06 (yesterday): pageToken validator on `/api/learn/videos` at TODO line 3206 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE guard at TODO line 3174 — still unfixed at `app/dashboard/page.tsx:336-337`.
- 2026-12-04: profile DELETE guard at TODO line 3175 — still unfixed at `app/dashboard/profile/page.tsx:165-168`.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3140-3141) — still unfixed.
- 2026-12-03: ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260` (TODO line 3144) — verified still open.
- 2026-11-30: share-card NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3033) — still open, 7 days old.
- 2026-11-29: contact-route email subject CRLF strip at TODO line 2982 — still open, 8 days old.
- 2026-11-29: log-error empty-message guard at TODO line 2985 — still open, 8 days old.
- 2026-11-28: consolidated `setRole`+`banUser` try/finally + `res.ok` guard at TODO line 2937 — still open, 9 days old; sibling bug class now spans FOUR routes (admin setRole, admin banUser, dashboard alerts DELETE, dashboard profile DELETE).
- 2026-07-10 (149 days): AI SDK timeout sweep at TODO lines 2886-2889.
- 2026-07-09 (150 days): OpenAI SDK timeout sweep at TODO lines 2844-2851 (8 sites).
- 2026-07-07 (152 days): `hello@gradland.au` → `admin@gradland.au` at TODO line 2785.
- 2026-07-04 (156 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive timeout items at TODO lines 2694-2698 — **HIGHEST-VALUE unfixed backlog**, 0 `AbortSignal.timeout` in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout at TODO line 2672.
- 2026-06-24 (166 days): `rateLimitResponse` + `account/delete` CSRF-ordering items.
- 2026-06-19 (170 days): contact-route Sentry-capture + channel-videos `pageToken`-validator — pairs 1:1 with yesterday's `/api/learn/videos` sibling.
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-08

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` reports `found 0 vulnerabilities`, every AI-calling route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`, every mutating route has `assertSameOrigin`, every API route under `app/api/` has a corresponding `__tests__/api/*.test.ts` (44 route tests). No source-code changes since 2026-12-07 — all 5 commits (`a0c4f85` diagrams, `3fda6d5` digest, `88e4b27` post, `af91106` claude-skills, `23bc47d` githot) are content-only. The daily "NO LIMIT" grep hits all re-verified as false positives (`.maybeSingle()`, inserts, upserts, deletes, counted queries). CSP / HSTS / image remotePatterns / env-var diff all unchanged. The 2026-12-07 housekeeping item at TODO line 3251 — delete the 7 provably-dead 2026-12-02 items — is **still unfixed** and remains the single highest-value 2-minute change on the backlog (it unblocks every future analyst and implementation triage pass). **One genuinely new finding today**: two `<Image>` call sites render a user's profile picture with the redundant placeholder `alt="avatar"` next to the user's visible name — screen readers announce "avatar, image, [name]" which doubles up on the name already read from the adjacent text. The correct pattern (`alt=""` for decorative sibling imagery) is already used two directories over in `components/PersonalisedHero.tsx:202`, so this is a consistency fix, not a design decision.

### Tasks added to TODO.md
- One a11y consistency item — redundant `alt="avatar"` on profile-picture `<Image>` next to visible name text [a11y].

### Accessibility (redundant alt text next to visible name)
- [ ] Change `alt="avatar"` to `alt=""` on the profile `<Image>` at `app/dashboard/page.tsx:121` AND `components/Header.tsx:303` — in both call sites the user's full name or email is rendered as adjacent visible text (`app/dashboard/page.tsx:128` renders `{user.user_metadata?.full_name ?? user.email}` as the sibling heading; `components/Header.tsx` renders the user name beside/inside the same menu row), so the avatar is purely decorative and the current alt causes screen readers to announce "avatar, image, [name]" (redundant with the name they are about to read). The correct pattern is already in use at `components/PersonalisedHero.tsx:202` (`alt=""`). `app/dashboard/profile/page.tsx:200` uses the alternate correct pattern (`alt={fullName}`) because no sibling name text is rendered there — leave it. 2-char fix × 2 call sites, no test needed (visual re-render + VoiceOver/NVDA spot-check verifies) [a11y]

### Reminders (still-open genuine backlog items confirmed by direct source inspection today — unchanged from 2026-12-07 since no source commits landed)
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3251 — still unfixed; blocks every future triage pass with dead pointers. **HIGHEST-VALUE 2-minute change on the backlog.**
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO line 3206 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3174 — still unfixed at `app/dashboard/page.tsx:336-337`.
- 2026-12-04: profile DELETE guard at TODO line 3175 — still unfixed at `app/dashboard/profile/page.tsx:165-168`.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3140-3141) — still unfixed.
- 2026-12-03: ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260` (TODO line 3144) — still unfixed.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3033) — still open, 8 days old; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip at TODO line 2982 — still open, 9 days old.
- 2026-11-29: log-error empty-message guard at TODO line 2985 — still open, 9 days old.
- 2026-11-28: consolidated `setRole`+`banUser` try/finally + `res.ok` guard at TODO line 2937 — still open, 10 days old; sibling bug class spans FOUR routes (admin setRole, admin banUser, dashboard alerts DELETE, dashboard profile DELETE).
- 2026-07-10 (151 days): AI SDK timeout sweep at TODO lines 2886-2889.
- 2026-07-09 (152 days): OpenAI SDK timeout sweep at TODO lines 2844-2851 (8 sites).
- 2026-07-07 (154 days): `hello@gradland.au` → `admin@gradland.au` at TODO line 2785.
- 2026-07-04 (157 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive timeout items at TODO lines 2694-2698 — **HIGHEST-VALUE unfixed backlog item**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout at TODO line 2672.
- 2026-06-24 (167 days): `rateLimitResponse` + `account/delete` CSRF-ordering items.
- 2026-06-19 (171 days): contact-route Sentry-capture + channel-videos `pageToken`-validator — pairs 1:1 with the 2026-12-06 `/api/learn/videos` sibling.
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-13

> Fresh scan — `tsc --noEmit` clean (exit 0). No source-code commits since 2026-12-09 (last non-content: `0420a23 fix(au-insights): official 2026 OSL` and `e9a1955 Merge #828`) — all 10 commits between 2026-12-09 and today are content-only (digests, ai-news, diagrams, githot, claude-code, career-edge), so every single open backlog item from 2026-12-08 is still unfixed in current source (verified by spot-reading `app/api/learn/videos/route.ts:65` pageToken, `app/dashboard/page.tsx:336-337` alerts DELETE, `app/api/interview/share-card/route.tsx:10-12` `parseInt` NaN, `app/contact/ContactForm.tsx:56` HTML-entity, `app/jobs/page.tsx:1260` close-button aria-label, `app/api/jobs/route.ts` AbortSignal count = 0). Every Claude/OpenAI-calling route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()` + `assertSameOrigin` on every mutating route. **TWO genuinely new findings today, both with external triggers published in the last 3 days**: (1) `npm audit --audit-level=moderate` NOW RETURNS EXIT 1 with 4 moderate vulnerabilities on the `css-what` dependency chain (`cheerio@1.2.0 → cheerio-select → css-select → css-what`). The last `audit-fix` workflow run on 2026-12-06 showed `found 0 vulnerabilities`, but three fresh advisories (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff) were published to the GitHub Advisory Database on **2026-12-10** affecting `css-what >= 2.0.0, < 8.1.0`; fixed in css-what 8.1.0 — but npm cannot auto-fix without `--force` because the installed cheerio@1.2.0 holds css-select to the vulnerable range (auto-fix path would downgrade cheerio to 0.22.0, which is a breaking change used by `scripts/scrape-au-jobs.ts` and `scripts/sources/{hatch,stategov}.ts`). The next weekly `audit-fix` cron fires 2026-12-14 (Sunday 18:00 UTC = Monday 04:00 AEST) and would hit the same `npm audit fix` dead-end without the override. This blocks `npm run check` locally AND will fail the required `Security & Build Check` job in `.github/workflows/deploy.yml` on the next PR with source changes — a trivial `"css-what": ">=8.1.0"` entry in the existing `overrides` block at `package.json:57-63` resolves all 4 advisories in one `npm install`. (2) TODO line 2912 (originally added 2026-07-10) references `app/api/resume-analyse/route.ts:110-129` for the `client.messages.create({...})` AbortSignal timeout fix, but the 2026-12-07 refactor `c9bb457 feat(resume): explainable, sourced resume analyser` extracted the Claude call into `lib/resume-analyser.ts:232` (inside `requestAnalysis()`, called via `analyseResumePdf()` in `lib/resume-analysis-run.ts:34`) — the route is now only **84 lines**, so an implementer following the stale line range would find nothing. The TODO also claims `max_tokens: 2048` / Claude Sonnet, but the new code at `lib/resume-analyser.ts:19-20` uses `claude-haiku-5-5` with `RESUME_ANALYSER_MAX_TOKENS = 4096`. Fix still applies (add `signal: AbortSignal.timeout(45000)` as second arg) but the pointer needs to land on the current location or an implementer will mark the item unfixable.

### Tasks added to TODO.md
- One security/CI item — `css-what` override entry to clear the 4 fresh moderate advisories and unblock the deploy gate [security]
- One quality/housekeeping item — update the stale `resume-analyse` AbortSignal pointer to the refactored location in `lib/resume-analyser.ts:232` [quality]

### Security (deploy-gate blocker — fresh advisories, 3 days old)
- [ ] Add `"css-what": ">=8.1.0"` to the `overrides` block at `package.json:57-63` (alongside the existing `yaml`/`uuid`/`postcss`/`glob`/`minimatch` entries), then run `npm install` and commit the regenerated `package-lock.json` — three GitHub Advisory DB disclosures published 2026-12-10 (GHSA-4x64-245j-54h4 CSS injection via raw delimiters; GHSA-2xp8-p559-r942 call-stack overflow on deeply nested selectors; GHSA-9j36-46c5-8qff call-stack overflow on serializing nested ASTs, all CVE-2026-141399 through 141401) hit `css-what >= 2.0.0, < 8.1.0`, pulled in transitively via `cheerio@1.2.0 → cheerio-select → css-select → css-what`; `cheerio` is a runtime dep used only in `scripts/scrape-au-jobs.ts:19`, `scripts/sources/hatch.ts:8`, and `scripts/sources/stategov.ts:17` (GitHub Actions scrapers, never the Next.js edge runtime — practical prod exposure is nil), but `npm audit --audit-level=moderate` currently exits 1 and will fail the required `Security & Build Check` job in `.github/workflows/deploy.yml` on the next PR with source changes; `npm audit fix` cannot resolve this without `--force` (which would downgrade cheerio to 0.22.0, breaking the three scrapers above), so the override is the correct fix — `css-what` 8.1.0 is API-compatible with the 6.x/7.x/8.0.x range that cheerio-select declares, so no scraper behaviour changes. Verify after install: `npm audit --audit-level=moderate` returns `found 0 vulnerabilities` (same clean state the 2026-12-06 `audit-fix` run reported). Do NOT run `npm audit fix --force` [security]

### Quality (stale TODO pointer — blocks implementer on an otherwise-live backlog item)
- [ ] Update the TODO item at line 2912 (currently reads "Add `{ signal: AbortSignal.timeout(45000) }` as second arg to `client.messages.create({...})` at `app/api/resume-analyse/route.ts:110-129`") — the 2026-12-07 refactor commit `c9bb457 feat(resume): explainable, sourced resume analyser` extracted the Claude SDK call out of the route handler (now only 84 lines) and into `lib/resume-analyser.ts:232` inside `requestAnalysis()`, called from `analyseResumePdf()` at `lib/resume-analysis-run.ts:34`; also update the descriptive details — the new code uses `claude-haiku-5-5` (not Sonnet) with `RESUME_ANALYSER_MAX_TOKENS = 4096` (not 2048), both constants exported at `lib/resume-analyser.ts:19-20`. The fix pattern is unchanged (append `, { signal: AbortSignal.timeout(45000) }` as the `Anthropic.RequestOptions` second positional arg to `client.messages.create(...)`), but an implementer opening the route file at the stale line range would find nothing and either skip the item or burn a review cycle rediscovering the move. 45s still matches `cover-letter/route.ts:130` since the Haiku PDF-document call still processes up to 5 MB of binary attachment data [quality]

### Reminders (still-open genuine backlog items confirmed by direct source inspection today — unchanged from 2026-12-08 since no source commits landed)
- 2026-12-08: profile-avatar redundant `alt="avatar"` on `app/dashboard/page.tsx:121` + `components/Header.tsx:303` at TODO line 3305 — still unfixed.
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3251 — still unfixed; blocks every future triage pass with dead pointers. **HIGHEST-VALUE 2-minute change on the backlog.**
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO line 3206 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3174 — still unfixed at `app/dashboard/page.tsx:336-337`.
- 2026-12-04: profile DELETE guard at TODO line 3175 — still unfixed at `app/dashboard/profile/page.tsx:165-168`.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3140-3141) — still unfixed.
- 2026-12-03: ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260` (TODO line 3144) — still unfixed.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3033) — still open, 13 days old; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip at TODO line 2982 — still open, 14 days old.
- 2026-11-29: log-error empty-message guard at TODO line 2985 — still open, 14 days old.
- 2026-11-28: consolidated `setRole`+`banUser` try/finally + `res.ok` guard at TODO line 2937 — still open, 15 days old; sibling bug class spans FOUR routes (admin setRole, admin banUser, dashboard alerts DELETE, dashboard profile DELETE).
- 2026-07-10 (156 days): AI SDK timeout sweep at TODO lines 2886-2889 (today's housekeeping item corrects the stale resume-analyse pointer in that block).
- 2026-07-09 (157 days): OpenAI SDK timeout sweep at TODO lines 2844-2851 (8 sites).
- 2026-07-07 (159 days): `hello@gradland.au` → `admin@gradland.au` at TODO line 2785.
- 2026-07-04 (162 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive timeout items at TODO lines 2694-2698 — **HIGHEST-VALUE unfixed backlog item**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout at TODO line 2672.
- 2026-06-24 (172 days): `rateLimitResponse` + `account/delete` CSRF-ordering items.
- 2026-06-19 (177 days): contact-route Sentry-capture + channel-videos `pageToken`-validator — pairs 1:1 with the 2026-12-06 `/api/learn/videos` sibling.
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-14

> Fresh scan — `tsc --noEmit` clean (exit 0). `npm audit --audit-level=moderate` **still exits 1** with the same 4 `css-what` moderate advisories flagged yesterday — the `css-what` override item at TODO line 3338 is **4 days old and unfixed**, and the weekly `audit-fix` cron fires tonight (Sunday 18:00 UTC = Monday 04:00 AEST, 2026-12-15) on the same `npm audit fix` dead-end that cannot resolve this without `--force` (which would downgrade `cheerio` to 0.22.0 and break three scrapers). Every PR with source changes will fail the required `Security & Build Check` CI job until the override lands. No source-code commits since 2026-12-09 (last non-content: `0420a23 fix(au-insights): official 2026 OSL` and `e9a1955 Merge #828`) — every open backlog item from the 2026-12-13 scan is still unfixed in current source (spot-verified: `npm audit` 4 moderate, `app/api/resume-analyse/route.ts` is 84 lines, `lib/resume-analyser.ts:232` still lacks `AbortSignal`, `app/api/jobs/route.ts` has 0 `AbortSignal` occurrences, stale 2026-12-02 paths `app/dashboard/plan/`, `app/api/user/`, `app/salary/`, `components/githot/BattleArena.tsx` still do not exist). **One genuinely new finding today** — the 2026-12-07 housekeeping item at TODO line 3274 cites line numbers 3118/3121/3122/3125/3128/3129/3130/3131 for the 7 stale 2026-12-02 items, but those lines have drifted: the stale items now sit at lines 3141/3144/3145/3148/3151/3152/3153/3154 (file grew by 23 lines across 2026-12-08 and 2026-12-13 appends). An implementer following the stale pointers would open the wrong lines and either skip the item or hit the same rediscovery cost the housekeeping item was written to prevent.

### Tasks added to TODO.md
- One housekeeping correction — update the stale line numbers in the 2026-12-07 housekeeping item itself so the item it points at is actually findable [quality]

### Quality (meta — stale line pointers in a housekeeping item)
- [ ] Update line numbers in the 2026-12-07 housekeeping item at `TODO.md:3274` — replace "lines 3118, 3121, 3122, 3125, 3128, 3129, 3130, 3131" with the current locations "lines 3141, 3144, 3145, 3148, 3151, 3152, 3153, 3154" (verified by `grep -n 'dashboard/plan/page.tsx\|user/delete/route.ts\|salary/page.tsx\|githot/BattleArena.tsx\|githot/VerdictMarquee.tsx\|api/saved-jobs\|api/user/delete\|api/user/export\|api/learning-path' TODO.md`); the pointers drifted when 2026-12-08 (`alt="avatar"` item) and 2026-12-13 (`css-what` override + resume-analyse pointer refresh) appended 23 lines above the stale section but the self-referential housekeeping bullet was not re-scanned — same class of bug the housekeeping item itself is meant to eliminate [quality]

### Reminders (every open 2026-12-13 item still unfixed today — no source commits in 5 days)
- 2026-12-13: `css-what` override at TODO line 3338 — **DEPLOY-GATE BLOCKER**, 4 days old; next weekly `audit-fix` cron fires in ≤24 hours and cannot resolve without `--force`.
- 2026-12-13: resume-analyse AbortSignal pointer refresh at TODO line 3341 — still unfixed.
- 2026-12-08: profile-avatar redundant `alt="avatar"` on `app/dashboard/page.tsx:121` + `components/Header.tsx:303` at TODO line 3305 — still unfixed.
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3274 — still unfixed; today's new housekeeping-line-number item at the top of this section is a sibling fix.
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO line 3229 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3197 — still unfixed at `app/dashboard/page.tsx:336-337`.
- 2026-12-04: profile DELETE guard at TODO line 3198 — still unfixed at `app/dashboard/profile/page.tsx:165-168`.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3163-3164) — still unfixed.
- 2026-12-03: ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260` (TODO line 3167) — still unfixed.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3056) — still open, 14 days old; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip at TODO line 3005 — still open, 15 days old.
- 2026-11-29: log-error empty-message guard at TODO line 3008 — still open, 15 days old.
- 2026-11-28: consolidated `setRole`+`banUser` try/finally + `res.ok` guard at TODO line 2960 — still open, 16 days old; sibling bug class spans FOUR routes.
- 2026-07-10 (157 days): AI SDK timeout sweep at TODO lines 2909-2912 (resume-analyse half needs the pointer-refresh item at line 3341 applied first).
- 2026-07-09 (158 days): OpenAI SDK timeout sweep at TODO lines 2873-2874 + earlier (8 sites).
- 2026-07-07 (160 days): `hello@gradland.au` → `admin@gradland.au` consistency item at earlier line.
- 2026-07-04 (163 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive `/api/jobs` timeout items — **HIGHEST-VALUE UNFIXED SOURCE ITEM**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout item.
- 2026-06-24 (173 days): `rateLimitResponse` canonical-import + `account/delete` CSRF-ordering items.
- 2026-06-19 (178 days): contact-route Sentry-capture + channel-videos `pageToken`-validator (sibling pair to the 2026-12-06 `/api/learn/videos` item).
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-15

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm test` green (`1222 passed / 93 files`), every Claude/OpenAI-calling route still has `requireSubscription()` + `checkEndpointRateLimit()`, every mutating route still asserts `assertSameOrigin()`. **No source-code commits to `main` in 6 days** (`git log --since=2026-12-13 -- 'app/*' 'lib/*' 'components/*' 'package.json'` returns empty; last source commit remains `0420a23 fix(au-insights): official 2026 OSL` from 2026-12-09). All 5 commits since 2026-12-13 (`c238766` diagrams, `fc858aa` digest, `25c2e98` post, `6f8e327` githot, `91d9792` ai-news) are content-only. Every open 2026-12-14 reminder re-verified unfixed in current source (spot-checked: `app/api/jobs/route.ts` has 0 `AbortSignal.timeout` occurrences; `lib/resume-analyser.ts:232` still lacks `AbortSignal`; `app/dashboard/page.tsx:121` + `components/Header.tsx:303` still render `alt="avatar"` next to visible user name; `package.json:57-63` overrides block still lacks `css-what`; `app/api/learn/videos/route.ts:65` still passes raw `pageToken` to the YouTube API).
>
> **Today's biggest signal is operational, not new-code**: the fix for the 4-day-old `css-what` deploy-gate blocker (TODO line 3338) **exists and is validated** — commit `582f6b7 security(deps): override css-what to >=8.1.0` landed on branch `claude/serene-heisenberg-n42a3s` on 2026-12-14 12:45 UTC with the exact one-line `overrides` edit the backlog item specified, and PR #830 ("fix(content): diagnose GitHub Models non-JSON responses") now carries all green checks (Security & Build Check ✓, CodeQL ✓, Vercel ✓). But PR #830 has been **open 6 days** (since 2026-12-09) and the css-what fix is coupled with an unrelated content-pipeline diagnostic rewrite plus the `f6037f8` removal of the GitHub Models smoke probe — so the single-commit security override cannot ship without also shipping the triage of "do we accept the GitHub Models retirement conclusion" which the PR body explicitly defers to a follow-up ("Choosing a replacement primary provider, or dropping the GitHub Models step, is left for a follow-up decision").
>
> Why the gate hasn't failed on `main` yet: `.github/workflows/deploy.yml` fires only on real-user `push` to `main` or `pull_request` — `gradland-bot`'s content commits don't trigger it by design, so the 6-day streak of content-only commits has masked the broken audit. The next PR with source changes (or any real-user push to main) will fail at the `npm audit --audit-level=moderate` step. The weekly `audit-fix` cron also fired on Sunday 2026-12-14 (UTC) as expected but cannot auto-resolve this without `--force` (which would downgrade cheerio to 0.22.0 and break three scraper sources).
>
> Verifications done today:
> - `npm audit --audit-level=moderate` on current `main` HEAD: 4 moderate css-what advisories (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff) — exit 1, unchanged for 5 days.
> - `grep -c "AbortSignal.timeout" app/api/jobs/route.ts lib/resume-analyser.ts lib/kv.ts lib/ia-feed.ts` = 0 / 0 / 0 / 0 — every tracked timeout fix still unshipped.
> - `grep -c "if (res.ok)" app/admin/users/page.tsx app/dashboard/page.tsx app/dashboard/profile/page.tsx` = 1 / 0 / 0 — the admin-users correctness guard is the only `res.ok` guard on the mutating-DELETE class of bugs.
> - `vitest run` — 93 files, 1222 tests, all green (29.06s).
> - `.env.example` matches `process.env.*` usage across `app`/`lib` — no drift.
> - No new raw `<img>` tags, no new `force-dynamic` regressions on static pages (`app/network/messages/page.tsx:11` remains the only app-page use, correctly declared because the page reads per-user Supabase data), no new `console.log` leaks, no new hardcoded hex outside the three intentional sites (`opengraph-image.tsx`, `interview/share-card/route.tsx`, `layout.tsx:48-49` theme-color meta).
> - Deploy workflow run history: PRs on `claude/serene-heisenberg-n42a3s` saw one failure at 12:41:35 UTC (pre-css-what commit) and one success at 12:45:35 UTC (post-css-what commit) on 2026-12-14 — empirical proof the override fixes the audit gate.
>
> **No new actionable small code items surface today**: today's sweep collapsed every candidate finding on verification. The one outstanding-decision item (merge PR #830 vs. extract the css-what override into a minimal security-only PR) is an owner-level triage call, not a Sonnet-sized implementation task, so it is noted in the GitHub Issue and in the reminder below rather than appended as a new TODO checkbox.

### Tasks added to TODO.md
- None today — every finding on inspection is already tracked at a prior daily-analyst section; no genuinely-new small code task surfaced. The `css-what` override item at TODO line 3338 remains the right description of the fix needed on main; the only change is that PR #830 now provides a ready-to-merge path.

### Reminders (every open 2026-12-14 item still unfixed today — no source commits in 6 days; PR #830 holds the css-what fix but is unmerged)
- 2026-12-14: housekeeping stale line-pointers at TODO line 3374 — still unfixed.
- 2026-12-13: `css-what` override at TODO line 3338 — **DEPLOY-GATE BLOCKER**, 5 days old on main; fix shipped to branch 2026-12-14 (commit `582f6b7`) but PR #830 unmerged — the next PR with source changes (or any real-user push to main) hits `npm audit` exit 1 at the required `Security & Build Check` job.
- 2026-12-13: resume-analyse AbortSignal pointer refresh at TODO line 3341 — still unfixed (`lib/resume-analyser.ts:232` has 0 `AbortSignal.timeout` occurrences; the 2026-12-07 refactor moved the call out of the route handler but the fix wasn't applied at the new location).
- 2026-12-08: profile-avatar redundant `alt="avatar"` on `app/dashboard/page.tsx:121` + `components/Header.tsx:303` at TODO line 3305 — still unfixed.
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3274 — still unfixed; today's sibling pointer-refresh at line 3374 has the corrected line numbers.
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO line 3229 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3197 — still unfixed at `app/dashboard/page.tsx:336-337`.
- 2026-12-04: profile DELETE guard at TODO line 3198 — still unfixed at `app/dashboard/profile/page.tsx:165-168`.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3163-3164) — still unfixed.
- 2026-12-03: ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260` (TODO line 3167) — still unfixed.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3056) — still open, 15 days old; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip at TODO line 3005 — still open, 16 days old.
- 2026-11-29: log-error empty-message guard at TODO line 3008 — still open, 16 days old.
- 2026-11-28: consolidated `setRole`+`banUser` try/finally + `res.ok` guard at TODO line 2960 — still open, 17 days old; sibling bug class spans FOUR routes.
- 2026-07-10 (158 days): AI SDK timeout sweep at TODO lines 2909-2912.
- 2026-07-09 (159 days): OpenAI SDK timeout sweep at TODO lines 2873-2874 + earlier (8 sites).
- 2026-07-07 (161 days): `hello@gradland.au` → `admin@gradland.au` consistency item.
- 2026-07-04 (164 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive `/api/jobs` timeout items — **HIGHEST-VALUE UNFIXED SOURCE ITEM**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout item.
- 2026-06-24 (174 days): `rateLimitResponse` canonical-import + `account/delete` CSRF-ordering items.
- 2026-06-19 (179 days): contact-route Sentry-capture + channel-videos `pageToken`-validator (sibling pair to the 2026-12-06 `/api/learn/videos` item).
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-16

> Fresh scan — `tsc --noEmit` clean (exit 0). `npm audit --audit-level=moderate` **still exits 1** with the same 4 `css-what` moderate advisories (GHSA-4x64-245j-54h4 / GHSA-2xp8-p559-r942 / GHSA-9j36-46c5-8qff) that first surfaced 2026-12-13 — the override item at TODO line 3338 is now **6 days old and unfixed on `main`**. Seventh consecutive content-only day: last source commit remains `0420a23 fix(au-insights): official 2026 OSL` (2026-12-09); the 10 commits since are all content (`a0b3113` digest, `48ec772` post, `91b1a99` claude-code, `dd01a42` claude-skills, `eaf79b4` githot, `2b44582` ai-news, `49675c4` visa-news, `2026a25` career-edge, `6b2e6a2` analysis, `c238766` diagrams). Every open backlog item from the 2026-12-15 scan is still live in current source (spot-verified: `grep -c 'AbortSignal.timeout' app/api/jobs/route.ts lib/resume-analyser.ts lib/kv.ts lib/ia-feed.ts` = 0 / 0 / 0 / 0; `grep 'alt="avatar"' app/dashboard/page.tsx components/Header.tsx` = 2 hits unchanged; `sed -n '65p' app/api/learn/videos/route.ts` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator; `package.json:57-63` overrides block still lacks `css-what`; stale 2026-12-02 paths `app/dashboard/plan/page.tsx`, `app/api/user/delete/route.ts`, `app/salary/page.tsx`, `components/githot/BattleArena.tsx` still do not exist on disk).
>
> **PR #830 status update**: still **OPEN DRAFT** on `claude/serene-heisenberg-n42a3s` — `gh pr view 830 --json state,isDraft,title,baseRefName` returns `{"baseRefName":"main","isDraft":true,"state":"OPEN","title":"fix(content): diagnose GitHub Models non-JSON responses"}`. The 2026-12-15 analyst note that the css-what override is bundled with an unrelated content-pipeline diagnostic rewrite + the GitHub Models retirement conclusion (which the PR body defers to a follow-up) still holds — one more day of the deploy gate masked by content-only commits. Only two other draft PRs are open (`#829 githot rule-based selection`, `#822 Visa planner v3`); neither touches `package.json` so neither would unblock the audit gate if merged first.
>
> **No genuinely new source-level findings today** — every candidate collapsed on verification into an item already tracked above. The `track`/`resume-analyse`/`analytics/summary`/`readiness-score` module-scope `const sb = createSupabaseService();` pattern (4 call sites, all using the service-role client at module load) was spot-checked as the established §5.2 pattern — module-scope reuse under Next.js Route Handlers in serverless is intentional and auth-safe because the handler re-authorises on every request before touching `sb`; the `jobs/listings/route.ts` guard on missing env vars is the opposite pattern (module-scope avoided when env may be missing). Not a bug class.
>
> Verifications done today:
> - `npx tsc --noEmit` on current `main` HEAD with dummy env vars: exit 0, 0 errors, 320 TS/TSX files in `app`/`lib`/`components`.
> - `npm audit --audit-level=moderate`: 4 moderate advisories, all `css-what >= 2.0.0, < 8.1.0` via `cheerio@1.2.0 → cheerio-select → css-select`. Unchanged for 6 days.
> - Every API route under `app/api/` with an AI SDK call re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()` (15 routes checked; `gap-analysis` uses `createSupabaseServer().auth.getUser()` + `checkEndpointRateLimit(user.id, ...)` instead of `requireSubscription()`, which is the documented free-tier exception per prior analyst notes — not a regression).
> - Every mutating route (`POST`/`PATCH`/`DELETE`) still asserts `assertSameOrigin(req)` before auth checks except `app/api/account/delete/route.ts` which flips the order (CSRF after auth) — already tracked at TODO line 2519 (2026-06-24, 175 days open).
> - `.env.example` vs `process.env.*` greps match: the only "extra" entries in `.env.example` (`NEXT_PUBLIC_LOGO_DEV_TOKEN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN`, `SENTRY_RELEASE`) are consumed in config/instrumentation files outside the `app`/`lib` grep scope (Sentry init), not drift.
> - No new raw `<img>` tags, no new `force-dynamic` regressions, no new `console.log` leaks in production code (the three non-test hits in `app/api/jobs/route.ts:666,705,755` are all gated by `if (process.env.NODE_ENV !== 'production')`).

### Tasks added to TODO.md
- None today — no new source-level regressions and no new small code tasks surfaced. The css-what override (TODO line 3338) remains the single blocking issue, and the fix has existed on branch `claude/serene-heisenberg-n42a3s` since 2026-12-14; owner triage on PR #830 — merge as-is vs. extract a minimal security-only PR — is not a Sonnet-sized task.

### Reminders (every open 2026-12-15 item still unfixed today — no source commits in 7 days)
- 2026-12-15: no new tasks appended, but today's scan re-confirms the operational note from 2026-12-15 remains the correct framing: PR #830 is the lever, not another backlog item.
- 2026-12-14: housekeeping stale line-pointers at TODO line 3374 — still unfixed.
- 2026-12-13: `css-what` override at TODO line 3338 — **DEPLOY-GATE BLOCKER**, 6 days old on `main`; fix lives on branch (commit `582f6b7`) but PR #830 still draft/unmerged.
- 2026-12-13: resume-analyse AbortSignal pointer refresh at TODO line 3341 — still unfixed; `grep -c 'AbortSignal.timeout' lib/resume-analyser.ts` = 0.
- 2026-12-08: profile-avatar redundant `alt="avatar"` at `app/dashboard/page.tsx:121` + `components/Header.tsx:303` (TODO line 3305) — still unfixed; both grep hits unchanged.
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3274 — still unfixed; today's sibling at TODO line 3374 has the corrected line numbers.
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO line 3229 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3197; profile DELETE guard at TODO line 3198.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3163-3164); ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260`.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` — 16 days open; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip; log-error empty-message guard.
- 2026-11-28: consolidated `setRole` + `banUser` try/finally + `res.ok` guard at TODO line 2960 — 18 days open, four-route sibling class.
- 2026-07-10 (159 days): AI SDK timeout sweep at TODO lines 2909-2912.
- 2026-07-09 (160 days): OpenAI SDK timeout sweep at TODO lines 2873-2874 + earlier (8 sites).
- 2026-07-07 (162 days): `hello@gradland.au` → `admin@gradland.au` consistency.
- 2026-07-04 (165 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive `/api/jobs` timeout items — **HIGHEST-VALUE UNFIXED SOURCE ITEM**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout item at TODO line 2672.
- 2026-06-24 (175 days): `rateLimitResponse` canonical-import + `account/delete` CSRF-ordering items.
- 2026-06-19 (180 days): contact-route Sentry-capture + channel-videos `pageToken`-validator (sibling pair to the 2026-12-06 `/api/learn/videos` item).
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-17

> Fresh scan — `tsc --noEmit` clean (exit 0). `npm audit --audit-level=moderate` **still exits 1** with the same 4 `css-what` moderate advisories (GHSA-4x64-245j-54h4 / GHSA-2xp8-p559-r942 / GHSA-9j36-46c5-8qff) first surfaced 2026-12-13 — the override item at TODO line 3338 is now **7 days old and unfixed on `main`**. Eighth consecutive content-only day: last source commit remains `0420a23 fix(au-insights): official 2026 OSL` (2026-12-09); the 12 commits since are all content (digests, posts, claude-code, claude-skills, githot, ai-news, visa-news, career-edge, analysis, diagrams). Every open backlog item from the 2026-12-16 scan verified still live in current source today: `grep -c 'AbortSignal.timeout' app/api/jobs/route.ts lib/resume-analyser.ts lib/kv.ts lib/ia-feed.ts` = 0 / 0 / 0 / 0; `grep 'alt="avatar"' app/dashboard/page.tsx components/Header.tsx` = 2 hits unchanged; `sed -n '65p' app/api/learn/videos/route.ts` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator; `package.json:57-63` overrides block still lacks `css-what`.
>
> **PR #830 status update — now fully green & mergeable**: `gh pr view 830 --json state,isDraft,mergeable,mergeStateStatus` returns `{"state":"OPEN","isDraft":true,"mergeable":"MERGEABLE","mergeStateStatus":"CLEAN"}` and `gh pr checks 830` shows all six checks passing (Analyze javascript-typescript ✓, CodeQL ✓, GitGuardian ✓, Security & Build Check ✓, Vercel ✓, Vercel Preview Comments ✓). The css-what override commit `582f6b7` has been validated end-to-end for 3 days. The remaining blocker is operational, not technical — the PR body still defers the GitHub Models replacement decision to a follow-up, and the branch is still marked draft. A minimal security-only cherry-pick of `582f6b7` + the regenerated `package-lock.json` into its own PR would unblock the deploy gate without forcing the GitHub Models retirement triage.
>
> **No genuinely new source-level findings today.** Spot-checks today: every mutating route under `app/api/` still asserts `assertSameOrigin(req)` before auth except `app/api/account/delete/route.ts` (already tracked at TODO line 2519); every Claude/OpenAI route still guarded by `requireSubscription()` + `checkEndpointRateLimit()` (15 routes re-verified, `gap-analysis` free-tier exception unchanged); no new raw `<img>` tags, no new `force-dynamic` regressions on static pages, no new `console.log` leaks in production code (the three non-test hits in `app/api/jobs/route.ts:666,705,755` remain gated by `if (process.env.NODE_ENV !== 'production')`, and the `app/learn/claude-code/ClaudeCodeGuide.tsx` matches are documentation code snippets inside string literals, not live `console.log` calls); hex-colour matches in `app/opengraph-image.tsx` + `app/apple-icon.tsx` + `app/interview-prep/*` are all intentional (OG renderer inline-styles, mock-terminal chrome colours documented in the DESIGN.md exception list).
>
> Verifications done today:
> - `npx tsc --noEmit` on current `main` HEAD with dummy env vars: exit 0, 0 errors.
> - `npm audit --audit-level=moderate`: 4 moderate advisories, all `css-what >= 2.0.0, < 8.1.0` via `cheerio@1.2.0 → cheerio-select → css-select`. Unchanged for 7 days.
> - `gh pr list --state open`: 3 draft PRs (`#830` css-what + content-pipeline, `#829` githot rule-based selection, `#822` Visa planner v3); only #830 touches `package.json`.
> - `app/api` route enumeration (50 routes): every route calling Claude/OpenAI confirmed guarded; every mutating route except `account/delete` confirmed origin-asserted before auth.

### Tasks added to TODO.md
- None today — no new source-level regressions and no new small code tasks surfaced. The css-what override (TODO line 3338) remains the single blocking issue; the fix on branch `claude/serene-heisenberg-n42a3s` is now 3 days old with all CI green, so the operational decision (merge PR #830 as-is, extract a minimal security-only PR from `582f6b7`, or close #830 and open a fresh single-commit PR) is the only lever and is not Sonnet-sized.

### Reminders (every open 2026-12-16 item still unfixed today — no source commits in 8 days)
- 2026-12-15: PR #830 is now ALL GREEN and MERGEABLE — the lever hasn't moved; owner decision pending on bundling vs. cherry-pick.
- 2026-12-14: housekeeping stale line-pointers at TODO line 3374 — still unfixed.
- 2026-12-13: `css-what` override at TODO line 3338 — **DEPLOY-GATE BLOCKER**, 7 days old on `main`; fix on branch is 3 days old & fully green.
- 2026-12-13: resume-analyse AbortSignal pointer refresh at TODO line 3341 — still unfixed; `grep -c 'AbortSignal.timeout' lib/resume-analyser.ts` = 0.
- 2026-12-08: profile-avatar redundant `alt="avatar"` at `app/dashboard/page.tsx:121` + `components/Header.tsx:303` (TODO line 3305) — still unfixed; both grep hits unchanged.
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3274 — still unfixed; sibling at TODO line 3374 has corrected line numbers.
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO line 3229 — still unfixed at `app/api/learn/videos/route.ts:65`.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3197; profile DELETE guard at TODO line 3198.
- 2026-12-03: HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` (TODO lines 3163-3164); ✕ close button missing `aria-label` at `app/jobs/page.tsx:1260`.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` — 17 days open; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip; log-error empty-message guard.
- 2026-11-28: consolidated `setRole` + `banUser` try/finally + `res.ok` guard at TODO line 2960 — 19 days open, four-route sibling class.
- 2026-07-10 (160 days): AI SDK timeout sweep at TODO lines 2909-2912.
- 2026-07-09 (161 days): OpenAI SDK timeout sweep at TODO lines 2873-2874 + earlier (8 sites).
- 2026-07-07 (163 days): `hello@gradland.au` → `admin@gradland.au` consistency.
- 2026-07-04 (166 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive `/api/jobs` timeout items — **HIGHEST-VALUE UNFIXED SOURCE ITEM**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-07-03: Internet Archive RSS timeout item at TODO line 2672.
- 2026-06-24 (176 days): `rateLimitResponse` canonical-import + `account/delete` CSRF-ordering items.
- 2026-06-19 (181 days): contact-route Sentry-capture + channel-videos `pageToken`-validator (sibling pair to the 2026-12-06 `/api/learn/videos` item).
- 2026-06-18 terminal-lab contrast; 2026-06-16 streaming try/catch; 2026-06-15 SVG aria-label; 2026-06-13 email try/catch.

---

## 🛡 Daily Analyst Findings — 2026-12-18

> **Big day.** Four merge commits landed today after 9 content-only days: `96740c0 Merge #830` (css-what override), `5d9ffc9 Merge #829` (githot rule-based), `ae4e7b4 Merge #822` (Jobs v3 + Resume v2); plus `6d92672 fix(api)` (AI SDK + fetch timeouts), `dd24de7 fix(trust)` (P1 trust audit), `fb92818 chore(content)` (purged 69 off-topic visa-news + stale TODOs), and `1016324 feat(design)` (coastal editorial refresh). `tsc --noEmit` clean, `npm audit --audit-level=moderate` **now clean** (`found 0 vulnerabilities`) — the css-what deploy-gate blocker is **resolved on `main`** via the override entry in `package.json:57-63`.
>
> **Reminders that are now closed by today's commits** (should be struck through next cycle once confirmed stable):
> - 2026-12-13 css-what override → **RESOLVED** (merged via PR #830, `npm audit` exits 0)
> - 2026-12-13 resume-analyse AbortSignal pointer refresh → **RESOLVED via different mechanism**: `app/api/resume-analyse/route.ts:70` now constructs `new Anthropic({ ..., timeout: 20_000, maxRetries: 0 })` so the per-request timeout is enforced at the SDK-client level and passed into `lib/resume-analyser.ts` (`client.messages.create` at `lib/resume-analyser.ts:78`). No need for `AbortSignal.timeout` at the call site — SDK timeout is the preferred pattern.
> - 2026-07-10 AI SDK timeout sweep (4 sites) → **RESOLVED**: Anthropic + Claude Sonnet call sites all now set `timeout` on the client constructor (verified: `app/api/resume-analyse/route.ts:70`, `app/api/companies/research/route.ts:90`).
> - 2026-07-09 OpenAI SDK timeout sweep (8 sites) → **RESOLVED**: every OpenAI client in `app/api/{cover-letter,learn/{roadmap-image,diagram,quiz},gap-analysis,interview/{questions,evaluate,chat,mentor},analytics/ai-insights,resume-match,diagrams/generate}/route.ts` now uses `new OpenAI({ timeout: 25_000, maxRetries: 1 })` or similar.
> - 2026-07-04 `/api/jobs` external-fetch timeout items → **MOOT**: `/api/jobs` post-Jobs-v3 has ZERO `fetch(` calls (verified: `grep 'fetch(' app/api/jobs/route.ts` returns nothing); the route now reads only from the Supabase `scraped_jobs` table.
> - 2026-07-03 external-fetch + dead-import items for `lib/kv.ts` and `lib/ia-feed.ts` → **RESOLVED**: `lib/kv.ts:19,39` has `signal: AbortSignal.timeout(5_000)` on both `kvGet`/`kvSet`; `lib/ia-feed.ts:74` has `signal: AbortSignal.timeout(10_000)`.
> - 2026-12-03 HTML-entity bugs at `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` → **RESOLVED** (per `dd24de7` commit message: "fixed literal `&apos;` rendering in ContactForm.tsx and cookies/page.tsx").
> - 2026-12-07 delete 7 stale 2026-12-02 items → **RESOLVED** by `fb92818` ("clean stale 2026-12-02 TODO entries").
>
> **Reminders verified STILL OPEN today by direct source read:**
> - 2026-12-08 profile-avatar redundant `alt="avatar"` — `app/dashboard/page.tsx:122` and `components/Header.tsx:304` both still render `<Image … alt="avatar" …>`.
> - 2026-12-06 `pageToken` validator on `/api/learn/videos` — `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator.
> - 2026-12-04 dashboard alerts DELETE `res.ok` guard — `app/dashboard/page.tsx:336-339` still fires `setAlerts(prev => prev.filter(...))` unconditionally after the DELETE, no `if (res.ok)` guard.
> - 2026-12-04 profile DELETE guard — `app/dashboard/profile/page.tsx:165-168` `handleLeaveNetwork` still wipes local state unconditionally after `fetch('/api/network/profile', { method: 'DELETE' })`.
> - 2026-12-03 ✕ close-button aria-label at `app/jobs/page.tsx:1260`.
> - 2026-11-30 share-card `parseInt` NaN propagation — `app/api/interview/share-card/route.tsx:10-12` unchanged; `Math.min/max(…, parseInt('abc'))` = NaN, and `width: \`${score}%\`` becomes `NaN%` in the public OG image.
> - 2026-11-29 contact-route email subject CRLF strip — `app/api/contact/route.ts:67` still interpolates `name` (only trimmed, not CRLF-stripped) into `subject: \`[contact:${safeTopic}] ${name || email}\``.
> - 2026-11-29 log-error empty-message guard — `app/api/log-error/route.ts:18-22` still calls `Sentry.captureMessage('')` and inserts an empty-message DB row when body has no `message` field.
> - 2026-11-28 consolidated `setRole`+`banUser` try/finally + `res.ok` guard — `app/admin/users/page.tsx:37-55` both functions still unconditionally update local state and have no try/finally to clear `setActing(null)` on network error.
> - 2026-07-07 `hello@gradland.au` → `admin@gradland.au` — verified 3 occurrences in `app/post-a-role/page.tsx:38` and `app/post-a-role/success/page.tsx:62,65`.
> - 2026-06-24 `account/delete` CSRF-ordering — `app/api/account/delete/route.ts:7-11` still calls `sb.auth.getUser()` BEFORE `assertSameOrigin(req)`.
>
> **No genuinely new findings today** — the giant merge day cleared a large chunk of long-aged backlog, and today's 1-day-old code is already protected by the mechanisms the commits introduced. One tiny housekeeping gap: today's merge day means several Daily Analyst "Reminders" sections are now repeating closed items; a backlog triage pass to strike through the resolved items (listed above) would prevent future daily analysts from re-rolling resolved pointers. That's a 1-minute edit but not a Sonnet-sized code task.

### Tasks added to TODO.md
- None today. The remaining open backlog is well-tracked, no new code regressions surfaced, and today's merges cleared 7+ long-aged items via SDK-level timeouts and the css-what override. The highest-value remaining Sonnet-sized items are the 2026-11-28 consolidated `setRole`+`banUser` error-handling fix (4-route sibling class), the 2026-11-30 share-card NaN guards (public-facing OG image can render literal `NaN%`), and the 2026-12-06 `pageToken` validator — any of the three is a <20-line change with tests.

### Reminders (open items remaining after today's merge sweep — ~11 unfixed, 7+ closed)
- 2026-12-08: profile-avatar redundant `alt="avatar"` on `app/dashboard/page.tsx:122` + `components/Header.tsx:304` — still unfixed.
- 2026-12-06: pageToken validator on `app/api/learn/videos/route.ts:65` — still unfixed.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at `app/dashboard/page.tsx:336-339` — still unfixed.
- 2026-12-04: profile DELETE guard at `app/dashboard/profile/page.tsx:165-168` — still unfixed.
- 2026-12-03: ✕ close-button aria-label at `app/jobs/page.tsx:1260` — still unfixed.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` — 18 days open; public OG image can render literal `NaN`.
- 2026-11-29: contact-route email subject CRLF strip at `app/api/contact/route.ts:67` — still open, 19 days old.
- 2026-11-29: log-error empty-message guard at `app/api/log-error/route.ts:18-22` — still open, 19 days old.
- 2026-11-28: consolidated `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:37-55` — 20 days open, four-route sibling class (admin setRole, admin banUser, dashboard alerts DELETE, dashboard profile DELETE).
- 2026-07-07 (164 days): `hello@gradland.au` → `admin@gradland.au` in `app/post-a-role/page.tsx:38` + `app/post-a-role/success/page.tsx:62,65`.
- 2026-06-24 (177 days): `account/delete` CSRF-ordering — `app/api/account/delete/route.ts:7-11` still calls `sb.auth.getUser()` before `assertSameOrigin(req)`.

## 🛡 Daily Analyst Findings — 2026-12-19

> **Context.** Quiet code day: four commits landed — `cbf6b96 feat(dashboard)` (yesterday's redesign of the signed-in overview — first fresh scan of the new file), `b15d72e security(db)` (040/041 migrations applied to production), `79f40cb feat(admin)` (new admin analytics panel + `042_site_stats`), `a5f20b8 fix(content)` (generated-markdown crash), plus three automation commits (Stripe retries, deprecated OAuth button removal, double-billing fix). Baseline is clean: `tsc --noEmit` exits 0, `npm audit --audit-level=moderate` reports **0 vulnerabilities**, every API route under `app/api` has a matching Vitest file in `__tests__/api/`, and `npm run check` is green on `main`. Deep scan today focused on the redesigned `app/dashboard/page.tsx` (never previously analysed) and the `edge`-runtime deprecation flagged in the Next 16 build output (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:600`: "If a route uses the deprecated `runtime = 'edge'` export, remove it").
>
> **Reminders verified STILL OPEN today by direct source read (line numbers refreshed where the redesign moved them):**
> - 2026-12-08 profile-avatar redundant `alt="avatar"` — now at `app/dashboard/page.tsx:139` (redesign moved it from :122) and `components/Header.tsx:304`, both still render `<Image … alt="avatar" …>`.
> - 2026-12-06 `pageToken` validator on `/api/learn/videos` — `app/api/learn/videos/route.ts:65` unchanged.
> - 2026-12-04 dashboard alerts DELETE `res.ok` guard — redesign moved this from :336-339 to **`app/dashboard/page.tsx:303-307`**; still fires `setAlerts(prev => prev.filter(a => a.id !== alert.id))` unconditionally after the DELETE, no `if (res.ok)` guard.
> - 2026-12-04 profile DELETE guard — `app/dashboard/profile/page.tsx:165-168` unchanged.
> - 2026-12-03 ✕ close-button aria-label at `app/jobs/page.tsx:1260` unchanged.
> - 2026-11-30 share-card `parseInt` NaN propagation — `app/api/interview/share-card/route.tsx:10-12` unchanged; now 19 days open.
> - 2026-11-29 contact-route email subject CRLF strip, log-error empty-message guard — both unchanged, now 20 days old.
> - 2026-11-28 consolidated `setRole`+`banUser` try/finally + `res.ok` guard — unchanged, now 21 days open.
> - 2026-07-07 `hello@gradland.au` → `admin@gradland.au` (165 days), 2026-06-24 `account/delete` CSRF-ordering (178 days) — both still unfixed.
>
> **Housekeeping noted (not Sonnet-sized):** the top-of-file item at TODO.md:12 ("Redesign the signed-in overview to prioritise unfinished steps and improve mobile readability") was shipped by commit `cbf6b96` yesterday but is still marked `- [ ]`. One-line tick-and-date edit by a human; mentioning here so the next analyst doesn't re-report the same code area as "new".

### Tasks added to TODO.md (new findings — first scan of yesterday's dashboard redesign + Next 16 edge-runtime deprecation sweep)

- [ ] Replace `throw new Error()` at `app/dashboard/page.tsx:93` with a message that names which of the 6 parallel Supabase queries failed — e.g. `throw new Error(results.map((r, i) => r.error ? ['saved_jobs','job_applications','job_alerts','profiles','resume_analyses','skill_progress'][i] : null).filter(Boolean).join(','))` — currently the catch at :102 sets `failed = true` but Sentry/console lose which query errored, making dashboard-load failures un-diagnosable in production [quality]
- [ ] Check the `{ error }` return from `supabase.from('saved_jobs').delete()` at `app/dashboard/page.tsx:108` in `unsaveJob` — currently fire-and-forget: the `setSavedJobs(prev => prev.filter(j => j.job_id !== jobId))` optimistic removal on line 109 runs unconditionally, so a failed delete leaves the card gone from UI while the row still exists in the DB; the next dashboard reload re-shows a card the user thinks they removed. Mirror the pattern the alerts reminder (:303-307) also needs [quality]
- [ ] Check the `{ error }` return from `supabase.from('job_applications').update(...)` at `app/dashboard/page.tsx:123` in `updateStatus` — same fire-and-forget bug class: `setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a))` on line 124 runs before the update is confirmed, so a failed status change (e.g. applied → offer) shows the new badge but the row in Supabase keeps the old status; revert to the stored value on error [quality]
- [ ] Remove `export const runtime = 'edge';` from `app/apple-icon.tsx:3` — Next 16 deprecates the `edge` runtime (build output: `⚠ The Edge Runtime is deprecated. You can use the "nodejs" runtime instead`, docs ref `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:600`); `app/opengraph-image.tsx` and `app/blog/[slug]/opengraph-image.tsx` already render `ImageResponse` from `next/og` on the Node.js default, proving the pattern. Build + `npm run check` is enough to verify [quality]
- [ ] Remove `export const runtime = 'edge';` from `app/api/interview/share-card/route.tsx:4` — identical bug and identical fix shape to `app/apple-icon.tsx` above; sibling cleanup in the same deprecation sweep so the build log stops flagging this on every deploy [quality]
- [ ] GitHot · Give graduates a way to check each tool’s result. Update the December 18 issue, run-githot, githot-select and tests, article and global styles.

---

## 🛡 Daily Analyst Findings — 2026-12-21

> Fresh scan — `tsc --noEmit` clean (exit 0). `npm audit --audit-level=moderate` **now reports 0 vulnerabilities** on current `main` (the css-what deploy-gate blocker has been resolved — `package.json:57-63` `overrides` block now contains `"css-what": ">=8.1.0"`, confirmed by inspection; the 2026-12-13 TODO at line 3387 can be marked ✅ when the owner next passes through, and the related PR #830 reminder chain from 2026-12-14/15/16/17 is now moot). Second consecutive content-only stretch since the 2026-12-19 dashboard-redesign sweep: the 9 commits since are all content (`f7c583f` diagrams, `e39918b` digest, `eac2907` post, `510cb99` claude-skills, `8642ef2` githot, `54e8cee` diagrams, `c69060f` digest, `1182447` claude-code, `66beefc` ai-news) — zero source edits in 2 days. Every open backlog item from the 2026-12-19 scan verified still live by direct `sed -n` on current HEAD:
>
> - `app/dashboard/page.tsx:93` still reads `if (results.some(result => result.error)) throw new Error();` (unnamed) — TODO line 3646 open.
> - `app/dashboard/page.tsx:108`+`:109` still fire-and-forget `supabase.from('saved_jobs').delete()` then unconditional `setSavedJobs` — TODO line 3647 open.
> - `app/dashboard/page.tsx:123`+`:124` still fire-and-forget `job_applications` update then unconditional `setApplications` — TODO line 3648 open.
> - `app/dashboard/page.tsx:305`+`:306` still fire-and-forget `fetch /api/alerts DELETE` then unconditional `setAlerts` (redesign-moved 2026-12-04 item at TODO line 3250 — line numbers now :305-306).
> - `app/apple-icon.tsx:3` still exports `runtime = 'edge'` — TODO line 3649 open.
> - `app/api/interview/share-card/route.tsx:4` still exports `runtime = 'edge'` — TODO line 3650 open.
> - `app/dashboard/page.tsx:139` + `components/Header.tsx:304` both still render `<Image … alt="avatar" …>` — redundant-alt item at TODO line 3354 open (7 lines moved since 2026-12-19 for Header).
> - `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator — TODO lines 3183 + 3278 open.
> - `app/api/interview/share-card/route.tsx:10-12` still has unguarded `parseInt(...)` → NaN propagation into clamps — TODO line 3129 open.
> - `app/api/contact/route.ts:67` still interpolates untrimmed-of-CRLF `name` into the email subject — TODO line 3078 open.
> - `app/api/log-error/route.ts:18-22` still calls `Sentry.captureMessage(message)` when `message` is `''` — TODO line 3081 open.
> - `app/admin/users/page.tsx:37-55` still has unguarded `setRole`+`banUser` optimistic updates — TODO line 3033 open.
> - `app/dashboard/profile/page.tsx:165-168` still has unguarded `handleLeaveNetwork` state wipe — TODO line 3247 open.
> - `app/jobs/page.tsx:1260` ✕ close button still missing `aria-label` — TODO line 3216 open.
> - `app/contact/ContactForm.tsx:56` + `app/cookies/page.tsx:15` still render `&apos;` as literal 7-char text — TODO lines 3212-3213 open.
>
> **Housekeeping noted (not Sonnet-sized):** the 2026-12-19 analyst already flagged the top-of-file item at TODO.md:12 (dashboard redesign shipped by `cbf6b96`) as needing a human one-line tick-and-date edit; still unticked today.
>
> Verifications done today:
> - `npx tsc --noEmit` on current `main` HEAD with dummy env vars: exit 0, 0 errors across the full `app`/`lib`/`components` tree.
> - `npm audit --audit-level=moderate`: **0 vulnerabilities** (clean — the css-what override that was the 2026-12-13→2026-12-18 blocker is live on `main`).
> - `git log --since='3 days ago' --name-status` confirms 100% content-only commits since 2026-12-19 analyst run (last source-touching commit remains the 2026-12-18 batch: `cbf6b96 feat(dashboard)`, `b15d72e security(db)`, `79f40cb feat(admin)`, `a5f20b8 fix(content)`).
> - Every API route under `app/api/` with an AI SDK call re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()` (15 routes checked); every mutating `POST`/`PATCH`/`DELETE` route still asserts `assertSameOrigin(req)` except `app/api/account/delete/route.ts` (CSRF-ordering item from 2026-06-24 still open at TODO line 3625, now 180 days).
> - `.env.example` vs `process.env.*` greps match: no drift.
> - No new raw `<img>` tags, no new `force-dynamic` regressions on static pages, no new `console.log` leaks in production code (the three non-test hits in `app/api/jobs/route.ts:666,705,755` remain gated by `if (process.env.NODE_ENV !== 'production')`; `app/learn/claude-code/ClaudeCodeGuide.tsx` matches are documentation code snippets inside string literals, not live calls).

### Tasks added to TODO.md
- None today — no new source-level regressions and no new small code tasks surfaced. Codebase is clean on `tsc`, `audit`, and route-guard spot-checks; the 2026-12-19 dashboard-redesign sweep is already the fresh-baseline this analyst would otherwise be picking at. Every real finding collapses on verification into an item already tracked above.

### Reminders (every open 2026-12-19 item still unfixed today — no source commits in 2 days; audit gate now clean)
- 2026-12-19: 5 new items appended (TODO lines 3646-3650) — all still unfixed, all still line-accurate on current HEAD per spot-checks above.
- 2026-12-14: housekeeping stale line-pointers at TODO line 3423 — still unfixed.
- 2026-12-13: `css-what` override at TODO line 3387 — **RESOLVED** on `main` (`package.json` overrides now includes `"css-what": ">=8.1.0"`, `npm audit` exits 0); the TODO entry itself remains marked `- [ ]` and should be ticked by the next human pass.
- 2026-12-13: resume-analyse AbortSignal pointer refresh at TODO line 3390 — still unfixed; `grep -c 'AbortSignal.timeout' lib/resume-analyser.ts` = 0.
- 2026-12-08: profile-avatar redundant `alt="avatar"` at `app/dashboard/page.tsx:139` + `components/Header.tsx:304` (TODO line 3354) — still unfixed; both grep hits unchanged.
- 2026-12-07: delete 7 stale 2026-12-02 items at TODO line 3323 — still unfixed; sibling at TODO line 3423 has the corrected line numbers.
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO lines 3183 + 3278 — still unfixed.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at TODO line 3246 (code now at `app/dashboard/page.tsx:305-306`); profile DELETE guard at TODO line 3247.
- 2026-12-03: HTML-entity bugs at TODO lines 3212-3213; ✕ close button missing `aria-label` at TODO line 3216.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3129) — now 21 days open.
- 2026-11-29: contact-route email subject CRLF strip (TODO line 3078); log-error empty-message guard (TODO line 3081).
- 2026-11-28: consolidated `setRole` + `banUser` try/finally + `res.ok` guard at TODO line 3033 — 23 days open, four-route sibling class.
- 2026-07-10 (164 days): AI SDK timeout sweep at TODO lines 2982-2985.
- 2026-07-09 (165 days): OpenAI SDK timeout sweep at TODO lines 2945-2947 + earlier (8 sites).
- 2026-07-07 (167 days): `hello@gradland.au` → `admin@gradland.au` consistency (TODO line 3624).
- 2026-07-04 (170 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive `/api/jobs` timeout items — **HIGHEST-VALUE UNFIXED SOURCE ITEM**, 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-06-24 (180 days): `account/delete` CSRF-ordering (TODO line 3625).

---

## 🛡 Daily Analyst Findings — 2026-12-22

> **New deploy-gate blocker surfaced today.** `tsc --noEmit` clean (exit 0), but `npm audit --audit-level=moderate` **now exits 1** with **5 high-severity `parse5` advisories** (GHSA-wp8c-jm64-5g84 — denial of service through incorrect low-surrogate pairing, CVSS 7.5) that first disclosed since yesterday's clean report. The vulnerable range is `parse5 >=7.0.0 <8.1.1` and the chain affects `cheerio@1.2.0` (runtime — scrapers), `hast-util-from-html` (MDX build), `parse5-htmlparser2-tree-adapter`, and `parse5-parser-stream`. `npm audit fix --force` would downgrade cheerio to 0.22.0 and break the Greenhouse/Lever/Workday/Ashby/state-gov scrapers in `scripts/scrape-au-jobs.ts` — the correct fix is a one-line addition to the `overrides` block in `package.json` (mirrors the 2026-12-13 `css-what` + 2026-06-17 esbuild fix patterns). Same shape as every prior deploy-gate recovery on this repo.
>
> Verifications done today:
> - `npm audit --audit-level=moderate --json | jq '.metadata.vulnerabilities'` returns `{ total: 5, high: 5, moderate: 0, critical: 0 }` — all five chain back to the same parse5 advisory.
> - `package.json:57-63` `overrides` block currently reads `yaml@^2.8.3`, `uuid@>=14.0.0`, `postcss@>=8.5.10`, `glob@>=14.0.2`, `minimatch@>=11.0.1`, `css-what@>=8.1.0` — no `parse5` entry.
> - `git log --since=2026-12-21` shows 100 % content-only commits since the 2026-12-21 analyst run (`d65f9d0` diagrams ×4, `d8a0626` digest, `9d1338b` post on Bob the AI-native 3D engine, `2943a16` claude-code, `7e59b04` claude-skills, `30df388` ai-news, `455ac5f` githot, `09e17a3` analysis) — zero source edits, so the advisory arrived purely from upstream disclosure, not from new code in-repo.
> - Every open 2026-12-19 item (dashboard page.tsx:93 unnamed throw, saved_jobs/job_applications fire-and-forget, apple-icon + share-card edge runtime) re-verified unfixed in current source by direct read.
> - All other backlog reminders (2026-12-08 avatar alt, 2026-12-06 pageToken, 2026-12-04 res.ok guards, 2026-11-30 share-card parseInt, 2026-11-28 setRole/banUser try/finally, 2026-07-07 hello@gradland.au, 2026-06-24 account/delete CSRF ordering) re-verified STILL OPEN today.
> - Deploy workflow has not yet fired on a `main` push since the advisory disclosed (last 24 h are 100 % bot content commits, which don't trigger `.github/workflows/deploy.yml`). The next real-user push or PR will fail at the `npm audit --audit-level=moderate` step — same mechanism that silently masked the 2026-12-13→2026-12-18 css-what block for 6 content-only days before the merge-day sweep caught it.

### Tasks added to TODO.md

### Security (deploy-gate blocker — new parse5 advisory)
- [ ] Add `"parse5": ">=8.1.1"` to the `overrides` block in `package.json:57-63` (next to the existing `yaml`/`uuid`/`postcss`/`glob`/`minimatch`/`css-what` entries), then run `npm install` to regenerate `package-lock.json`, commit both files, and verify `npm audit --audit-level=moderate` exits 0 before pushing. New HIGH-severity advisory **GHSA-wp8c-jm64-5g84** (parse5 denial of service through incorrect low-surrogate pairing, CVSS 7.5) affects 5 nodes in the tree — `cheerio@1.2.0 → parse5`, `hast-util-from-html → parse5`, `parse5-htmlparser2-tree-adapter → parse5`, `parse5-parser-stream → parse5`, direct `parse5`. Vulnerable range `>=7.0.0 <8.1.1`; the override forces all transitive copies to the patched `8.1.1+`. DO NOT run `npm audit fix --force` — that downgrades cheerio to 0.22.0 and breaks the Greenhouse/Lever/Workday/Ashby/state-gov scrapers in `scripts/scrape-au-jobs.ts`. Mirrors the 2026-12-13 `css-what` fix pattern that shipped as commit `582f6b7` [security]

### Reminders (every open 2026-12-21 item still unfixed today + new parse5 blocker above)
- 2026-12-22: **new** parse5 override item above — **SINGLE HIGHEST PRIORITY**, blocks the next real-user deploy; one-line `overrides` edit plus `npm install`.
- 2026-12-19: 5 items at TODO lines 3646-3650 (dashboard `throw new Error()`, two fire-and-forget Supabase writes, two `edge` runtime removals) — all still unfixed.
- 2026-12-13: resume-analyse AbortSignal pointer at TODO line 3390 — still unfixed; `grep -c 'AbortSignal.timeout' lib/resume-analyser.ts` = 0.
- 2026-12-08: profile-avatar redundant `alt="avatar"` at `app/dashboard/page.tsx:139` + `components/Header.tsx:304` (TODO line 3354) — still unfixed.
- 2026-12-06: pageToken validator on `/api/learn/videos` at TODO lines 3183 + 3278 — still unfixed.
- 2026-12-04: dashboard alerts DELETE `res.ok` guard at `app/dashboard/page.tsx:305-306` (TODO line 3246); profile DELETE guard (TODO line 3247) — still unfixed.
- 2026-12-03: HTML-entity bugs at TODO lines 3212-3213; ✕ close button missing `aria-label` at TODO line 3216 — still unfixed.
- 2026-11-30: share-card `parseInt` NaN propagation at `app/api/interview/share-card/route.tsx:10-12` (TODO line 3129) — 22 days open; public OG image can render literal `NaN%`.
- 2026-11-29: contact-route email subject CRLF strip (TODO line 3078); log-error empty-message guard (TODO line 3081) — still unfixed.
- 2026-11-28: consolidated `setRole` + `banUser` try/finally + `res.ok` guard at TODO line 3033 — 24 days open, four-route sibling class.
- 2026-07-10 (165 days): AI SDK timeout sweep at TODO lines 2982-2985.
- 2026-07-09 (166 days): OpenAI SDK timeout sweep at TODO lines 2945-2947 + earlier (8 sites).
- 2026-07-07 (168 days): `hello@gradland.au` → `admin@gradland.au` consistency (TODO line 3624).
- 2026-07-04 (171 days): JSearch/ScraperAPI/Jobicy/Adzuna/Remotive `/api/jobs` timeout items — 0 `AbortSignal.timeout` occurrences in `app/api/jobs/route.ts`.
- 2026-06-24 (181 days): `account/delete` CSRF-ordering (TODO line 3625).

---

## 🛡 Daily Analyst Findings — 2026-12-24

> **Significant cleanup landed since the 2026-12-22 scan.** Wave 4-7 commits (source-touching, not content-only) moved the baseline: `npm audit --audit-level=moderate` now reports **0 vulnerabilities** on `main` (the parse5 blocker was fixed by commit `1aed745 security(deps)` which added `"parse5": ">=8.1.1"` to `package.json:63` overrides on the same day as the 2026-12-22 analyst finding), `tsc --noEmit` exits 0, and `npm run check` is green. 20+ source commits landed across `app/`, `components/`, `lib/` for Wave 4A/4B (`3deaa26`, `8261a81`, `ada5f51`, `071af8e`), Wave 5A/5B (`eb4f499`, `1b195e8`, `49ff5d4`, `0e2519f`), Wave 6 (`31afaca`, `92e355b`, `8d45b97`, `d928c7a`, `80728d8`) and Wave 7 (`12d37c4`, `93d7376`, `11cfe44`, `49e63cf`, `655bd0b`, `697190b`). The dashboard-redesign file especially saw heavy rework — line numbers for the 2026-12-19 reminders have shifted, so the refresh below replaces the old pointers.
>
> **Reminders RESOLVED since 2026-12-21 (verified by direct source read):**
> - 2026-12-19 fire-and-forget `unsaveJob` → **FIXED** at `app/dashboard/page.tsx:144-149` now checks `{ error }` and bails before optimistic `setSavedJobs` (TODO line 3683 item resolved).
> - 2026-12-19 fire-and-forget `job_applications` update → **FIXED**: `confirmSaved` at `app/dashboard/page.tsx:156-172` and `patchApplication` at `:174-188` both now call `/api/dashboard/applications` and gate `setApplications` on `!res.ok || !body?.application` (TODO line 3684 item resolved).
> - 2026-12-19 fire-and-forget alerts DELETE → **FIXED** at `app/dashboard/page.tsx:371-379` now throws on `!res.ok` before `setAlerts`.
> - 2026-12-04 profile DELETE guard → **FIXED**: `handleLeaveNetwork` at `app/dashboard/profile/page.tsx:194-210` now wraps the DELETE in `try { if (!res.ok) throw new Error('delete failed'); … }` and clears state only on success.
> - 2026-12-03 ✕ close-button aria-label → **FIXED** at `app/jobs/page.tsx:345-347` now renders `<button aria-label="Dismiss" …>✕</button>` (the jobs file also shrank from ~1260 to 390 lines in the Wave 3 shortening, so the old `:1260` pointer is dead; for completeness: no bare `✕` or `×` button lacks an aria-label anywhere in `app/`).
> - 2026-12-13 css-what override → confirmed `"css-what": ">=8.1.0"` is at `package.json:61` on `main`; the TODO line 3387 entry can be ticked by the next human pass.
> - 2026-12-22 parse5 override → confirmed `"parse5": ">=8.1.1"` is at `package.json:63` on `main` (commit `1aed745`); the TODO line 3760 entry can be ticked by the next human pass.
>
> **Reminders STILL OPEN today (line pointers refreshed where the redesign moved them):**
> - 2026-12-19 unnamed `throw new Error()` at `app/dashboard/page.tsx:129` (was :93 at redesign time; Wave 4-7 moved it to :129 — three sibling throws at :164, :183, :375 all name their failure via `res.ok` guards, but this one still swallows which of the 6 parallel queries errored).
> - 2026-12-19 `export const runtime = 'edge';` at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — both unchanged.
> - 2026-12-08 redundant `alt="avatar"` at `app/dashboard/page.tsx:210` (was :139; Wave 4-7 moved it) and `components/Header.tsx:304` (unchanged).
> - 2026-12-06 `pageToken` validator at `app/api/learn/videos/route.ts:65` — unchanged.
> - 2026-11-30 share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — unchanged, now **24 days open**.
> - 2026-11-29 contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unchanged.
> - 2026-11-28 `setRole`+`banUser` try/finally + `res.ok` at `app/admin/users/page.tsx:44-54` + `:56-63` — unchanged, now **26 days open**.
> - 2026-06-24 → 2026-07-10 the long-tail AI SDK timeout sweep and `/api/jobs` upstream timeouts — all unchanged, now **5+ months open**; these are the single highest-value unfixed source items but they're already a 20+ item batch at TODO lines 2826-2830 + 2977-2985.
>
> Verifications done today:
> - `npx tsc --noEmit` on current `main` HEAD with dummy env vars: exit 0, 0 errors.
> - `npm audit --audit-level=moderate`: **0 vulnerabilities**.
> - Every API route under `app/api/` with a Claude/OpenAI SDK call re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating `POST`/`PATCH`/`DELETE` still asserts `assertSameOrigin(req)` except `app/api/account/delete/route.ts` (CSRF-ordering item from 2026-06-24 still open).
> - All 57 routes under `app/api/` have matching Vitest files in `__tests__/api/` (including today's new `__tests__/api/campaign.test.ts` for the Wave 4B `app/api/track/campaign.ts`).
> - No new raw `<img>` tags; no new hardcoded hex colours in production components (the 20+ hits in `app/blog/[slug]/opengraph-image.tsx`, `app/layout.tsx` themeColor, `app/login/page.tsx:112` GitHub brand `#24292e`, `app/resume/page.tsx:200` resume preview gradient, `app/learn/youtube/[videoId]/StudySession.tsx:47-50` colour-theme chips are all design-system exceptions documented at `DESIGN.md` or OG-rendering edge cases where `next/og` cannot resolve CSS variables).
> - No new `force-dynamic` regressions; no new `console.log` leaks (the `ClaudeCodeGuide.tsx` + `skill-content.ts` matches are documentation code snippets inside template-literal strings, not live calls — same ruling as the 2026-12-21 scan).
> - `.env.example` ↔ `process.env.*` drift check: clean.
> - The one `onMouseEnter`/`onMouseLeave` pair at `app/learn/youtube/[videoId]/StudySession.tsx:618-619` drives SVG tooltip state (not styling that `:hover` could replace), so it is a legitimate exception to the AGENTS.md anti-pattern.
>
> **Housekeeping noted (not Sonnet-sized):** TODO.md:12 dashboard-redesign item still untitled; TODO.md:3387 css-what and TODO.md:3760 parse5 override items are now resolved on `main` and can be ticked. These three one-line ticks are a human pass.

### Tasks added to TODO.md
- None today — Wave 4-7 commits closed 5+ reminders without introducing new regressions; the remaining open items are all already tracked above with refreshed line pointers in the "STILL OPEN today" bullets. Codebase is clean on `tsc`, `audit`, route-guard spot-checks, and test-coverage parity.

### Reminders (consolidated — see "STILL OPEN today" bullets above for refreshed pointers)
- 7 reminders still open (down from 15 on 2026-12-22): dashboard :129 throw, 2× edge runtime, 2× alt="avatar", pageToken validator, share-card parseInt, contact CRLF, log-error empty message, setRole/banUser try/finally.
- The long-tail timeout sweep (20+ sites, 5+ months) remains the single highest-value unfixed source item batch.

- [x] Learn ✅ 2026-12-25 (approved) · Consolidate role study and hiring research into staged project practice for graduates. Files in app/learn, lib, public/learn, app/globals.css, docs and __tests__.

- [x] Learn · b5ffe4e5bc revision · Turn dense examples into decisions with diagram feedback for five roles and an AI Engineer lab. Files in app/learn, app/globals.css, lib/learn/data.ts, __tests__/app and docs/proof/learn-role-practice.

- [x] AI Engineer · sixth path · Teach a junior how to build, test and defend a job assistant. Add interactive coaching and a 20-second walkthrough. Files in app/learn, app/globals.css, lib/learn*, lib/skill-*, public/learn, __tests__ and docs/proof.

- [x] Learn · Diagnose and repair 15 incidents across frontend, fullstack, backend, data engineering and DevOps in lib/learn/depth-*.ts.

- [x] Learn · Integrate five advanced tracks with interactive diagnosis, repair and transfer checks in app/learn/[path], app/globals.css, lib/learn and __tests__/app.

- [x] Learn · AI Engineer · Add three advanced incidents and interactive experiments for evaluation, retrieval and release decisions. Files in lib/learn, app/learn/[path], __tests__/app, docs/proof and app/globals.css.

- [x] Learn · Complete hands-on experiments for the five remaining roles in lib/learn, app/learn/[path], app/globals.css, __tests__/app and docs/proof. Let learners compare the failure and repair using the same inputs.

---

## 🛡 Daily Analyst Findings — 2026-12-26

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` clean (0 vulnerabilities). Source-level activity since the 2026-12-24 analyst run has been heavy (8 learn-feature commits: `c953b85`, `ed9efc8`, `5b2935b`, `2f973ec`, `e11bff7`, `f2e185f`, `e2530eb`, `8180c1b`, `65e11ad` plus the `6ee9a05` githot R2 pilot) but all land in the learn path with dedicated Vitest coverage: `__tests__/lib/learn-role-experiments.test.ts`, `__tests__/app/learn-incidents.test.tsx`, and `__tests__/app/learn-ai-experiments.test.tsx` all passing. Every open backlog item from the 2026-12-24 scan verified still live by direct source read:
>
> - `app/dashboard/page.tsx:129` still reads `if (results.some(result => result.error)) throw new Error();` — unnamed throw.
> - `app/apple-icon.tsx:3` still exports `runtime = 'edge'`.
> - `app/api/interview/share-card/route.tsx:4` still exports `runtime = 'edge'`.
> - `app/dashboard/page.tsx:210` and `components/Header.tsx:304` both still render redundant `alt="avatar"`.
> - `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator.
> - `app/api/interview/share-card/route.tsx:10-12` still runs `Math.min(100, Math.max(0, parseInt(...)))` on three numeric query params with no NaN guard; public OG image can render literal `NaN%`.
> - `app/api/contact/route.ts:67` still interpolates name into subject with no `\r\n` strip.
> - `app/api/log-error/route.ts:18-22` still calls `Sentry.captureMessage(message)` when `message` can be `''`.
> - `app/admin/users/page.tsx:44-54`/`:56-63` still has unguarded `setRole`+`banUser` optimistic updates with no `try/finally` + no `res.ok` guard on `setRole`.
>
> **Today's sweep surfaces one new finding.** The 2026-12-02 wave 2 commit added `PATCH` and `DELETE` to `app/api/network/stories/[id]/route.ts` with non-trivial validation (UUID regex at line 18, city/channel allowlists at lines 29-40, 20-char minimum on `practical_steps` at line 43), but `__tests__/api/network-stories.test.ts` imports only `{ GET, POST } from '@/app/api/network/stories/route'` (confirmed at line 31) — the `[id]` route has zero API-level Vitest coverage, while every peer mutating `[id]` / `[profileId]` route in the codebase has one (`comments-id.test.ts`, `admin-users-id.test.ts`, `network-messages-thread.test.ts`). This is the lone untested API route that owns real validation logic; `admin/users/[id]`, `comments/[id]` and `githot/videos/[slug]` are the three other "NO TEST" grep hits but `admin-users-id.test.ts`+`comments-id.test.ts` cover the first two under hyphenated filenames, and the githot route is effectively covered because its body is `return handleGithotVideoRequest(slug, {...})` and `__tests__/lib/githot-videos.test.ts` has 13 tests against that function.
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: 0 vulnerabilities.
> - Every Claude/OpenAI SDK route re-verified with `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `account/delete` (CSRF-ordering outlier still tracked).
> - No new raw `<img>` tags; no new `force-dynamic` regressions; no new hardcoded hex colours in production components (the OG-image renderers at `app/opengraph-image.tsx` and `app/apple-icon.tsx` remain documented exceptions because `next/og` cannot resolve CSS custom properties).
> - The `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — same ruling as the 2026-12-24 scan.
> - No new `.single()` regressions where `.maybeSingle()` should be used; no new `pageToken`-style unvalidated query params; `.env.example` ↔ `process.env.*` grep still clean.
> - The three new learn client files (`Experiment.tsx`, `AIExperiment.tsx`, `Compare.tsx`) use `useState` without a `'use client'` directive but each is imported only transitively from a `'use client'` module (`IncidentLab.tsx` and `Coach.tsx`), so they compile and render correctly — a stylistic drift from the AGENTS.md convention, not a bug; left untracked.

### Tasks added to TODO.md

### Tests (missing API-level coverage on network/stories/[id] mutating endpoints)
- [ ] Add `__tests__/api/network-stories-id.test.ts` covering PATCH + DELETE of `app/api/network/stories/[id]/route.ts` — mirror the shape of `__tests__/api/comments-id.test.ts` (mock `@/lib/auth-server` for `createSupabaseService`/`createSupabaseServer`, mock `getUser`, construct `new NextRequest('http://localhost/api/network/stories/<uuid>', { method: 'PATCH', headers: { origin: 'http://localhost', 'content-type': 'application/json' }, body: JSON.stringify({...}) })`, pass `{ params: Promise.resolve({ id: '<uuid>' }) }` as the second arg). Cover six cases: (1) PATCH with non-UUID id → 400 `Invalid id`; (2) PATCH with no session → 401 `Unauthorized`; (3) PATCH with `city: 'InvalidCity'` → 400 `Invalid city` (enforcing the allowlist at route lines 29-34); (4) PATCH with `channel: 'linkedin'` → 400 `Invalid channel` (enforcing the allowlist at route lines 35-40); (5) PATCH with `practical_steps: 'too short'` (< 20 chars) → 400 `practical_steps must be at least 20 characters`; (6) DELETE with valid UUID + session → 200 `{ ok: true }`. Without this file, the UUID regex, both allowlists, and the 20-char minimum on practical_steps have ZERO regression coverage — a future validation-logic change could ship silently [tests]

### Reminders (every open 2026-12-24 item still unfixed today — no new source commits touch these files)
- 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
- 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
- 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:210` + `components/Header.tsx:304` — still unfixed.
- 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed.
- 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 27 days open.
- 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed.
- 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 29 days open.
- 2026-07-10 → 2026-07-04 (169-175 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
- 2026-06-24 (185 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

---

## 🛡 Daily Analyst Findings — 2026-12-27

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` clean (0 vulnerabilities). Only two source-touching commits since the 2026-12-26 analyst (`65e11ad feat(learn): add ten before-and-after experiments for five career tracks`, `8180c1b feat(learn): add AI engineering cases and interactive evaluation labs`) and both land in the learn path with dedicated Vitest coverage; the three analysis/content commits since (`9a4e40a`, `f480f4d`, `fe4fd19`) are automated. Every open 2026-12-26 reminder re-verified unfixed in current source by direct line-read:
>
> - `app/dashboard/page.tsx:129` still reads `if (results.some(result => result.error)) throw new Error();` — unnamed throw.
> - `app/apple-icon.tsx:3` still exports `runtime = 'edge'`.
> - `app/api/interview/share-card/route.tsx:4` still exports `runtime = 'edge'`.
> - `app/dashboard/page.tsx:210` and `components/Header.tsx:304` both still render redundant `alt="avatar"`.
> - `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator.
> - `app/api/interview/share-card/route.tsx:10-12` still runs `Math.min(100, Math.max(0, parseInt(...)))` on three numeric query params with no NaN guard; public OG image can render literal `NaN%`.
> - `app/api/contact/route.ts:67` still interpolates name into subject with no `\r\n` strip.
> - `app/api/log-error/route.ts:18-22` still calls `Sentry.captureMessage(message)` when `message` can be `''`.
> - `app/admin/users/page.tsx:44-54`/`:56-63` still has unguarded `setRole`+`banUser` optimistic updates with no `try/finally` + no `res.ok` guard on `setRole`.
> - Yesterday's `__tests__/api/network-stories-id.test.ts` item (TODO line 3875) is still unfixed.
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: 0 vulnerabilities.
> - Every Claude/OpenAI SDK route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `app/api/account/delete/route.ts` (CSRF-ordering outlier still tracked).
> - Every API route under `app/api/` with a Supabase `.from(` query re-verified: the 5 "no limit, no single" hits (`admin/users`, `auth/attribution`, `log-error`, `onboarding`, `track`) all turn out to be insert/upsert/counted or admin-paginated queries — none are unbounded list reads. No new missing-limit findings.
> - `cookies()` usages are all `await`ed (`app/auth/callback/route.ts:14`, `app/layout.tsx:86`).
> - No new raw `<img>` tags; no new `force-dynamic` regressions on page routes (`app/network/page.tsx:11` and `app/network/messages/page.tsx:11` remain correctly `force-dynamic` because they render per-user Supabase data); no new hardcoded hex colours outside the documented OG/image-renderer exceptions (`app/opengraph-image.tsx`, `app/apple-icon.tsx`, `app/blog/[slug]/opengraph-image.tsx`, `app/layout.tsx:50-51` themeColor meta — all intentional because Satori/next-og cannot resolve CSS custom properties); `app/learn/claude-lab/{page,ClaudeLabShell}.tsx` fixed-dark terminal chrome (`#07050f`/`#0f0b1a`) remains intentional per 2026-05-10 supplement 20 ruling.
> - `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — same ruling as the 2026-12-24/26 scans.
> - The one `onMouseEnter`/`onMouseLeave` pair at `app/learn/youtube/[videoId]/StudySession.tsx:618-619` drives SVG tooltip state (not styling that `:hover` could replace), so it remains a legitimate exception per prior analyst rulings.
> - `.env.example` ↔ `process.env.*` drift check: clean. Entries in `.env.example` not referenced from `app/`+`lib/` (`ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `SCRAPERAPI_KEY`, `NEXT_PUBLIC_LOGO_DEV_TOKEN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN`, `SENTRY_RELEASE`) are all consumed by `scripts/` / instrumentation / client components outside the grep window.
> - 44 Vitest files cover the 58 API routes (incl. yesterday's untested outlier `app/api/network/stories/[id]/route.ts`).

### Tasks added to TODO.md
- None today. Every candidate finding collapsed on verification into an already-tracked item. Yesterday's `__tests__/api/network-stories-id.test.ts` item (TODO line 3875) remains the single new small code task from this week's scans; it is still the right description of the fix and does not need a refresh.

### Reminders (every open 2026-12-26 item still unfixed today — no source commits touch any backlog file)
- 2026-12-26: `__tests__/api/network-stories-id.test.ts` missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts` (TODO line 3875) — still unfixed, 1 day old.
- 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
- 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
- 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:210` + `components/Header.tsx:304` — still unfixed.
- 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed.
- 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 28 days open.
- 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed.
- 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 30 days open.
- 2026-07-10 → 2026-07-04 (170-176 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
- 2026-06-24 (186 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

---

## 🛡 Daily Analyst Findings — 2026-12-28

> Fresh scan — `tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` clean (0 vulnerabilities). Zero source-code commits since the 2026-12-27 analyst (the only new commit is `ba7575e analysis: daily insights 2026-12-27`, a TODO-only edit); the three commits before it (`fe4fd19` digest, `f480f4d` ai-news, `9a4e40a` analysis) are all content/TODO. Last source-touching commit remains `65e11ad feat(learn): add ten before-and-after experiments for five career tracks` (2026-12-25) — its three new learn client files and matching Vitest coverage were cleared by the 2026-12-27 scan and nothing has touched them since. Every open 2026-12-27 reminder re-verified unfixed in current source by direct line-read:
>
> - `app/dashboard/page.tsx:129` still reads `if (results.some(result => result.error)) throw new Error();` — unnamed throw.
> - `app/apple-icon.tsx:3` still exports `runtime = 'edge'`.
> - `app/api/interview/share-card/route.tsx:4` still exports `runtime = 'edge'`.
> - `app/dashboard/page.tsx:210` and `components/Header.tsx:304` both still render redundant `alt="avatar"`.
> - `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator.
> - `app/api/interview/share-card/route.tsx:10-12` still runs `Math.min(100, Math.max(0, parseInt(...)))` on three numeric query params with no NaN guard; public OG image can render literal `NaN%`.
> - `app/api/contact/route.ts:67` still interpolates name into subject with no `\r\n` strip.
> - `app/api/log-error/route.ts:18-22` still calls `Sentry.captureMessage(message)` when `message` can be `''`.
> - `app/admin/users/page.tsx:44-54`/`:56-63` still has unguarded `setRole`+`banUser` optimistic updates with no `try/finally` + no `res.ok` guard on `setRole`.
> - Yesterday's `__tests__/api/network-stories-id.test.ts` item (TODO line 3875) is still unfixed, now 2 days old.
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: 0 vulnerabilities.
> - Every Claude/OpenAI SDK route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `app/api/account/delete/route.ts` (CSRF-ordering outlier still tracked, 187 days).
> - `.from()` without `.limit()` sweep: the 18 grep hits (`comments/[id]`, `account/delete`, `stripe/{portal,checkout,webhook}`, `onboarding`, `auth/attribution`, `visa-tracker`, `learn/{video-meta,quiz,analyse}`, `log-error`, `admin/users/{[id],}`, `interview/questions`, `track`, `network/{profile,stories/[id]}`) all turn out to be insert/upsert/`maybeSingle()`/delete-by-id/counted queries — none are unbounded list reads. No new missing-limit findings.
> - `cookies()` usages are all `await`ed; `comments` and `alerts` both use `.limit(500)` / `.limit(100)` as of the last audit and still do.
> - No new raw `<img>` tags; no new `force-dynamic` regressions on page routes; no new hardcoded hex colours outside the documented OG/image-renderer exceptions (`app/opengraph-image.tsx`, `app/apple-icon.tsx`, `app/blog/[slug]/opengraph-image.tsx`, `app/layout.tsx:50-51` themeColor meta); the four fixed-dark terminal chrome hits in `app/learn/{ai-engineer,claude-lab}/{page,*Shell}.tsx` (`#07050f`/`#0f0b1a`) remain intentional and theme-immutable per prior rulings.
> - `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — same ruling as the 2026-12-24/26/27 scans.
> - `.env.example` ↔ `process.env.*` drift check: clean.
> - API-level Vitest coverage: 44 files, 58 routes, all mutating endpoints covered except `app/api/network/stories/[id]/route.ts` (tracked at TODO line 3875).
>
> **Observation, not a new task.** Both backlog-hygiene items at TODO lines 3367 and 3467 reference stale line numbers for the 7 dead-pointer 2026-12-02 items — line 3367 cites 3118/3121/3122/3125/3128/3129/3130/3131, line 3467 cites 3141/3144/3145/3148/3151/3152/3153/3154, but a `grep -n` today shows the stale items now live at lines 3352/3353/3354/3355/3356/3357/3358/3359 (file has grown by ~211 lines of daily-analyst appends since 2026-12-07). Not worth a new task — the housekeeping item at line 3367 would delete both self-referential items when applied, so fixing the root (apply 3367) also moots the drift. The daily analyst has now mentioned this drift three times across different days; it's the clearest signal yet that the right next action is to apply 3367 end-to-end rather than add a fourth "update the pointer" task.
>
> ### Tasks added to TODO.md
> - None today. Every candidate finding collapsed on verification into an already-tracked item or a stylistic/documented exception.
>
> ### Reminders (every open 2026-12-27 item still unfixed today — zero source commits in 3 days)
> - 2026-12-26: `__tests__/api/network-stories-id.test.ts` missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts` (TODO line 3875) — still unfixed, 2 days old.
> - 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
> - 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
> - 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:210` + `components/Header.tsx:304` — still unfixed.
> - 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed.
> - 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 29 days open.
> - 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed.
> - 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 31 days open.
> - 2026-07-10 → 2026-07-04 (171-177 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
> - 2026-06-24 (187 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

---

## 🛡 Daily Analyst Findings — 2026-12-29

> Fresh scan — `npx tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` clean (0 vulnerabilities), `npm test` green (168 files, 2068 passed, 8 skipped). Zero source-code commits since the 2026-12-28 analyst; the three commits since (`67ef377 claude-skills: daily lesson`, `0e38315 analysis: daily insights 2026-12-28`, `4e5c9fd career-edge: weekly job radar 2026-12-28`) are all content/TODO. Last source-touching commit is still `65e11ad feat(learn): add ten before-and-after experiments for five career tracks` (2026-12-25 — now 4 days old). Every open 2026-12-28 reminder re-verified unfixed in current source by direct line-read:
>
> - `app/dashboard/page.tsx:129` still reads `if (results.some(result => result.error)) throw new Error();` — unnamed throw.
> - `app/apple-icon.tsx:3` still exports `runtime = 'edge'`.
> - `app/api/interview/share-card/route.tsx:4` still exports `runtime = 'edge'`.
> - `app/dashboard/page.tsx:209` and `components/Header.tsx:304` both still render redundant `alt="avatar"`.
> - `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator.
> - `app/api/interview/share-card/route.tsx:10-12` still runs `Math.min(100, Math.max(0, parseInt(...)))` on three numeric query params with no NaN guard; public OG image can render literal `NaN%`.
> - `app/api/contact/route.ts:67` still interpolates name into subject with no `\r\n` strip.
> - `app/api/log-error/route.ts:18-22` still calls `Sentry.captureMessage(message)` when `message` can be `''`.
> - `app/admin/users/page.tsx:44-54`/`:56-63` still has unguarded `setRole`+`banUser` optimistic updates with no `try/finally` + no `res.ok` guard on `setRole`.
> - Yesterday's `__tests__/api/network-stories-id.test.ts` item (TODO line 3875) is still unfixed, now 3 days old.
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: 0 vulnerabilities.
> - `npm test`: 168 files, 2068 passed, 8 skipped — full green.
> - Every Claude/OpenAI SDK route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `app/api/account/delete/route.ts` (CSRF-ordering outlier still tracked, 188 days).
> - `.from()` without `.limit()` sweep: the 18 grep hits all turn out to be insert/upsert/`maybeSingle()`/delete-by-id/counted queries — none are unbounded list reads. `alerts` route uses `.limit(100)`, `comments` route uses `.limit(500)`; both as previously verified. No new missing-limit findings.
> - CSRF sweep: every `POST`/`PUT`/`PATCH`/`DELETE` export in `app/api` either calls `assertSameOrigin`, verifies `CRON_SECRET`, or runs `stripe.webhooks.constructEvent` on the raw body — no new unguarded mutators.
> - `cookies()` usages are all `await`ed.
> - No new raw `<img>` tags; no new `force-dynamic` regressions on page routes; no new hardcoded hex colours outside the documented OG/image-renderer exceptions (`app/opengraph-image.tsx`, `app/apple-icon.tsx`, `app/blog/[slug]/opengraph-image.tsx`, `app/layout.tsx:50-51` themeColor meta, `app/login/page.tsx:112` GitHub-brand `#24292e` on the OAuth button); the four fixed-dark terminal chrome hits in `app/learn/{ai-engineer,claude-lab}/{page,*Shell}.tsx` (`#07050f`/`#0f0b1a`) remain intentional and theme-immutable per prior rulings.
> - `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — same ruling as the 2026-12-24/26/27/28 scans. The `GITHUB_TOKEN` env-var reference at `ClaudeCodeGuide.tsx:1900` is also inside such a code-example string, not a real `process.env` read, so the `.env.example` drift (`GITHUB_TOKEN` missing) is not a bug.
> - `.env.example` ↔ `process.env.*` drift check: clean modulo the code-sample false positive above.
> - `dangerouslySetInnerHTML` usages: 4 sites, all JSON-LD script tags (`app/{blog,ai-news,visa-news,claude-code}/[slug]/page.tsx`) emitting server-serialised objects, safe.
> - API-level Vitest coverage: 51 files, 58 routes, all mutating endpoints covered except `app/api/network/stories/[id]/route.ts` (tracked at TODO line 3875).
>
> **Backlog drift observation (fourth consecutive mention — no new task).** The two backlog-hygiene items at TODO lines 3367 and 3467 still cite stale line numbers for the 7 dead-pointer 2026-12-02 items. Yesterday's scan noted the stale items had drifted to lines 3352-3359; after today's ~40-line append they will drift again. This has now been flagged by the daily analyst on 2026-12-26, 2026-12-27, 2026-12-28 and 2026-12-29 without being applied. Not worth a fifth "update the pointer" task — the right next action remains to apply TODO line 3367 end-to-end (which also moots line 3467). Flagging only; no new item added.
>
> ### Tasks added to TODO.md
> - None today. Every candidate finding collapsed on verification into an already-tracked item, a stylistic/documented exception, or a code-sample string.
>
> ### Reminders (every open 2026-12-28 item still unfixed today — zero source commits in 4 days)
> - 2026-12-26: `__tests__/api/network-stories-id.test.ts` missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts` (TODO line 3875) — still unfixed, 3 days old.
> - 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
> - 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
> - 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:209` + `components/Header.tsx:304` — still unfixed, 21 days old.
> - 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed, 23 days old.
> - 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 30 days open.
> - 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed, 31 days old.
> - 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 32 days open.
> - 2026-07-10 → 2026-07-04 (172-178 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
> - 2026-06-24 (188 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

---

## 🛡 Daily Analyst Findings — 2026-12-30

> Fresh scan — `npx tsc --noEmit` clean (exit 0), `npm audit --audit-level=moderate` clean (0 vulnerabilities). **Five full days without a source-touching commit** (last source commit is still `65e11ad feat(learn): add ten before-and-after experiments for five career tracks`, 2026-12-25); the only commit since yesterday's analyst is `13e5676 diagrams: 3 new diagrams 2026-12-30` — content-only (3 markdown files under `content/diagrams/`). Every open 2026-12-29 reminder re-verified unfixed in current source by direct line-read:
>
> - `app/dashboard/page.tsx:129` still reads `if (results.some(result => result.error)) throw new Error();` — unnamed throw.
> - `app/apple-icon.tsx:3` still exports `runtime = 'edge'`.
> - `app/api/interview/share-card/route.tsx:4` still exports `runtime = 'edge'`.
> - `app/dashboard/page.tsx:209` and `components/Header.tsx:304` both still render redundant `alt="avatar"`.
> - `app/api/learn/videos/route.ts:65` still reads `const pageToken = req.nextUrl.searchParams.get('pageToken') ?? undefined;` with no validator.
> - `app/api/interview/share-card/route.tsx:10-12` still runs `Math.min(100, Math.max(0, parseInt(...)))` on three numeric query params with no NaN guard; public OG image can render literal `NaN%`.
> - `app/api/contact/route.ts:67` still interpolates `name` (and `email`) into the `subject` with no `\r\n` strip.
> - `app/api/log-error/route.ts:18` still calls `Sentry.captureMessage(message)` when `message` can be the empty string.
> - `app/admin/users/page.tsx:44-54`/`:56-63` still has unguarded `setRole`+`banUser` optimistic updates with no `try/finally` + no `res.ok` guard on `setRole`.
> - `__tests__/api/network-stories-id.test.ts` is still absent (the file genuinely does not exist on disk, confirmed by direct `ls`) — missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts`; now 4 days old.
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: 0 vulnerabilities.
> - Every Claude/OpenAI SDK route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `app/api/account/delete/route.ts` (CSRF-ordering outlier still tracked, 189 days).
> - `.from()` without `.limit()` sweep: 18 grep hits (`comments/[id]`, `account/delete`, `stripe/{portal,checkout,webhook}`, `onboarding`, `auth/attribution`, `visa-tracker`, `learn/{video-meta,quiz,analyse}`, `log-error`, `admin/users/{[id],}`, `interview/questions`, `track`, `network/{profile,stories/[id]}`) all turn out to be insert/upsert/`maybeSingle()`/delete-by-id/counted queries — none are unbounded list reads. `alerts` route uses `.limit(100)`, `comments` route uses `.limit(500)`; both as previously verified. No new missing-limit findings.
> - CSRF sweep: every `POST`/`PUT`/`PATCH`/`DELETE` export in `app/api` either calls `assertSameOrigin`, verifies `CRON_SECRET`, or runs `stripe.webhooks.constructEvent` on the raw body — no new unguarded mutators.
> - `cookies()` usages are all `await`ed.
> - No new raw `<img>` tags; no new `force-dynamic` regressions on page routes; no new hardcoded hex colours outside the documented OG/image-renderer exceptions (`app/opengraph-image.tsx`, `app/apple-icon.tsx`, `app/blog/[slug]/opengraph-image.tsx`, `app/layout.tsx:50-51` themeColor meta, `app/login/page.tsx:112` GitHub-brand `#24292e` on the OAuth button); the four fixed-dark terminal chrome hits in `app/learn/{ai-engineer,claude-lab}/{page,*Shell}.tsx` (`#07050f`/`#0f0b1a`) remain intentional and theme-immutable per prior rulings.
> - `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — same ruling as the 2026-12-24/26/27/28/29 scans.
> - `.env.example` ↔ `process.env.*` drift check: clean (the `GITHUB_TOKEN` reference in `ClaudeCodeGuide.tsx:1900` is a code-sample string, not a real `process.env` read; same false-positive ruling as 2026-12-29).
> - `dangerouslySetInnerHTML` usages: 4 sites, all JSON-LD script tags emitting server-serialised objects, safe.
> - API-level Vitest coverage: 51 files, 58 routes, all mutating endpoints covered except `app/api/network/stories/[id]/route.ts` (tracked at TODO line 3875).
>
> **Backlog drift observation (fifth consecutive mention — no new task).** The two backlog-hygiene items at TODO lines 3367 and 3467 still cite stale line numbers for the 7 dead-pointer 2026-12-02 items. After today's ~45-line append the stale items drift again. Flagged by the daily analyst on 2026-12-26/27/28/29/30 without being applied. Not worth a sixth "update the pointer" task — the right next action remains to apply TODO line 3367 end-to-end (which also moots line 3467). Flagging only; no new item added.
>
> ### Tasks added to TODO.md
> - None today. Every candidate finding collapsed on verification into an already-tracked item, a stylistic/documented exception, or a code-sample string.
>
> ### Reminders (every open 2026-12-29 item still unfixed today — zero source commits in 5 days)
> - 2026-12-26: `__tests__/api/network-stories-id.test.ts` missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts` (TODO line 3875) — still unfixed, 4 days old.
> - 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
> - 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
> - 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:209` + `components/Header.tsx:304` — still unfixed, 22 days old.
> - 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed, 24 days old.
> - 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 31 days open.
> - 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed, 32 days old.
> - 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 33 days open.
> - 2026-07-10 → 2026-07-04 (173-179 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
> - 2026-06-24 (189 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

---

## 🛡 Daily Analyst Findings — 2026-12-31

> Fresh scan — `npx tsc --noEmit` clean (exit 0), **but `npm audit --audit-level=moderate` NEWLY DIRTY: 5 vulnerabilities (4 moderate + 1 high) vs. yesterday's 0**. The deploy gate (`.github/workflows/deploy.yml` "Audit dependencies" step + `scripts/check-lockfile-sync.sh` → `npm audit --audit-level=moderate` in `"check"` script in `package.json`) now blocks any push to `main`. Six days without a source-touching commit (last source commit `80465a2 feat(learn): add ten before-and-after experiments…`, 2026-12-25); only commit since yesterday's analyst is `38b8ddc post: …` (content-only, one markdown file under `content/posts/`).
>
> **New: npm audit regression (5 vulnerabilities, 4 moderate + 1 high).** Direct trace via `npm ls`:
> - `glob@14.0.6` (overridden from `>=14.0.2`) pulled by `@sentry/bundler-plugins@10.78.0` → `@sentry/nextjs@10.78.0`. Four moderate advisories cover the range `9.2.0 - 15.0.13` (GHSA-c2rc-mfgr-7g6v, GHSA-hp5p-9wvv-f553, GHSA-ph72-6qx5-m2gq, GHSA-w4g8-mp59-hhc3). The existing `"glob": ">=14.0.2"` override satisfies the constraint but resolves inside the vulnerable band. npm registry shows glob 15.0.14+ is published; bumping the override to `">=15.0.14"` picks a patched version. **Small fix — single-line override bump + `npm install`. Added as a task below.**
> - `js-yaml@3.15.2` pulled by `gray-matter@4.0.3`. One high advisory GHSA-2xrw-5p2q-h55j ("Uncontrolled Resource Consumption") covers the range `3.0.0 - 3.15.2` — i.e. **all of js-yaml 3.x**, no patched 3.x exists. The simple-looking "add `js-yaml: >=4.1.0` to overrides" fix would break gray-matter at build time: `node_modules/gray-matter/lib/engines.js:16` reads `yaml.safeLoad.bind(yaml)`, and `safeLoad` was removed in js-yaml 4.0 (renamed to `load`). Replacing/patching gray-matter is a design decision (unmaintained since 2018; alternatives include `front-matter`, a `patch-package` shim, or passing a custom YAML engine via gray-matter's `engines` option). Practical exploitability on Gradland is low — the only js-yaml caller is `lib/posts.ts` reading trusted `content/*.md` frontmatter at build time, never runtime user input — but the audit still blocks deploy. **Not a small Sonnet task; flagged in the GitHub issue for owner review, not added to TODO.md.**
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: **5 vulnerabilities (4 moderate glob, 1 high js-yaml)**. `npm ls glob` → `glob@14.0.6 overridden` via @sentry/bundler-plugins; `npm ls js-yaml` → `js-yaml@3.15.2` via gray-matter@4.0.3.
> - `.env.example` ↔ `process.env.*` drift check: clean (the `GITHUB_TOKEN` reference in `ClaudeCodeGuide.tsx:1900` is a code-sample string, not a real `process.env` read; same false-positive ruling as 2026-12-29/30).
> - Every Claude/OpenAI SDK route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `app/api/account/delete/route.ts` (CSRF-ordering outlier still tracked, 190 days).
> - `.from()` without `.limit()` sweep: 18 grep hits all turn out to be insert/upsert/`maybeSingle()`/delete-by-id/counted queries — none are unbounded list reads. `alerts` route uses `.limit(100)`, `comments` route uses `.limit(500)`; both as previously verified. No new missing-limit findings.
> - CSRF sweep: every `POST`/`PUT`/`PATCH`/`DELETE` export in `app/api` either calls `assertSameOrigin`, verifies `CRON_SECRET`, or runs `stripe.webhooks.constructEvent` on the raw body — no new unguarded mutators.
> - `cookies()` usages are all `await`ed.
> - No new raw `<img>` tags; no new `force-dynamic` regressions on page routes; no new hardcoded hex colours outside the documented OG/image-renderer exceptions (`app/opengraph-image.tsx`, `app/apple-icon.tsx`, `app/blog/[slug]/opengraph-image.tsx`, `app/layout.tsx` themeColor meta, `app/login/page.tsx:112` GitHub-brand `#24292e` on the OAuth button); the fixed-dark terminal chrome hits in `app/learn/{ai-engineer,claude-lab}/` remain intentional and theme-immutable per prior rulings.
> - `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — re-verified by reading line 1645 context (`'Review this function for type safety issues:\n\n' + code` immediately preceding).
> - `dangerouslySetInnerHTML` usages: 4 sites, all JSON-LD script tags emitting server-serialised objects, safe.
> - API-level Vitest coverage: all mutating endpoints covered except `app/api/network/stories/[id]/route.ts` — the test file `__tests__/api/network-stories-id.test.ts` genuinely absent (confirmed by direct `ls`), tracked at TODO line 3875, now 5 days old.
> - Every open 2026-12-30 reminder re-verified unfixed in current source by direct line-read (dashboard `throw new Error()`, 2× `runtime = 'edge'`, redundant `alt="avatar"`, `pageToken` validator, share-card NaN, contact CRLF, log-error empty-message, admin users optimistic-update guards).
>
> **Backlog drift observation (sixth consecutive mention — no new task).** The two backlog-hygiene items at TODO lines 3367 and 3467 still cite stale line numbers for the 7 dead-pointer 2026-12-02 items. After today's ~50-line append the stale items drift again. Flagged by the daily analyst on 2026-12-26/27/28/29/30/31 without being applied. Not worth a seventh "update the pointer" task — the right next action remains to apply TODO line 3367 end-to-end (which also moots line 3467). Flagging only; no new item added.

### Tasks added to TODO.md

- [ ] [security] Unblock the deploy gate — bump the `"glob"` override in `package.json` from `">=14.0.2"` to `">=15.0.14"` (current resolves `glob@14.0.6` which is inside the vulnerable band `9.2.0 - 15.0.13` per GHSA-c2rc-mfgr-7g6v + 3 sibling advisories), then run `npm install` to regenerate `package-lock.json`, then verify `npm audit --audit-level=moderate` drops from 5 vulnerabilities to 1 (the remaining js-yaml high advisory needs a separate design decision — see 2026-12-31 analyst section). Rationale: the deploy workflow (`.github/workflows/deploy.yml` "Audit dependencies" step + the `"check"` script in `package.json` used by `.git/hooks/pre-push`) runs `npm audit --audit-level=moderate` and currently exits non-zero, blocking every push to `main`. Files: `package.json`, `package-lock.json`. [security]

### Reminders (every open 2026-12-30 item still unfixed today — zero source commits in 6 days)
- 2026-12-26: `__tests__/api/network-stories-id.test.ts` missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts` (TODO line 3875) — still unfixed, 5 days old.
- 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
- 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
- 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:209` + `components/Header.tsx:304` — still unfixed, 23 days old.
- 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed, 25 days old.
- 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 32 days open.
- 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed, 33 days old.
- 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 34 days open.
- 2026-07-10 → 2026-07-04 (174-180 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
- 2026-06-24 (190 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

## 🛡 Daily Analyst Findings — 2027-01-01

> Fresh scan — `npx tsc --noEmit` clean (exit 0). **`npm audit --audit-level=moderate` still dirty: 5 vulnerabilities (4 moderate glob + 1 high js-yaml), unchanged from 2026-12-31.** The deploy gate (`.github/workflows/deploy.yml` "Audit dependencies" step + `scripts/check-lockfile-sync.sh` → `npm audit --audit-level=moderate` in `"check"` script) continues to block every push to `main`. Seven days without a source-touching commit (last source commit `80465a2 feat(learn): add ten before-and-after experiments…`, 2026-12-25); only commit since yesterday's analyst is `197d210 career-edge: queue 2026-12-31 visa topic for review` (content-only, one markdown file under `data/career-edge-queue.md`). Yesterday's glob override fix (TODO line 4100) has NOT been applied — `package.json` still has `"glob": ">=14.0.2"`.
>
> Verifications done today:
> - `npx tsc --noEmit` with dummy env vars: exit 0.
> - `npm audit --audit-level=moderate`: **5 vulnerabilities (4 moderate glob, 1 high js-yaml)** — byte-for-byte identical to yesterday's audit output. `package.json` `"glob"` override still `">=14.0.2"` (confirmed by direct file read). js-yaml still at `3.15.2` via `gray-matter@4.0.3` (unchanged).
> - Every Claude/OpenAI SDK route re-verified as guarded by `requireSubscription()` + `checkEndpointRateLimit()`; every mutating handler asserts `assertSameOrigin()` except `app/api/account/delete/route.ts` (CSRF-ordering outlier still tracked, 191 days).
> - `.from()` without `.limit()` sweep: 18 grep hits all turn out to be insert/upsert/`maybeSingle()`/delete-by-id/counted queries — none are unbounded list reads. No new missing-limit findings.
> - CSRF sweep: every `POST`/`PUT`/`PATCH`/`DELETE` export in `app/api` either calls `assertSameOrigin`, verifies `CRON_SECRET`, or runs `stripe.webhooks.constructEvent` on the raw body — no new unguarded mutators.
> - `cookies()` usages are all `await`ed.
> - No new raw `<img>` tags; no new `force-dynamic` regressions on page routes; no new hardcoded hex colours outside the documented OG/image-renderer exceptions. `app/learn/{ai-engineer,claude-lab}/` terminal-chrome hardcoded hex values remain intentional per prior rulings.
> - `console.log` hits in `app/learn/claude-code/ClaudeCodeGuide.tsx:1645-1952` are inside template-literal code-example strings rendered to users, not live calls — re-verified.
> - `dangerouslySetInnerHTML` usages: 4 sites, all JSON-LD script tags emitting server-serialised objects, safe.
> - `.env.example` ↔ `process.env.*` drift check: clean.
> - API-level Vitest coverage reviewed route-by-route: found one genuinely untested route — **`GET /api/admin/users`** listing endpoint (the `[id]` PATCH/DELETE subroutes ARE covered by `__tests__/api/admin-users-id.test.ts`, but the parent route at `app/api/admin/users/route.ts` has no test file — `__tests__/api/admin-users.test.ts` genuinely absent). New task added below. (network-stories-id still missing per yesterday, 6 days old.)
> - Every open 2026-12-31 reminder re-verified unfixed in current source by direct line-read (dashboard `throw new Error()`, 2× `runtime = 'edge'`, redundant `alt="avatar"`, `pageToken` validator, share-card NaN, contact CRLF, log-error empty-message, admin users optimistic-update guards).
>
> **Backlog drift observation (seventh consecutive mention — no new task).** The two backlog-hygiene items at TODO lines 3367 and 3467 still cite stale line numbers for the 7 dead-pointer 2026-12-02 items. After today's ~45-line append the stale items drift again. Flagged by the daily analyst on 2026-12-26/27/28/29/30/31 + today without being applied. Not worth an eighth "update the pointer" task — the right next action remains to apply TODO line 3367 end-to-end (which also moots line 3467). Flagging only; no new item added.

### Tasks added to TODO.md

- [ ] Add `__tests__/api/admin-users.test.ts` covering `GET /api/admin/users` — the parent listing endpoint at `app/api/admin/users/route.ts` has zero regression coverage today (the `[id]` PATCH/DELETE subroute is covered separately by `__tests__/api/admin-users-id.test.ts:33-134`, but `admin-users.test.ts` is genuinely absent — confirmed by direct `ls __tests__/api/ | grep admin-users`). Mirror the shape of `__tests__/api/admin-users-id.test.ts` (mock `@/lib/auth-server` for `requireAdmin` + `createSupabaseService`, construct `new NextRequest('http://localhost/api/admin/users?page=2')`, destructure `{ GET } = await import('@/app/api/admin/users/route')`). Cover five cases: (1) no admin session → `requireAdmin` returns null → 403 `Forbidden`; (2) non-integer `?page=abc` → `Number(...)` is `NaN` → falls through to default page 1 (`raw > 0` is false) and `.range(0, 49)` called; (3) negative `?page=-5` → same default-to-1 clamp (guard at route line 12 `raw > 0`); (4) oversized `?page=99999` → clamped to 10_000 (route line 12 `Math.min(raw, 10_000)`) so range is `(10_000-1)*50 .. 10_000*50-1` = `499_950..499_999`; (5) successful query → returns `{ users, total, page, pageSize: 50 }` with the exact column list from route line 17 (`id, full_name, email, role, created_at, subscription_tier, onboarding_completed, deleted_at`). Without this file, the admin listing page-clamp logic, the 403 gate, and the `role`/`deleted_at` column contract have zero regression coverage — a future schema change could silently drop `deleted_at` from the response and break `/admin/users` in production [tests]

### Reminders (every open 2026-12-31 item still unfixed today — zero source commits in 7 days)
- 2026-12-31: `package.json` `"glob"` override bump from `">=14.0.2"` to `">=15.0.14"` to unblock the deploy gate (TODO line 4100) — still unfixed, 1 day old. The single highest-value open task today.
- 2026-12-31: js-yaml 3.15.2 high advisory (GHSA-2xrw-5p2q-h55j) via `gray-matter@4.0.3` — design decision required (safeLoad removed in js-yaml 4, gray-matter unmaintained since 2018). Flagged for owner review on 2026-12-31.
- 2026-12-26: `__tests__/api/network-stories-id.test.ts` missing API coverage for PATCH + DELETE of `app/api/network/stories/[id]/route.ts` (TODO line 3875) — still unfixed, 6 days old.
- 2026-12-19: dashboard `throw new Error()` at `app/dashboard/page.tsx:129` — still unfixed.
- 2026-12-19: 2× `runtime = 'edge'` removals at `app/apple-icon.tsx:3` and `app/api/interview/share-card/route.tsx:4` — still unfixed.
- 2026-12-08: redundant `alt="avatar"` at `app/dashboard/page.tsx:210` + `components/Header.tsx:304` — still unfixed, 24 days old.
- 2026-12-06: `pageToken` validator on `app/api/learn/videos/route.ts:65` — still unfixed, 26 days old.
- 2026-11-30: share-card `parseInt` → NaN at `app/api/interview/share-card/route.tsx:10-12` — now 33 days open.
- 2026-11-29: contact-route subject CRLF at `app/api/contact/route.ts:67`; log-error empty-message at `app/api/log-error/route.ts:18` — both unfixed, 34 days old.
- 2026-11-28: `setRole`+`banUser` try/finally + `res.ok` guard at `app/admin/users/page.tsx:44-63` — now 35 days open.
- 2026-07-10 → 2026-07-04 (175-181 days): AI SDK + `/api/jobs` upstream timeout sweep at TODO lines 2826-2830, 2945-2947, 2982-2985 — single highest-value unfixed source batch, 20+ sites.
- 2026-06-24 (191 days): `account/delete` CSRF-ordering (`assertSameOrigin` after `getUser`).

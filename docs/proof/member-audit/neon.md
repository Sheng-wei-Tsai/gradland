# Gradland Signed-In Member Audit — Gemini Neon (High)

- **Date:** 2026-12-21
- **Scope:** All 15 authenticated member features (Free & Pro tiers, admin boundaries), concrete signed-in dashboard/member-state bug fixes, regression tests via Vitest with synthetic mocked Supabase sessions, and read-only credibility/utility review of Resume Analyser and Courses/Learning.
- **Constraints honored:** No real accounts, no external writes, no env/secrets read, no paid API calls, no commits, no migrations, no billing changes, no deployments, no subagents. Untouched files: `TODO.md`, `app/globals.css`, `lib/resume*`, `app/learn*`, `app/api/learn*` and their tests.

---

## 1. Executive Summary & Test Evidence

| Metric | Baseline | After Audit |
|---|---:|---:|
| Vitest test files | 113 | **115** (+2 new suites) |
| Vitest tests passing | 1,452 | **1,465** (+13 new regression tests) |
| Concrete high-impact bugs fixed | — | **7 fixes across 6 files** |
| Read-only / out-of-scope defects logged | — | **8 documented with file/line evidence** |

### Concrete Bugs Fixed in This Session

1. **404 interview-prep links & duplicate Today card in `components/PersonalisedHero.tsx`:**
   - `ROLE_TO_PREP` mapped `data-engineer → junior-data`, `devops → junior-devops`, `mobile → junior-mobile`, `qa → junior-qa` (all 404s; valid slugs in `lib/interview-roles.ts` are `data-engineer`, `devops-cloud`, `react-native`, `qa-engineer`).
   - `getTodayCards()` unconditionally constructed ``junior-${s.onboardingRole}``, breaking `data-engineer`, `devops`, `mobile`, `qa`, and `other`.
   - `getTodayCards()` checked `nextActionTitle !== 'Resume getting stale'` instead of `'Time for a resume refresh?'`, duplicating the resume card.
   - Removed the unnecessary `supabase.auth.getSession()` guard (since `/api/dashboard/summary` uses cookie auth via `createSupabaseServer()`) and removed a duplicate grey fallback box that rendered underneath both the shimmer skeleton and the error state.
   - Distinguished `403` (Free user) on `/api/learn/roadmap-image` to show an explicit Pro upgrade prompt linking to `/pricing`, plus `429` rate-limit copy instead of a generic error.
2. **Silent readiness error on Profile (`components/ReadinessScore.tsx`):**
   - `ReadinessPanel` only rendered an error alert when `failed && overview`, silently returning `null` on `/dashboard/profile` when `/api/readiness-score` failed. Now renders the retryable `role="alert"` card in both contexts.
3. **Checklist/boost deduplication bug (`app/dashboard/page.tsx`):**
   - `inChecklist` checked `boost?.href === '/learn'`, which never matched `/learn/junior-fullstack` returned by `/api/readiness-score`. Fixed to `boost?.href.startsWith('/learn')`.
4. **Misleading Auth Provider on Profile (`app/dashboard/profile/page.tsx`):**
   - Displayed `Email` for GitHub OAuth members (`app_metadata.provider === 'github'`) because it only checked `'google'`. Fixed to display `GitHub`, `Google`, or `Email`.
5. **Stale client auth state after account deletion (`app/dashboard/account/delete/page.tsx`):**
   - Redirected to `/?deleted=1` without calling `useAuth().signOut()`, leaving stale client React auth state after server cookie sign-out. Fixed to call `await signOut()` before redirect.
6. **First-time DM conversation missing from sidebar + thread switch race (`app/network/messages/MessagesClient.tsx`):**
   - Sending the first message from `/network/messages?with=<partnerId>` never added the new conversation to the sidebar list (`.map()` skipped absent partners). Fixed to prepend new conversations and bump active ones to top, and added a request-ID stale guard to `loadThread()`.
7. **Raw 403/401 error text on Interview Prep (`app/interview-prep/[role]/InterviewSession.tsx`):**
   - Free members hitting `/interview-prep/[role]` saw raw `"Subscription required"` text. Now renders `<UpgradeCTA>` on `403` and a sign-in CTA with `?next=` redirect on `401`.

### New Regression Suites Added
- `__tests__/app/member-audit-regressions.test.tsx` (9 tests): `PersonalisedHero` role slug mapping, duplicate-card suppression, Free 403 roadmap CTA; `ReadinessScore` profile error+retry; `ProfilePage` GitHub provider; `DeleteAccountPage` client sign-out; `MessagesClient` first-DM sidebar sync; `InterviewSession` 403 `<UpgradeCTA>` and 401 sign-in CTA.
- `__tests__/api/member-tier-boundaries.test.ts` (4 tests): Anonymous/Free/Pro non-admin 403 enforcement across `/api/admin/users`, `/api/admin/scam-reports` (GET & PATCH), `/api/analytics/summary`, `/api/analytics/ai-insights`; plus Anonymous (401) / Free (403) / Expired Pro (403) / Active Pro (200) enforcement on `/api/visa/pathway`.

---

## 2. Per-Feature Inventory, Coverage vs Untested, and Utility Assessment

| # | Feature | Tier | Existing + New Vitest Coverage | Key Untested Gaps | Usefulness Verdict |
|---|---|---|---|---|---|
| 1 | **Dashboard & Readiness** | Free | `dashboard.test.tsx`, `dashboard-summary.test.ts`, `readiness-score.test.ts`, `ReadinessScore.test.tsx`, `member-audit-regressions.test.tsx` | `ReadinessScoreMini` header ring; `skillsScore()` numerator/denominator edge cases against live `PathTracker` statuses; `?subscribed=1` post-checkout banner (not implemented) | **High**, with a scoring bug in `readiness-score` (see §3.1) |
| 2 | **Messages (Anonymous DM)** | Free (network member) | `network-messages.test.ts`, `network-messages-thread.test.ts`, `member-audit-regressions.test.tsx` | Server page redirects (`app/network/messages/page.tsx`); mobile back-button responsive layout; dead legacy `app/dashboard/messages/MessagesClient.tsx` | **Medium–High** — clean anonymous privacy model; first-DM sidebar bug fixed |
| 3 | **Jobs (Save, Track, Gap)** | Free (+ un-gated AI gap) | `jobs.test.ts`, `jobs-listings.test.ts`, `JobCard.test.tsx`, `gap-analysis.test.ts`, `lib/jobs-*.test.ts` | Client `JobsPage` save/unsave/apply optimistic rollback & alert creation UI | **High** — strong AU multi-source feed & sponsor detection, but `/api/gap-analysis` leaks OpenAI calls to Free users (see §3.2) |
| 4 | **Network & Referral Board** | Free | `network-list.test.ts`, `network-profile.test.ts`, `member-flows.test.tsx` | `NetworkPageClient.tsx` client filtering, skill-match sorting, and DM modal submission | **Medium–High** — practical anonymous peer/referrer network with good privacy boundaries |
| 5 | **Job Alerts** | Free | `alerts.test.ts`, `dashboard.test.tsx` | End-to-end alert delivery cron (no email dispatch verified locally) | **Medium** — CRUD + ownership checks are solid; actual email delivery utility depends on external cron/email config |
| 6 | **Interviews (Alex AI)** | Pro | `interview-questions.test.ts`, `interview-ai-routes.test.ts`, `interview-share-card.test.ts`, `interview-roles.test.ts`, `member-audit-regressions.test.tsx` | Full 6-stage `InterviewSession` streaming walkthrough (MCQ, code editor, debrief follow-up, XP persistence to `profiles`) | **High (Pro)** — structured 6-stage pedagogy (Scene→Why→Guide→Reality→Practice→Debrief) + AU context; Free UX fixed with `<UpgradeCTA>` |
| 7 | **Resume (Read-Only)** | Pro | `resume-analyse.test.ts`, `resume-match.test.ts`, `resume-rubric.test.ts`, `resume-rubric-fixtures.test.ts`, `resume-analyser-evals.test.ts`, `resume-links.test.tsx` | `app/dashboard/resume-analyser/page.tsx` & `ReportView.tsx` UI interaction; `/resume` `JobMatchWidget` error state | **High credibility (Rubric)**, **2 concrete issues** in AI model ID & `/resume` match widget (see §4) |
| 8 | **Cover Letter** | Pro | `cover-letter.test.ts`, `member-flows.test.tsx` | Streaming chunk assembly, history reload, and Supabase save failure toast | **Medium–High (Pro)** — clean streaming + history + localStorage background reuse; good 401/403 UX |
| 9 | **Visa (Planner & Tracker)** | Planner: Pro; Tracker: Free | `visa-pathway.test.ts`, `visa-tracker.test.ts`, `pathway-planner.test.tsx`, `member-flows.test.tsx`, `member-tier-boundaries.test.ts`, `lib/visa-*.test.ts` | Step locking/unlocking & doc checkbox persistence UI on `VisaTrackerPage`; non-482 visa tracking | **High** — transparent AU points math, dated official thresholds (CSIT/SkillSelect), safe autosave queue |
| 10 | **Learning / Courses (Read-Only)** | Free paths; Pro AI tools | `learn-*.test.ts` (8 API files), `study-session.test.tsx`, `ibm.test.tsx`, `skill-paths.test.ts`, `skill-content.test.ts` | `LearnPageClient.tsx`, `PathTracker.tsx`, `app/dashboard/learn/page.tsx`, `ClaudeLabShell`, `AIEngineerShell` | **Medium–High** — good spaced-repetition & YouTube study UX, but shallow self-checked paths and ID mismatches (see §5) |
| 11 | **Profile** | Free | `member-flows.test.tsx`, `member-audit-regressions.test.tsx` | Editing display name / avatar (not supported); saving & updating network referrer fields form submission | **Medium** — clean read-only identity + network management; GitHub provider bug fixed |
| 12 | **Onboarding** | Free | `onboarding.test.ts`, `OnboardingModal.test.tsx`, `AuthProvider.test.tsx` | Keyboard focus-trap + partial localStorage resume across reloads; post-submit dashboard refresh without full reload | **High** — concise 4-step flow that feeds ANZSCO, visa status, experience, and role across tools |
| 13 | **Admin Boundaries** | Admin / Owner | `admin-stats.test.ts`, `admin-users-id.test.ts`, `admin-job-listings.test.ts`, `member-tier-boundaries.test.ts`, `auth-server.test.ts` | `proxy.ts` middleware redirect tests; `AdminLayout` & `AdminGuard` component tests; inconsistency between `isOwner()` vs `requireAdmin()` | **Solid defense-in-depth**, with one subtle policy split (see §3.3) |
| 14 | **Account & Auth** | Free | `account-delete.test.ts`, `AuthProvider.test.tsx`, `member-flows.test.tsx`, `member-audit-regressions.test.tsx` | `/auth/callback` OAuth exchange route; password reset / email verification flows | **High** — AU Privacy Act compliant deletion cancels Stripe first, deletes comments, soft-deletes profile; client sign-out fixed |
| 15 | **Billing & Subscriptions** | Free / Pro | `stripe-checkout-portal.test.ts`, `stripe-webhook.test.ts`, `stripe-job-listing.test.ts`, `subscription.test.ts` | `PricingPage` client button state / back-button `pageshow` reset; Pro self-service cancel UI | **Functional backend, UX gap** — `/api/stripe/portal` has zero UI callers (see §3.4) |

---

## 3. Additional Untouched / Out-of-Scope Issues Found (Actionable Evidence)

### 3.1 Readiness Score (`app/api/readiness-score/route.ts`) vs `PathTracker`
- `PathTracker.tsx` writes `skill_progress.status` as `'learning' | 'needs_review' | 'mastered'` and marks mastery at `review_count >= 5`.
- `skillsScore()` in `app/api/readiness-score/route.ts` (lines 60–61) checks `r.status === 'completed' && r.review_count < 3` (a status never written) and divides by `pathRows.length` (rows started) rather than total skills in the path. Result: a user who masters 1 skill out of 15 gets **100/100 ("1 of 1 mastered")**, while a user actively learning 5 skills (`review_count: 1–2`) gets **0/100**.

### 3.2 Un-gated Paid AI Route (`app/api/gap-analysis/route.ts`)
- `/pricing` advertises *"AI resume match & gap analysis"* as a Pro feature, and `AGENTS.md` §5.1 requires `requireSubscription()` on every AI-calling route.
- `app/api/gap-analysis/route.ts` (lines 81–87) only checks `sb.auth.getUser()` + `checkEndpointRateLimit(user.id, 'gap-analysis')` (5/day), calling OpenAI `gpt-4.1-mini` for **Free** signed-in users without `requireSubscription()`.

### 3.3 Admin Boundary Policy Split (`proxy.ts` + `app/admin/layout.tsx` vs `requireAdmin()`)
- `proxy.ts` and `app/admin/layout.tsx` check `isOwner(user.email)` (fail-closed `OWNER_EMAIL` env var).
- API routes (`/api/admin/*`, `/api/analytics/*`) and `components/AdminGuard.tsx` check `profiles.role === 'admin'`.
- Verified via Vitest (`member-tier-boundaries.test.ts`): Anonymous, Free, and Pro non-admin users receive `403 Forbidden` on all tested admin/analytics endpoints. However, if a non-owner is promoted to `role = 'admin'`, they can hit `/api/admin/*` APIs while being redirected away from `/admin/*` pages; conversely, if the owner lacks `role = 'admin'` in `profiles`, `/admin` pages load but API fetches fail with `403`.

### 3.4 Billing Portal & Post-Checkout UX (`app/pricing/page.tsx`, `app/dashboard/profile/page.tsx`)
- Not modified per "no billing changes" constraint.
- `grep -rn "stripe/portal" app/ components/ lib/` returned **0 UI callers**. `ProfilePage` links "Manage subscription" to `/pricing`, where the only CTA reads *"Subscribe — A$14.99 / mo"* (though `app/api/stripe/checkout/route.ts` lines 81–88 smartly redirects existing active subscribers to the Stripe billing portal, users have no visible "Manage / Cancel subscription" button and `/dashboard` ignores `?subscribed=1`).
- Also `app/dashboard/messages/MessagesClient.tsx` is dead legacy code (`app/dashboard/messages/page.tsx` redirects to `/network/messages`), and still references a broken message-ID `PATCH` contract; safe to delete in a cleanup PR.

---

## 4. Read-Only Assessment: Resume Feedback Credibility

**Files reviewed (read-only):** `lib/resume/rubric.ts`, `lib/resume-analyser.ts`, `app/api/resume-analyse/route.ts`, `app/dashboard/resume-analyser/page.tsx`, `app/dashboard/resume-analyser/ReportView.tsx`, `app/resume/page.tsx`, `app/api/resume-match/route.ts`.

### What Makes It Credible (Strong)
1. **Deterministic, auditable scoring ("code measures, AI coaches"):** `lib/resume/rubric.ts` implements 20 explicit rules across 5 categories (100 pts total) with zero LLM involvement in the numeric score. Every criterion returns `measured`, `target`, `why`, curated Australian sources (AHRC, ATO, SEEK, UQ, Adelaide, Grattan Institute, Ladders), quoted `evidence`, and an exact `plan` (`scoreAfter`) showing point gains.
2. **Anti-gaming & anti-hallucination guardrails:**
   - Thin-resume substance scaling (`substance = clamp01(min(nb/3, words/120))`) prevents blank/minimal resumes from farming avoidance points.
   - Relevance cap (`RELEVANCE_CAP = 40` when role skill coverage `< 15%`) prevents neatly formatted irrelevant resumes from scoring high.
   - Prompt-injection detection (`hidden-text` critical rule) flags hidden screener instructions.
   - Listed-only vs evidenced skills receive half vs full credit, penalising keyword stuffing.
   - `parseCoaching()` in `lib/resume-analyser.ts` strictly validates every Claude rewrite: drops any rewrite that alters `before`, invents any number not in the original bullet (enforcing `[placeholder]` brackets), lacks an action verb, or exceeds 36 words; drops summaries containing numbers absent from the resume.
   - Graceful degradation: if Claude coaching fails or is unconfigured, the deterministic `report` still succeeds cleanly.

### Credibility & Reliability Risks Found (Read-Only Recommendations)
1. **Suspect Claude model ID in `lib/resume-analyser.ts:19`:** `RESUME_ANALYSER_MODEL = 'claude-haiku-5-5'` (whereas `docs/agents/security-and-api.md` §9.4 specifies `'claude-haiku-4-5-20251001'`). If `'claude-haiku-5-5'` is not a valid Anthropic API alias, `requestCoaching()` will fail on every live upload and silently degrade to `coaching: null`, stripping bullet rewrites from Pro users.
2. **Misleading `/pricing` claim + broken error handling on `/resume` (`app/resume/page.tsx` & `app/api/resume-match/route.ts`):**
   - `/api/resume-match` compares any pasted JD against **Henry Tsai's hardcoded portfolio resume** (`lib/resume-data.ts`), not the signed-in member's resume. While `/resume` labels this clearly, `/pricing` lists *"AI resume match & gap analysis"* as a Pro benefit, which misleads buyers into expecting user-resume-to-JD matching.
   - `JobMatchWidget` in `app/resume/page.tsx` (lines 48–60) does not check `res.ok`; for signed-out (401) or Free (403) users it calls `setResult(data)` on `{ error: ... }`, rendering `undefined%` instead of an error or `<UpgradeCTA>`.
3. **Regex edge cases in deterministic parsing:** `isQuantified()` strips 4-digit years (`19xx`/`20xx`), which is good, but version numbers like `React 19`, `ES6`, or `HTTP/2` can still count as "quantified impact". Worth tightening in future rubric versions (`RUBRIC_VERSION` bump).

---

## 5. Read-Only Assessment: Course & Learning Utility

**Files reviewed (read-only):** `app/learn/LearnPageClient.tsx`, `app/learn/[path]/PathTracker.tsx`, `app/dashboard/learn/page.tsx`, `app/learn/youtube/[videoId]/StudySession.tsx`, `lib/skill-paths.ts`, `lib/skill-content.ts`.

### Strengths
1. **Well-structured AU-relevant career paths:** 5 role paths (`junior-frontend`, `junior-fullstack`, `junior-backend`, `junior-data-engineer`, `junior-devops`) with phased progression, rich topic guides (`lib/skill-content.ts`), project prompts, and spaced-repetition browser reminders (`lib/review-notifications.ts`, 5 reviews to mastery).
2. **YouTube Study Sessions (`StudySession.tsx`):** High practical utility for Pro learners — turns technical YouTube videos into structured essays, chapter breakdowns, collapsible key concepts, flashcards, audio scripts, and scored quizzes (which also feed the Readiness Score).
3. **Interactive labs & breadth:** Includes Claude Skills, Claude Lab terminal simulator, AI Engineer terminal, GitHub Skills, IBM courses, and Mermaid diagrams.

### Learning Depth & State Gaps Found (Read-Only Recommendations)
1. **Self-reported progress without mastery verification on core skill paths:** In `PathTracker.tsx`, ticking a skill/review immediately increments `review_count` with no quiz, code check, or artifact submission. Learners can click through to "Mastered" in seconds, reducing real retention value compared to the YouTube quiz flow.
2. **Path ID mismatches in colour/accent maps:** Both `app/learn/LearnPageClient.tsx` (`PATH_ACCENTS`, lines 55–56) and `app/dashboard/learn/page.tsx` (`PATH_COLORS`, lines 28–29) use `'data-engineer'` and `'devops-cloud'` instead of the actual `SKILL_PATHS` IDs `'junior-data-engineer'` and `'junior-devops'`, causing fallback styling.
3. **Silent failure & missing error states:** `app/dashboard/learn/page.tsx` and `PathTracker.tsx` ignore Supabase query/upsert errors — if a write fails, the user receives no feedback, and `DashboardLearnPage` renders "No paths enrolled yet" on query errors.
4. **Pro gate clarity in `PathTracker.tsx`:** `generateDiagram()` calls `/api/learn/diagram` (Pro-only) and shows a raw `data.error` string on 403 rather than an `<UpgradeCTA>` link to `/pricing`.

# AGENTS.md — Gradland

Single source of truth for every AI agent (Claude Code, Codex, Copilot) and developer.
This file holds the rules you need on **every** task. Topic detail lives in `docs/agents/` —
read the relevant file before touching that area.

| Before you touch… | Read |
|---|---|
| API routes, auth, Supabase clients, env vars, Claude calls | `docs/agents/security-and-api.md` |
| Pages, components, CSS, images, UX | `docs/agents/frontend.md` (+ `DESIGN.md` for the full design system) |
| Migrations, queries, `content/` markdown | `docs/agents/data-and-content.md` |
| Commits, pushes, PRs, review gates | `docs/agents/git-workflow.md` |
| Issues, triage, specs, domain vocabulary | `docs/agents/issue-tracker.md`, `triage-labels.md`, `domain.md` (see "Agent skills" below) |

---

## 1. What this app is

**Gradland** is a production career platform for international IT graduates in Australia — not a blog with tools bolted on.

> Resume analyser · Interview prep · Visa tracker · Salary checker · Job search · Learning paths

The blog content (writing, digest, githot, AI news, visa news) is an SEO/engagement moat, not the core product. Prioritise the career-tools audience: **international students and 482/485/PR applicants in AU tech roles**. Product scope: `PRD.md`.

**Brand:** Modern Australian Editorial — Sunlit Sandstone & Eucalyptus (light) / Southern Cross Tasman Night (dark), accented with Eucalyptus Teal (`#0f766e`), Outback Terracotta Ochre (`#c2552d`), and Golden Wattle (`#c68b18`). Clean hairline borders (`var(--panel-border)`), soft editorial elevation (`var(--panel-shadow)`), `Lora` headings, `Space Grotesk` UI. Australian English.

## 2. Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | **Next.js 16.2** (App Router, Turbopack) | Breaking changes vs 13/14 — see §3 |
| Language | TypeScript (strict) | No `any` without a comment explaining why |
| Styling | **CSS custom properties + inline styles** | No Tailwind, no CSS Modules |
| Auth | **Supabase Auth + `@supabase/ssr`** | Cookie sessions; auth guard + CSP nonce in `proxy.ts` |
| Database | **Supabase Postgres** with RLS | Service role only for write-bypass |
| Payments | **Stripe** | Test keys in `.env.local` |
| AI | **Anthropic Claude** (`@anthropic-ai/sdk`) | Haiku for automation, Sonnet for interactive |
| Tests | **Vitest** + Testing Library | `__tests__/` |
| Deploy | **Vercel** native Git integration | `main` deploys; gated by the `check` job |
| Content | Markdown in `content/` | Read at build time via `lib/posts.ts` |

## 3. Next.js 16 — read the bundled docs first

This version differs from training data. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/`.

- `cookies()`, `headers()`, `params`, `searchParams` are **async** — always `await` them
- Middleware lives in `proxy.ts` (Next 16 naming) using the `@supabase/ssr` pattern — never `@supabase/auth-helpers-nextjs`
- `next/font` is the only font loading method
- Never `images: { unoptimized: true }` — add hosts to `remotePatterns`
- Heed every deprecation warning in build output

## 4. Commands

```bash
npm run dev          # local dev server
npm test             # vitest run
npm run check        # FULL gate: lockfile sync → npm audit (moderate+) → content validation → vitest → next build
```

`npm run check` must pass before any push to `main` (enforced by `.git/hooks/pre-push` via `sh scripts/setup-hooks.sh`, and by the required `check` job in `.github/workflows/deploy.yml`).

- Audit failure → `npm audit fix` or an `overrides` entry in `package.json`. Never `--no-verify` except content-only commits.
- Lockfile drift → run `npm install` and commit the regenerated `package-lock.json`. Never hand-edit it.

## 5. Non-negotiable rules (detail in `docs/agents/`)

**Security**
- Every route that calls Claude: `requireSubscription()` + `checkEndpointRateLimit()` from `lib/subscription.ts`. No exceptions — an unlimited route is a billing liability.
- Supabase: `createSupabaseServer()` in server code, `createSupabaseService()` only for admin writes, `supabase` from `lib/supabase.ts` in client components. Never the service role in client code or middleware.
- Validate and truncate every user input; allowlists for enums; no string-built SQL.
- Never prefix a secret with `NEXT_PUBLIC_`. Preserve the security headers in `next.config.ts`.

**Frontend**
- Server Components by default; `'use client'` only for state/effects/browser APIs.
- Design tokens only (`var(--ink)`, never `#140a05`). Hover/focus via CSS classes in `globals.css`, never JS mouse handlers.
- One breakpoint: `@media (max-width: 640px)`.
- `<Link>` for internal routes, `<Image>` with width/height for images.
- Every data-fetching client component has a skeleton and an explicit error state — no silent failures.
- Keep company links beside the role link on interview cards. Never nest anchors.
- Keep GitHot captions above native playback controls. Pause each video at 375px to verify the text stays visible.
- Check the signed-out layout at 375px and 641px. Keep hidden form labels at 1px when stretching mobile inputs, and test opening the sign-in sheet before resolving cookie consent.
- Static by default; `revalidate` for ISR; `force-dynamic` only for per-user DB pages.

**Data**
- Schema changes = new numbered migration in `supabase/` with RLS + policies + indexes. Never edit old migrations.
- Always `.limit(N)`, `.maybeSingle()` when a row may not exist, explicit `.select('cols')`.

## 6. Resolved anti-patterns — do not re-introduce

For career features, document the target population, evidence, outcome and denominator. Use evidence published and collected from 2024 onwards, preferring the latest three years (see the [job outcomes audit](docs/audits/2026-12-21-job-outcomes.md)). Keep apply clicks separate from confirmed submissions and preserve later stages. Use the same task list, skill denominator and inbox source across views. Treat scores as practice feedback until validated against hiring outcomes.

| Anti-pattern | Correct approach |
|-------------|-----------------|
| `@import` from Google Fonts | `next/font` in `app/layout.tsx` |
| `images: { unoptimized: true }` | Add hosts to `remotePatterns` in `next.config.ts` |
| `force-dynamic` on static pages | `export const revalidate = N` |
| Raw `<img>` | `<Image>` from `next/image` with explicit `width`/`height` |
| `<a href>` for internal routes | `<Link>` from `next/link` |
| `onMouseEnter`/`onMouseLeave` for hover styling | `:hover` class in `globals.css` |
| Hardcoded hex colours | Design tokens (`var(--vermilion)`) |
| In-memory rate-limit `Map` | `checkRateLimit` from `lib/rate-limit-db.ts` |
| Missing auth/CSP middleware | Extend `proxy.ts` |
| Assuming a migration in `supabase/` is live, or reusing a number (`020_job_listings` and most of 021–030 were never applied to production) | Take the next free number (`ls supabase`), apply it, then confirm it shows in production `list_migrations` — `__tests__/scripts/migration-numbers.test.ts` guards this |
| Relying on an own-row RLS policy to protect sensitive columns (it limits rows, not columns) | Revoke table-wide writes and grant clients only the columns they need (`041`); privileged `profiles` fields are written with the service role |
| Keeping job rows alive just because their grace period hasn't ended | Rows no source re-listed get their apply link checked each run (`lib/jobs/liveness.ts`); only clear signals (404/410, id-dropping redirect, "no longer available" text) delete — blocks/timeouts are `unknown`, never `closed` |

## 7. Workflow

1. **Plan** — add a `TODO.md` entry (what, why, files) before any new feature or significant UI change.
2. **Implement** — follow the rules above and the relevant `docs/agents/` file.
3. **Validate** — `npm run check` passes clean.
4. **Commit** — `type(scope): summary` (types: feat, fix, perf, security, refactor, docs, chore, style). One logical change per commit. Full protocol: `docs/agents/git-workflow.md`.
5. **Ask before committing/pushing** — never commit or push without explicit confirmation from the human.

**Human review required before merge** (never push autonomously): `app/api/stripe/`, migrations that drop tables/columns, `lib/auth-server.ts`, `lib/subscription.ts`, new `NEXT_PUBLIC_` vars, `.github/workflows/deploy.yml`.

## 8. CI agents

Scheduled GitHub Actions agents (analyst, developer loop, daily content) authenticate with `CLAUDE_CODE_OAUTH_TOKEN` (Claude Code subscription — regenerate with `claude setup-token`). Content scripts shell out via `scripts/llm-claude.ts`. Details: `docs/agents/security-and-api.md` §5.7.

## Agent skills

Matt Pocock's engineering skills are enabled via the `mattpocock-skills` plugin (`.claude/settings.json`). Day-to-day flow: `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement` (drives `/tdd`, closes with `/code-review`).

### Issue tracker

GitHub Issues on `Sheng-wei-Tsai/gradland` (in Claude Code cloud sessions `gh` porcelain fails — use `gh api` REST). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root, created lazily by `/domain-modeling`. See `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

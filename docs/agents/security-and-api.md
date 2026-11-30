# Security & API route rules

> Detail file referenced from `AGENTS.md`. Section numbers match the original AGENTS.md so older references still resolve.

## 5. Security Rules — Non-Negotiable

### 5.1 Every API route that calls Claude MUST have rate limiting

```ts
// ✅ Correct — every Claude-calling route must do this
const auth = await requireSubscription();        // auth + global 50/day limit
if (auth instanceof NextResponse) return auth;

const withinLimit = await checkEndpointRateLimit(auth.user.id, 'your-endpoint');
if (!withinLimit) return rateLimitResponse();
```

Use `requireSubscription()` from `lib/subscription.ts`. Register expensive endpoints in `ENDPOINT_LIMITS`.
**No exceptions.** A route without rate limiting is a billing liability.

### 5.2 Supabase client selection rules

| Context | Client | Why |
|---------|--------|-----|
| Server Components, Route Handlers (reading user data) | `createSupabaseServer()` from `lib/auth-server.ts` | Reads session from cookies |
| Route Handlers (admin/billing writes, bypassing RLS) | `createSupabaseService()` from `lib/auth-server.ts` | Service role — use sparingly |
| Client Components | `supabase` from `lib/supabase.ts` | Anon key, RLS enforced |
| Middleware | `createServerClient` from `@supabase/ssr` with request/response cookies | Only pattern that works in Edge |

**Never** use the service role client in client components or middleware.
**Never** expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

### 5.3 Auth pattern for protected route handlers

```ts
// ✅ Correct pattern for non-AI routes that need auth
import { createSupabaseServer } from '@/lib/auth-server';

export async function GET(req: NextRequest) {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // ... rest of handler
}
```

### 5.4 Input validation rules

- Validate EVERY user-supplied value before it touches a database or API call
- Use allowlists for enum-style inputs (see `app/api/onboarding/route.ts` for the pattern)
- Truncate free-text strings at a known max (e.g., `.slice(0, 500)`)
- Never interpolate user input directly into SQL — use Supabase's parameterised query builder
- Validate `sessionId` format on analytics endpoints — do not accept arbitrary strings

### 5.5 Security headers

Every new `next.config.ts` change must preserve the `headers()` config with at minimum:
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

### 5.6 What `NEXT_PUBLIC_` means

Any `NEXT_PUBLIC_` env var is shipped to the browser and visible to all users. Currently exposed (intentionally):
- `NEXT_PUBLIC_SUPABASE_URL` — safe (public anon endpoint)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — safe (enforces RLS)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — safe (Stripe publishable)
- `NEXT_PUBLIC_APP_URL` — safe

**Never** prefix a secret key (service role, private API key, webhook secret) with `NEXT_PUBLIC_`.

### 5.7 CI agent secrets — `CLAUDE_CODE_OAUTH_TOKEN`

The daily analyst and developer GitHub Actions workflows authenticate using the **Claude Code Pro subscription**, not a pay-as-you-go API key.

| Secret | Purpose | How to generate |
|--------|---------|-----------------|
| `CLAUDE_CODE_OAUTH_TOKEN` | Lets the `claude` CLI in GitHub Actions bill against your Pro subscription quota instead of API credits. Used by the daily analyst, developer, and **all daily content workflows** (digest, githot, ai-news, visa-news, idle-posts). Content scripts shell out via `scripts/llm-claude.ts`. | Run `claude setup-token` in your local terminal (must be signed into Claude Code Pro), then paste the output into GitHub → repo Settings → Secrets → `CLAUDE_CODE_OAUTH_TOKEN` |
| `ANTHROPIC_API_KEY` | Optional fallback only. No active workflow consumes it after the OAuth migration; kept available for ad-hoc local runs of legacy scripts. | Anthropic Console → API Keys |

When the Pro subscription quota is exhausted, the developer workflow automatically creates a GitHub Issue assigned to `@copilot` so the GitHub Copilot Pro+ coding agent picks up the task instead. No manual intervention needed.

If `CLAUDE_CODE_OAUTH_TOKEN` ever stops working (token expiry), re-run `claude setup-token` locally and update the secret.

---

## 9. API Route Patterns

### 9.1 Paid AI endpoints — full template

```ts
import { NextRequest, NextResponse } from 'next/server';
import { requireSubscription, checkEndpointRateLimit, recordUsage, rateLimitResponse } from '@/lib/subscription';

export async function POST(req: NextRequest) {
  // 1. Auth + global rate limit
  const auth = await requireSubscription();
  if (auth instanceof NextResponse) return auth;

  // 2. Per-endpoint rate limit (register in ENDPOINT_LIMITS if expensive)
  const ok = await checkEndpointRateLimit(auth.user.id, 'your-endpoint');
  if (!ok) return rateLimitResponse();

  // 3. Parse + validate input
  const body = await req.json().catch(() => null);
  if (!body?.requiredField) {
    return NextResponse.json({ error: 'requiredField is required' }, { status: 400 });
  }

  // 4. Call Claude (always claude-haiku-4-5-20251001 for cost efficiency unless quality is critical)
  // 5. Record usage
  await recordUsage(auth.user.id, 'your-endpoint');

  return NextResponse.json(result);
}
```

### 9.2 Free authenticated endpoints

```ts
const sb = await createSupabaseServer();
const { data: { user } } = await sb.auth.getUser();
if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
```

### 9.3 Public endpoints (analytics, visa-news, jobs)

These are intentionally unauthenticated. Still validate and sanitise ALL inputs.
Use anon key client where database access is needed (not service role).

### 9.4 Model selection

| Use case | Model |
|----------|-------|
| Automated pipelines (fetch-ai-news, fetch-visa-news, quizzes) | `claude-haiku-4-5-20251001` |
| Interactive user-facing features (interview, analysis, mentor) | `claude-sonnet-4-6` |
| Complex multi-step reasoning | `claude-opus-4-7` |

> These are the IDs the codebase currently uses. Newer Claude models exist; upgrading is a product/cost decision — do it deliberately in one PR, not piecemeal.

---


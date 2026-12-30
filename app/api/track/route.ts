import { ANALYTICS_OPT_IN, CONSENT_COOKIE } from '@/lib/analytics-consent';
import { createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseService } from '@/lib/auth-server';
import { checkRateLimit } from '@/lib/rate-limit-db';
import { assertSameOrigin } from '@/lib/safety';
import { SOURCE_COOKIE, TOUCH_DAYS, isMissingSchema, parseTouch, touchValue } from '@/lib/attribution';
import { campaignTag } from './campaign';

const sb = createSupabaseService();

// ── sessionId must be a 64-char hex or UUID-like string ──────────────────────
const SESSION_RE = /^[a-f0-9-]{32,64}$/i;

/** Remember the latest non-direct source. A repeat keeps its first date, so it stays earlier than the sign-up. */
function rememberSource(req: NextRequest, res: NextResponse, tag: string | null) {
  const known = parseTouch(req.cookies.get(SOURCE_COOKIE)?.value);
  if (known && (tag === null || tag === known.tag)) return;
  res.cookies.set(SOURCE_COOKIE, touchValue(tag, Date.now()), {
    path: '/', maxAge: TOUCH_DAYS * 86_400, sameSite: 'lax',
    secure: req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:',
  });
}

/** An apply link was opened. This is not an application: see supabase/043 and 045. */
async function saveApplyClick(sessionId: string, url: unknown) {
  if (typeof url !== 'string' || url.length > 4000 || !/^https?:\/\//i.test(url) || !URL.canParse(url)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const { error } = await sb.from('apply_clicks').upsert(
    { session_id: sessionId, job_key: createHash('sha256').update(url).digest('hex') },
    { onConflict: 'session_id,job_key', ignoreDuplicates: true },
  );
  if (error && !isMissingSchema(error)) console.error('[track] apply_clicks upsert failed:', error.message);
  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  try {
    // Server-side consent gate — defence in depth alongside the client check.
    // Required by AU Privacy Act + GDPR: no analytics processing without opt-in.
    if (req.cookies.get(CONSENT_COOKIE)?.value !== ANALYTICS_OPT_IN || req.headers.get('dnt') === '1') {
      // 204 No Content — body MUST be empty per RFC 9110 §15.3.5
      return new NextResponse(null, { status: 204 });
    }

    // IP from Vercel edge header; fall back to a placeholder in local dev
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1';

    const limited = await checkRateLimit(`track:${ip}`, 60, 60);
    if (limited) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await req.json();
    const { event, url, path, referrer, device, sessionId, utmSource, utmCampaign } = body;

    if (event === 'apply' && typeof sessionId === 'string' && SESSION_RE.test(sessionId)) return saveApplyClick(sessionId, url);

    // Validate required fields + sessionId format
    if (!path || !sessionId || !SESSION_RE.test(sessionId)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // Sanitise path — must start with /
    const cleanPath = typeof path === 'string' && path.startsWith('/')
      ? path.slice(0, 500)
      : null;
    if (!cleanPath) return NextResponse.json({ ok: false }, { status: 400 });

    const country = req.headers.get('x-vercel-ip-country') ?? null;
    const city    = req.headers.get('x-vercel-ip-city')    ?? null;

    let cleanReferrer: string | null = null;
    if (referrer) {
      try {
        const from    = new URL(referrer);
        const appHost = process.env.NEXT_PUBLIC_APP_URL
          ? new URL(process.env.NEXT_PUBLIC_APP_URL).host
          : 'gradland.au';
        // App referrers have no origin, e.g. android-app://com.linkedin.android
        cleanReferrer = from.host !== appHost && /^(https?|android-app):$/.test(from.protocol) ? `${from.protocol}//${from.host}` : null;
      } catch {
        cleanReferrer = null;
      }
    }

    const tag = campaignTag(utmSource, utmCampaign) ?? cleanReferrer;
    const { error: upsertError } = await sb.from('page_views').upsert(
      {
        path:       cleanPath,
        referrer:   tag,
        country,
        city,
        device:     ['mobile', 'tablet', 'desktop'].includes(device) ? device : 'desktop',
        session_id: sessionId.slice(0, 64),
      },
      { onConflict: 'session_id,path', ignoreDuplicates: true },
    );
    if (upsertError) console.error('[track] page_views upsert failed:', upsertError.message);

    const res = NextResponse.json({ ok: true });
    rememberSource(req, res, tag);
    return res;
  } catch {
    // Return 500 so Sentry/Vercel observability can surface the failure;
    // the client fires-and-forgets so this is safe to ignore on the frontend.
    return new NextResponse(null, { status: 500 });
  }
}

import { ANALYTICS_OPT_IN, CONSENT_COOKIE } from '@/lib/analytics-consent';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { SOURCE_COOKIE, isAccountFromTouch, isMissingSchema, parseTouch } from '@/lib/attribution';
import { checkRateLimit } from '@/lib/rate-limit-db';
import { assertSameOrigin } from '@/lib/safety';

/**
 * Records which channel brought a new account, once. Called after sign-in.
 * The account comes from the session and the source from our own cookie; the body is ignored.
 */
export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  if (req.cookies.get(CONSENT_COOKIE)?.value !== ANALYTICS_OPT_IN || req.headers.get('dnt') === '1') {
    return new NextResponse(null, { status: 204 });
  }

  const authSb = await createSupabaseServer();
  const { data: { user } } = await authSb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const touch = parseTouch(req.cookies.get(SOURCE_COOKIE)?.value);
  if (!touch || !isAccountFromTouch(touch, user.created_at)) return NextResponse.json({ recorded: false });

  if (await checkRateLimit(`attribution:${user.id}`, 60, 10)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  // Service role: clients have no access to this table. An existing row always wins.
  const { error } = await createSupabaseService().from('signup_attribution').upsert(
    { user_id: user.id, tag: touch.tag, touched_at: new Date(touch.at).toISOString() },
    { onConflict: 'user_id', ignoreDuplicates: true },
  );
  if (isMissingSchema(error)) return NextResponse.json({ recorded: false }); // 045 not applied yet
  if (error) {
    console.error('[auth/attribution] insert failed:', error.message);
    return NextResponse.json({ error: 'Failed to record source' }, { status: 500 });
  }
  return NextResponse.json({ recorded: true });
}

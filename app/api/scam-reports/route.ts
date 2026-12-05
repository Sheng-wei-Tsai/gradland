import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { checkRateLimit } from '@/lib/rate-limit-db';
import { assertSameOrigin } from '@/lib/safety';
import { normalizeEmail, parseScamReport, type PublicScamAlert } from '@/lib/scam-reports';

const ALERT_COLUMNS = 'sender_email, report_count, red_flags, claimed_companies, first_reported_at, last_reported_at';
const REPORTS_PER_DAY = 5;

// GET — public list of reviewed alerts, or an exact lookup with ?email=
export async function GET(req: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ alerts: [] });
  }

  const rawEmail = req.nextUrl.searchParams.get('email');
  const email = rawEmail === null ? null : normalizeEmail(rawEmail);
  if (rawEmail !== null && !email) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
  }

  // The view only exposes approved, aggregated rows (no reporter, no description).
  const sb = createSupabaseService();
  let query = sb.from('public_scam_alerts').select(ALERT_COLUMNS);
  if (email) query = query.eq('sender_email', email);
  const { data, error } = await query.order('last_reported_at', { ascending: false }).limit(email ? 1 : 200);

  if (error) return NextResponse.json({ error: 'Failed to load scam alerts' }, { status: 500 });
  return NextResponse.json({ alerts: (data ?? []) as PublicScamAlert[] });
}

// POST — signed-in users submit a report; it stays private until an admin approves it.
export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sign in to report a scam' }, { status: 401 });

  if (await checkRateLimit(`scam-report:${user.id}`, 86_400, REPORTS_PER_DAY)) {
    return NextResponse.json({ error: 'Daily report limit reached. Try again tomorrow.' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = parseScamReport(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { error } = await sb
    .from('scam_reports')
    .insert({ ...parsed.value, reporter_id: user.id });

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'You have already reported this address' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to save report' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, status: 'pending' }, { status: 201 });
}

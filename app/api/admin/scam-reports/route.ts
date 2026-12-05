import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

export interface AdminScamReport {
  id:              string;
  sender_email:    string;
  sender_name:     string | null;
  claimed_company: string | null;
  channel:         string;
  red_flags:       string[];
  description:     string;
  status:          'pending' | 'approved' | 'rejected';
  reviewed_at:     string | null;
  created_at:      string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = { approve: 'approved', reject: 'rejected', reopen: 'pending' } as const;

// GET — every report for review (reporter id is not returned)
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const sb = createSupabaseService();
  const { data, error } = await sb
    .from('scam_reports')
    .select('id, sender_email, sender_name, claimed_company, channel, red_flags, description, status, reviewed_at, created_at')
    .order('created_at', { ascending: false })
    .limit(300);

  if (error) return NextResponse.json({ error: 'Failed to load reports' }, { status: 500 });
  return NextResponse.json({ reports: (data ?? []) as AdminScamReport[] });
}

// PATCH — approve (publish), reject, or reopen a report
export async function PATCH(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null) as { id?: unknown; action?: unknown } | null;
  if (typeof body?.id !== 'string' || !UUID_RE.test(body.id)) {
    return NextResponse.json({ error: 'id must be a valid UUID' }, { status: 400 });
  }
  if (typeof body.action !== 'string' || !(body.action in ACTIONS)) {
    return NextResponse.json({ error: 'action must be approve | reject | reopen' }, { status: 400 });
  }
  const status = ACTIONS[body.action as keyof typeof ACTIONS];

  const sb = createSupabaseService();
  const { data, error } = await sb
    .from('scam_reports')
    .update({ status, reviewed_at: status === 'pending' ? null : new Date().toISOString() })
    .eq('id', body.id)
    .select('id, status')
    .maybeSingle();

  if (error) return NextResponse.json({ error: 'Failed to update report' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Report not found' }, { status: 404 });
  return NextResponse.json({ report: data });
}

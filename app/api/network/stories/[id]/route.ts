import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Other'] as const;
const VALID_CHANNELS = ['job_board', 'alumni', 'meetup', 'peer', 'direct_employer', 'other'] as const;
const PUBLIC_COLS = 'id, role_title, city, channel, practical_steps, consent_publish, created_at, updated_at';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const { id } = await params;
  if (!UUID_RE.test(id ?? '')) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.role_title === 'string') patch.role_title = body.role_title.trim().slice(0, 100);
  if (typeof body.city === 'string') {
    if (!(VALID_CITIES as readonly string[]).includes(body.city)) {
      return NextResponse.json({ error: 'Invalid city' }, { status: 400 });
    }
    patch.city = body.city;
  }
  if (typeof body.channel === 'string') {
    if (!(VALID_CHANNELS as readonly string[]).includes(body.channel)) {
      return NextResponse.json({ error: 'Invalid channel' }, { status: 400 });
    }
    patch.channel = body.channel;
  }
  if (typeof body.practical_steps === 'string') {
    const steps = body.practical_steps.trim().slice(0, 1200);
    if (steps.length < 20) return NextResponse.json({ error: 'practical_steps must be at least 20 characters' }, { status: 400 });
    patch.practical_steps = steps;
  }
  if (typeof body.consent_publish === 'boolean') patch.consent_publish = body.consent_publish;

  const { data, error } = await createSupabaseService()
    .from('network_success_stories')
    .update(patch)
    .eq('id', id)
    .eq('user_id', user.id)
    .select(PUBLIC_COLS)
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: 'Failed to update story' }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const { id } = await params;
  if (!UUID_RE.test(id ?? '')) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { error } = await createSupabaseService()
    .from('network_success_stories')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: 'Failed to remove story' }, { status: 500 });
  return NextResponse.json({ ok: true });
}

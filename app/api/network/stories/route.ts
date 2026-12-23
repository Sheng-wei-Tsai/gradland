import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

const VALID_CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Other'] as const;
const VALID_CHANNELS = ['job_board', 'alumni', 'meetup', 'peer', 'direct_employer', 'other'] as const;
const PUBLIC_COLS = 'id, role_title, city, channel, practical_steps, consent_publish, created_at, updated_at';

export const dynamic = 'force-dynamic';

export async function GET() {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();

  const published = await sb
    .from('network_success_stories')
    .select(PUBLIC_COLS)
    .eq('consent_publish', true)
    .order('updated_at', { ascending: false })
    .limit(50);

  if (published.error) {
    return NextResponse.json({ stories: [], mine: [], unavailable: true });
  }

  let mine: unknown[] = [];
  if (user) {
    const own = await createSupabaseService()
      .from('network_success_stories')
      .select(PUBLIC_COLS)
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(10);
    mine = own.data ?? [];
  }

  return NextResponse.json({
    stories: published.data ?? [],
    mine,
    unavailable: false,
  });
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });

  const role_title = typeof body.role_title === 'string' ? body.role_title.trim().slice(0, 100) : '';
  const city = typeof body.city === 'string' ? body.city : '';
  const channel = typeof body.channel === 'string' ? body.channel : '';
  const practical_steps = typeof body.practical_steps === 'string' ? body.practical_steps.trim().slice(0, 1200) : '';
  const consent_publish = body.consent_publish === true;

  if (!role_title) return NextResponse.json({ error: 'role_title is required' }, { status: 400 });
  if (!(VALID_CITIES as readonly string[]).includes(city)) {
    return NextResponse.json({ error: 'Invalid city' }, { status: 400 });
  }
  if (!(VALID_CHANNELS as readonly string[]).includes(channel)) {
    return NextResponse.json({ error: 'Invalid channel' }, { status: 400 });
  }
  if (practical_steps.length < 20) {
    return NextResponse.json({ error: 'practical_steps must be at least 20 characters' }, { status: 400 });
  }
  if (!consent_publish) {
    return NextResponse.json({ error: 'Publishing needs explicit consent' }, { status: 400 });
  }

  const { count } = await createSupabaseService()
    .from('network_success_stories')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id);

  if ((count ?? 0) >= 5) {
    return NextResponse.json({ error: 'You can keep up to 5 stories' }, { status: 400 });
  }

  const { data, error } = await createSupabaseService()
    .from('network_success_stories')
    .insert({
      user_id: user.id,
      role_title,
      city,
      channel,
      practical_steps,
      consent_publish: true,
    })
    .select(PUBLIC_COLS)
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: 'Failed to save story' }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

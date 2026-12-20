import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

export async function GET() {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await sb
    .from('visa_tracker')
    .select('employer, occupation, started_at, steps')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: 'Failed to load tracker' }, { status: 500 });
  return NextResponse.json(data ?? { employer: '', occupation: '', started_at: null, steps: {} });
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { employer?: string; occupation?: string; started_at?: string; steps?: unknown };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }

  const rawStartedAt = typeof body.started_at === 'string' ? body.started_at.trim() : body.started_at;
  const startedAt = rawStartedAt === '' || rawStartedAt === undefined ? null : rawStartedAt;
  if (startedAt !== null && (typeof startedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(startedAt))) {
    return NextResponse.json({ error: 'Invalid started_at format' }, { status: 400 });
  }

  const rawSteps = body.steps ?? {};
  if (typeof rawSteps !== 'object' || Array.isArray(rawSteps) || rawSteps === null) {
    return NextResponse.json({ error: 'steps must be a plain object' }, { status: 400 });
  }
  if (JSON.stringify(rawSteps).length > 4096) {
    return NextResponse.json({ error: 'steps payload too large' }, { status: 400 });
  }
  for (const k of Object.keys(rawSteps)) {
    if (!/^[1-9]\d*$/.test(k)) {
      return NextResponse.json({ error: 'steps keys must be positive integers' }, { status: 400 });
    }
  }
  const steps = rawSteps as Record<string, unknown>;

  const { error } = await sb.from('visa_tracker').upsert(
    {
      user_id:    user.id,
      employer:   typeof body.employer   === 'string' ? body.employer.trim().slice(0, 100)   : null,
      occupation: typeof body.occupation === 'string' ? body.occupation.trim().slice(0, 100) : null,
      started_at: startedAt,
      steps,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );

  if (error) return NextResponse.json({ error: 'Failed to save tracker' }, { status: 500 });
  return NextResponse.json({ ok: true });
}

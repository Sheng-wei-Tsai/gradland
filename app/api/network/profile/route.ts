import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseService, createSupabaseServer } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

const VALID_VISA_TYPES = ['485', '482', 'student', 'pr', 'citizen', 'other'] as const;
const VALID_CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Other'] as const;
const VALID_HELP_INTENTS = ['open', 'ask_role', 'practice', 'portfolio', 'offer_help'] as const;
const PROFILE_COLS = 'role_title, visa_type, skills, city, created_at, is_hired, hired_company, hired_skills, hired_message, show_visa, help_intent, willing_answer, willing_review_work, willing_help_job';

type VisaType = typeof VALID_VISA_TYPES[number];
type City     = typeof VALID_CITIES[number];

export async function GET() {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const svc = createSupabaseService();
  const first = await svc
    .from('anonymous_profiles')
    .select(PROFILE_COLS)
    .eq('user_id', user.id)
    .maybeSingle();
  if (!first.error) return NextResponse.json(first.data ?? null);

  const fallback = await svc
    .from('anonymous_profiles')
    .select('role_title, visa_type, skills, city, created_at, is_hired, hired_company, hired_skills, hired_message')
    .eq('user_id', user.id)
    .maybeSingle();

  return NextResponse.json(fallback.data ?? null);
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
  const visa_type  = body.visa_type as string;
  const city       = body.city as string;
  const skills: string[] = Array.isArray(body.skills)
    ? (body.skills as unknown[])
        .filter((s): s is string => typeof s === 'string')
        .map(s => s.trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  if (!role_title) {
    return NextResponse.json({ error: 'role_title is required' }, { status: 400 });
  }
  if (!VALID_VISA_TYPES.includes(visa_type as VisaType)) {
    return NextResponse.json({ error: 'Invalid visa_type' }, { status: 400 });
  }
  if (!VALID_CITIES.includes(city as City)) {
    return NextResponse.json({ error: 'Invalid city' }, { status: 400 });
  }

  // Referral board fields (optional)
  const is_hired      = body.is_hired === true;
  const hired_company = is_hired && typeof body.hired_company === 'string'
    ? body.hired_company.trim().slice(0, 100)
    : null;
  const hired_skills: string[] = is_hired && Array.isArray(body.hired_skills)
    ? (body.hired_skills as unknown[])
        .filter((s): s is string => typeof s === 'string')
        .map(s => s.trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 20)
    : [];
  const hired_message = is_hired && typeof body.hired_message === 'string'
    ? body.hired_message.trim().slice(0, 280)
    : null;

  const show_visa = body.show_visa === true;
  const help_intent = typeof body.help_intent === 'string' && (VALID_HELP_INTENTS as readonly string[]).includes(body.help_intent)
    ? body.help_intent
    : 'open';
  const willing_answer = body.willing_answer !== false;
  const willing_review_work = body.willing_review_work === true;
  const willing_help_job = body.willing_help_job === true;

  const { data, error } = await createSupabaseService()
    .from('anonymous_profiles')
    .upsert(
      {
        user_id: user.id,
        role_title,
        visa_type,
        skills,
        city,
        is_hired,
        hired_company,
        hired_skills,
        hired_message,
        show_visa,
        help_intent,
        willing_answer,
        willing_review_work,
        willing_help_job,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    .select(PROFILE_COLS)
    .maybeSingle();

  if (!error && data) return NextResponse.json(data);

  const fallback = await createSupabaseService()
    .from('anonymous_profiles')
    .upsert(
      {
        user_id: user.id,
        role_title,
        visa_type,
        skills,
        city,
        is_hired,
        hired_company,
        hired_skills,
        hired_message,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    .select('role_title, visa_type, skills, city, created_at, is_hired, hired_company, hired_skills, hired_message')
    .maybeSingle();

  if (fallback.error || !fallback.data) {
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
  }
  return NextResponse.json(fallback.data);
}

export async function DELETE(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { error } = await createSupabaseService().from('anonymous_profiles').delete().eq('user_id', user.id);
  if (error) return NextResponse.json({ error: 'Failed to leave network' }, { status: 500 });
  return NextResponse.json({ ok: true });
}

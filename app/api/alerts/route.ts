import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import { parseSavedSearchFilters, type SavedSearchFilters } from '@/lib/jobs/saved-search';
import type { JobsRights, JobsType } from '@/lib/jobs/query';

const SELECT_LEGACY = 'id,keywords,location,full_time,frequency,created_at';
const SELECT_FULL = SELECT_LEGACY + ',filters,entry,rights,employment_type,remote,posted_days,salary_min,sort';

const RIGHTS: JobsRights[] = ['any', 'visa', 'sponsor', 'unspecified'];
const TYPES: JobsType[] = ['any', 'full-time', 'contract', 'part-time', 'internship'];

function missingColumn(error: { message?: string } | null): boolean {
  return /column|schema cache|does not exist/i.test(error?.message ?? '');
}

function readFilters(body: Record<string, unknown>): SavedSearchFilters {
  const nested = parseSavedSearchFilters(body.filters);
  const q = typeof body.keywords === 'string' ? body.keywords.trim().slice(0, 200) : (nested.q ?? '');
  const locationRaw = typeof body.location === 'string' ? body.location.trim().slice(0, 100) : '';
  const type: JobsType = TYPES.includes(body.type as JobsType)
    ? body.type as JobsType
    : nested.type ?? (body.full_time ? 'full-time' : 'any');
  const rights: JobsRights = RIGHTS.includes(body.rights as JobsRights)
    ? body.rights as JobsRights
    : nested.rights ?? 'any';
  return {
    q: nested.q ?? q,
    location: nested.location ?? 'all',
    remote: typeof body.remote === 'boolean' ? body.remote : nested.remote ?? false,
    entry: typeof body.entry === 'boolean' ? body.entry : nested.entry ?? false,
    rights,
    type,
    posted: nested.posted ?? null,
    salaryMin: nested.salaryMin ?? null,
    sort: nested.sort ?? 'newest',
    ...(locationRaw ? {} : {}),
  };
}

export async function GET() {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const full = await sb
    .from('job_alerts')
    .select(SELECT_FULL)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (!full.error) return NextResponse.json({ alerts: full.data });

  const legacy = await sb
    .from('job_alerts')
    .select(SELECT_LEGACY)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (legacy.error) return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  return NextResponse.json({ alerts: legacy.data });
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

  const keywords  = typeof body.keywords === 'string' ? body.keywords.trim().slice(0, 200)        : '';
  const location  = typeof body.location === 'string' ? body.location.trim().slice(0, 100)        : 'Brisbane';
  const full_time = Boolean(body.full_time);
  const frequency = ['daily', 'weekly', 'saved'].includes(body.frequency) ? body.frequency : 'saved';

  if (!keywords) return NextResponse.json({ error: 'keywords required' }, { status: 400 });

  const filters = readFilters(body as Record<string, unknown>);
  const fullPayload = {
    user_id: user.id,
    keywords,
    location: location || 'All Australia',
    full_time: full_time || filters.type === 'full-time',
    frequency,
    filters,
    entry: filters.entry,
    rights: filters.rights,
    employment_type: filters.type,
    remote: filters.remote,
    posted_days: filters.posted,
    salary_min: filters.salaryMin,
    sort: filters.sort,
  };

  const inserted = await sb
    .from('job_alerts')
    .insert(fullPayload)
    .select(SELECT_FULL)
    .maybeSingle();

  if (inserted.error && missingColumn(inserted.error)) {
    const fallback = await sb
      .from('job_alerts')
      .insert({ user_id: user.id, keywords, location, full_time, frequency: frequency === 'saved' ? 'weekly' : frequency })
      .select(SELECT_LEGACY)
      .maybeSingle();
    if (fallback.error || !fallback.data) return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 });
    return NextResponse.json({ alert: fallback.data, schema: 'legacy' }, { status: 201 });
  }

  if (inserted.error || !inserted.data) return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 });
  return NextResponse.json({ alert: inserted.data }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = req.nextUrl.searchParams.get('id');
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const { error, count } = await sb
    .from('job_alerts')
    .delete({ count: 'exact' })
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: 'Failed to delete alert' }, { status: 500 });
  if (!count) return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}

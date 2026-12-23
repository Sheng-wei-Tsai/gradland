import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import {
  APPLICATION_SELECT_FULL,
  APPLICATION_SELECT_LEGACY,
  NETWORK_RESULTS,
  confirmWrite,
  isApplicationStatus,
  isRoleFit,
  normaliseApplication,
  stagePatch,
  type ApplicationRow,
  type ApplicationStatus,
} from '@/lib/jobs/applications';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireUser() {
  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  return { sb, user };
}

async function loadExisting(
  sb: Awaited<ReturnType<typeof createSupabaseServer>>,
  userId: string,
  jobId: string,
): Promise<{ row: ApplicationRow | null; full: boolean }> {
  const full = await sb
    .from('job_applications')
    .select(APPLICATION_SELECT_FULL)
    .eq('user_id', userId)
    .eq('job_id', jobId)
    .order('confirmed', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!full.error) return { row: (full.data as ApplicationRow | null) ?? null, full: true };

  return { row: null, full: false };
}

export async function GET() {
  const { sb, user } = await requireUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const full = await sb
    .from('job_applications')
    .select(APPLICATION_SELECT_FULL)
    .eq('user_id', user.id)
    .order('applied_at', { ascending: false })
    .limit(200);

  if (!full.error) {
    const applications = ((full.data ?? []) as ApplicationRow[]).map(normaliseApplication);
    return NextResponse.json({ applications, schema: 'full' });
  }

  const legacy = await sb
    .from('job_applications')
    .select(APPLICATION_SELECT_LEGACY)
    .eq('user_id', user.id)
    .order('applied_at', { ascending: false })
    .limit(200);

  if (legacy.error) return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  const applications = ((legacy.data ?? []) as ApplicationRow[]).map(normaliseApplication);
  return NextResponse.json({ applications, schema: 'legacy' });
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const { sb, user } = await requireUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || body.confirm !== true) {
    return NextResponse.json({ error: 'Confirm the application was submitted' }, { status: 400 });
  }

  const jobId = typeof body.job_id === 'string' ? body.job_id.trim().slice(0, 200) : '';
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
  const company = typeof body.company === 'string' ? body.company.trim().slice(0, 200) : '';
  const url = typeof body.url === 'string' ? body.url.trim().slice(0, 2000) : '';
  const source = typeof body.source === 'string' ? body.source.trim().slice(0, 80) : '';
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url) || !jobId || !title || !company || !url) {
    return NextResponse.json({ error: 'job_id, title, company and url are required' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const existing = await loadExisting(sb, user.id, jobId);
  if (!existing.full) return NextResponse.json({ error: 'Tracking is temporarily unavailable. Please retry.' }, { status: 503 });
  const tracked = existing.row ? normaliseApplication(existing.row) : null;
  const decision = confirmWrite(tracked, nowIso);

  if (decision.action === 'noop' && existing.row) {
    return NextResponse.json({ application: normaliseApplication(existing.row), unchanged: true });
  }

  if (decision.action === 'insert') {
    const payload: Record<string, unknown> = {
      user_id: user.id,
      job_id: jobId,
      title,
      company,
      url,
      status: 'applied',
      applied_at: nowIso,
      updated_at: nowIso,
    };
    if (existing.full) {
      payload.confirmed = true;
      if (source) payload.source = source;
    }
    const inserted = await sb
      .from('job_applications')
      .insert(payload)
      .select(APPLICATION_SELECT_FULL)
      .maybeSingle();

    if (inserted.error || !inserted.data) {
      return NextResponse.json({ error: 'Could not save the application. Try again.' }, { status: 500 });
    }
    const row = inserted.data as ApplicationRow;
    return NextResponse.json({ application: normaliseApplication(row) }, { status: 201 });
  }

  const updatePayload = existing.full
    ? decision.patch
    : { updated_at: nowIso };
  const updated = await sb
    .from('job_applications')
    .update(updatePayload)
    .eq('id', existing.row!.id)
    .eq('user_id', user.id)
    .select(APPLICATION_SELECT_FULL)
    .maybeSingle();

  if (updated.error || !updated.data) {
    return NextResponse.json({ error: 'Could not confirm the application. Try again.' }, { status: 500 });
  }
  const row = updated.data as ApplicationRow;
  return NextResponse.json({ application: normaliseApplication(row) });
}

export async function PATCH(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const { sb, user } = await requireUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

  const id = typeof body.id === 'string' ? body.id : '';
  if (!UUID_RE.test(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

  const currentRes = await sb
    .from('job_applications')
    .select(APPLICATION_SELECT_FULL)
    .eq('id', id)
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle();

  const currentRow = currentRes.data as ApplicationRow | null;
  const full = !currentRes.error;
  if (currentRes.error) return NextResponse.json({ error: 'Tracking is temporarily unavailable. Please retry.' }, { status: 503 });
  if (!currentRow) return NextResponse.json({ error: 'Application not found' }, { status: 404 });

  const current = normaliseApplication(currentRow);
  const nowIso = new Date().toISOString();
  const patch: Record<string, unknown> = { updated_at: nowIso };

  if (body.status !== undefined) {
    if (!isApplicationStatus(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    Object.assign(patch, full ? stagePatch(current, body.status as ApplicationStatus, nowIso) : { status: body.status });
  }

  if (body.role_fit !== undefined) {
    if (!isRoleFit(body.role_fit)) return NextResponse.json({ error: 'Invalid role fit' }, { status: 400 });
    if (full) patch.role_fit = body.role_fit;
  }

  if (body.networking_result !== undefined) {
    if (typeof body.networking_result !== 'string' || !Object.hasOwn(NETWORK_RESULTS, body.networking_result)) {
      return NextResponse.json({ error: 'Invalid networking outcome' }, { status: 400 });
    }
    patch.networking_result = body.networking_result;
  }
  if (body.source !== undefined) {
    if (typeof body.source !== 'string' || body.source.length > 80) return NextResponse.json({ error: 'Invalid source' }, { status: 400 });
    patch.source = body.source.trim() || null;
  }
  if (body.confirm === true && full) patch.confirmed = true;

  for (const field of ['interview_at', 'offer_at', 'accepted_at', 'started_at'] as const) {
    const date = body[field];
    if (date === undefined) continue;
    if (typeof date !== 'string' || date.length > 40 || !Number.isFinite(Date.parse(date))) {
      return NextResponse.json({ error: 'Invalid stage date' }, { status: 400 });
    }
    patch[field] = new Date(date).toISOString();
    patch[{ interview_at: 'ever_interviewed', offer_at: 'ever_offered', accepted_at: 'ever_accepted', started_at: 'ever_started' }[field]] = true;
  }

  const updated = await sb
    .from('job_applications')
    .update(patch)
    .eq('id', id)
    .eq('user_id', user.id)
    .select(APPLICATION_SELECT_FULL)
    .maybeSingle();

  if (updated.error || !updated.data) {
    return NextResponse.json({ error: 'Could not update application. Try again.' }, { status: 500 });
  }

  const row = updated.data as ApplicationRow;
  return NextResponse.json({ application: normaliseApplication(row) });
}

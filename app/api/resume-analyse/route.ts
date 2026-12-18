/**
 * POST /api/resume-analyse — multipart: resume (PDF ≤ 5 MB), role?, level?
 *
 * Returns { report, coaching, previous }:
 *  - report:   deterministic rubric score (lib/resume) — every point explained
 *  - coaching: Claude's bullet rewrites, validated (null if unavailable)
 *  - previous: the user's last score with the same rubric version, for progress
 */
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { requireSubscription, checkEndpointRateLimit, rateLimitResponse, recordUsage } from '@/lib/subscription';
import { createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import { analyseResumePdf, LEVELS } from '@/lib/resume/analyse';
import { getRoleDemand } from '@/lib/resume/demand';
import { ROLE_IDS } from '@/lib/resume/skills';
import type { Level } from '@/lib/resume/rubric';
import { parseCoaching, requestCoaching, type Coaching } from '@/lib/resume-analyser';

export const runtime = 'nodejs';
export const maxDuration = 60;

const sbService = createSupabaseService();

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const auth = await requireSubscription();
  if (auth instanceof NextResponse) return auth;

  const withinLimit = await checkEndpointRateLimit(auth.user.id, 'resume-analyse');
  if (!withinLimit) return rateLimitResponse();

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  const file = formData.get('resume') as File | null;

  if (!file || file.type !== 'application/pdf') {
    return NextResponse.json({ error: 'Please upload a PDF file.' }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'PDF must be under 5 MB.' }, { status: 400 });
  }

  const roleRaw = String(formData.get('role') ?? '');
  const roleId = ROLE_IDS.includes(roleRaw) ? roleRaw : null;
  const levelRaw = String(formData.get('level') ?? 'graduate');
  const level: Level = (LEVELS as string[]).includes(levelRaw) ? levelRaw as Level : 'graduate';

  let analysed;
  try {
    analysed = await analyseResumePdf({
      pdf: new Uint8Array(await file.arrayBuffer()),
      roleId,
      level,
      loadDemand: role => getRoleDemand(sbService, role),
    });
  } catch {
    return NextResponse.json({
      error: "We couldn't read this PDF. Export it again from Word or Google Docs as a text PDF (not a scan) and retry.",
    }, { status: 422 });
  }
  const { report, doc, inferredRoleId } = analysed;

  // Coaching is optional: the score never depends on it.
  let coaching: Coaching | null = null;
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 20_000, maxRetries: 0 });
      const summaryText = [...(doc.sections.summary ?? []), ...(doc.sections.objective ?? [])].join(' ');
      const { raw, bullets } = await requestCoaching(client, report, summaryText);
      const parsed = parseCoaching(raw, bullets, doc.text);
      if (parsed.ok) {
        coaching = parsed.coaching;
        if (parsed.dropped.length) console.warn(`[resume-analyse] dropped ${parsed.dropped.length} rewrite(s):`, parsed.dropped.map(d => d.reason).join('; '));
      } else {
        console.error('[resume-analyse] coaching output rejected:', parsed.errors.join('; '));
      }
    } catch (e) {
      console.error('[resume-analyse] coaching failed:', e instanceof Error ? e.message : e);
    }
  }

  const { data: prev } = await sbService
    .from('resume_analyses')
    .select('overall_score, analysed_at, rubric_version, criteria')
    .eq('user_id', auth.user.id)
    .eq('rubric_version', report.version)
    .order('analysed_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  void recordUsage(auth.user.id, 'resume-analyse');

  const cat = (id: string) => {
    const c = report.categories.filter(k => (id === 'format' ? ['ats', 'conventions'] : [id]).includes(k.id));
    const w = c.reduce((n, k) => n + k.weight, 0);
    return w ? Math.round((c.reduce((n, k) => n + k.earned, 0) / w) * 100) : null;
  };
  sbService.from('resume_analyses').insert({
    user_id:          auth.user.id,
    overall_score:    report.score,
    format_score:     cat('format'),
    content_score:    cat('impact'),
    market_fit_score: cat('market'),
    rubric_version:   report.version,
    target_role:      report.role.id,
    criteria:         report.criteria.map(c => ({ id: c.id, earned: c.earned, weight: c.weight })),
  }).then(({ error }) => { if (error) console.error('[resume-analyse] insert failed:', error.message); });

  return NextResponse.json({
    report,
    coaching,
    inferredRoleId,
    previous: prev ? {
      score:      prev.overall_score as number,
      analysedAt: prev.analysed_at as string,
      criteria:   (prev.criteria as Array<{ id: string; earned: number }> | null) ?? [],
    } : null,
  });
}

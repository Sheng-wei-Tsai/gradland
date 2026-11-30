import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { requireSubscription, checkEndpointRateLimit, rateLimitResponse, recordUsage } from '@/lib/subscription';
import { createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import { parseAnalysis, requestAnalysis } from '@/lib/resume-analyser';

const sbService = createSupabaseService();

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const auth = await requireSubscription();
  if (auth instanceof NextResponse) return auth;

  const withinLimit = await checkEndpointRateLimit(auth.user.id, 'resume-analyse');
  if (!withinLimit) return rateLimitResponse();

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'Anthropic API not configured' }, { status: 503 });
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  const file = formData.get('resume') as File | null;

  if (!file || file.type !== 'application/pdf') {
    return NextResponse.json({ error: 'Please upload a PDF file.' }, { status: 400 });
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'PDF must be under 5 MB.' }, { status: 400 });
  }

  const buffer = await file.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');

  let raw: string;
  let stopReason: string | null;
  try {
    ({ raw, stopReason } = await requestAnalysis(client, base64));
  } catch {
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 502 });
  }

  // Model output is untrusted: it must be valid JSON that matches the schema
  // before it reaches the browser or the database.
  const parsed = parseAnalysis(raw);
  if (!parsed.ok) {
    if (stopReason === 'max_tokens') console.error('[resume-analyse] model output cut off at max_tokens');
    console.error(`[resume-analyse] rejected model output (${parsed.stage}):`, parsed.errors.slice(0, 3).join('; '));
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 500 });
  }
  const analysis = parsed.analysis;

  void recordUsage(auth.user.id, 'resume-analyse');

  // Persist score for readiness tracking (fire-and-forget)
  const a = analysis;
  if (a.overallScore) {
    sbService.from('resume_analyses').insert({
      user_id:          auth.user.id,
      overall_score:    a.overallScore,
      format_score:     a.auFormatting?.score ?? null,
      content_score:    a.contentQuality?.score ?? null,
      market_fit_score: a.auMarketFit?.score ?? null,
    }).then(({ error }) => { if (error) console.error('[resume-analyse] insert failed:', error.message); });
  }

  return NextResponse.json(analysis);
}

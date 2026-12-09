import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { requireSubscription, checkEndpointRateLimit, rateLimitResponse, recordUsage } from '@/lib/subscription';
import { createSupabaseService } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import { analyseResumePdf } from '@/lib/resume-analysis-run';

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

  const bytes = new Uint8Array(await file.arrayBuffer());

  let run;
  try {
    run = await analyseResumePdf(client, bytes);
  } catch {
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 502 });
  }

  if (run.kind === 'unreadable') {
    return NextResponse.json(
      { error: "We couldn't open this PDF. If it is password-protected, save an unprotected copy and upload that." },
      { status: 400 },
    );
  }
  if (run.kind === 'no-text') {
    // No model call was made, so nothing is charged against the user's limit.
    return NextResponse.json(
      {
        error:
          'This PDF has no readable text, so applicant tracking systems would see it as empty. It was probably scanned or saved as an image. Export it again from Word or Google Docs as a PDF and upload that.',
        code: 'no-text',
      },
      { status: 422 },
    );
  }
  // Model output is untrusted: it must match the schema before it reaches the browser or the database.
  if (run.kind === 'invalid-output') {
    if (run.stopReason === 'max_tokens') console.error('[resume-analyse] model output cut off at max_tokens');
    console.error(`[resume-analyse] rejected model output (${run.stage}):`, run.errors.slice(0, 3).join('; '));
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 500 });
  }
  const analysis = run.analysis;

  void recordUsage(auth.user.id, 'resume-analyse');

  // Persist scores for readiness tracking (fire-and-forget). market_fit_score is
  // no longer produced: the old figure had no defined method behind it.
  sbService.from('resume_analyses').insert({
    user_id:          auth.user.id,
    overall_score:    analysis.overallScore,
    format_score:     analysis.checksScore,
    content_score:    analysis.contentScore,
    market_fit_score: null,
  }).then(({ error }) => { if (error) console.error('[resume-analyse] insert failed:', error.message); });

  return NextResponse.json(analysis);
}

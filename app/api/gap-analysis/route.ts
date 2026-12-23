import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { checkEndpointRateLimit, rateLimitResponse, recordUsage } from '@/lib/subscription';
import { sanitizeUserText, wrapUserContent, assertSameOrigin } from '@/lib/safety';
import { analyseSkillGap, type MissingSkill, type SkillGapBreakdown } from '@/lib/gap-analysis';

export type { MissingSkill };

export interface GapAnalysisResult extends SkillGapBreakdown {
  jobId:  string;
  cached: boolean;
}

function expiresAt(days = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const sb = await createSupabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });

  const withinLimit = await checkEndpointRateLimit(user.id, 'gap-analysis');
  if (!withinLimit) return rateLimitResponse();

  const body = await req.json().catch(() => null);
  if (!body?.jobId || !body?.description) {
    return NextResponse.json({ error: 'jobId and description are required' }, { status: 400 });
  }

  const jobId       = sanitizeUserText(body.jobId,        { maxLength: 100,  allowNewlines: false }).clean;
  const jobTitle    = sanitizeUserText(body.title   ?? '', { maxLength: 200,  allowNewlines: false }).clean;
  const company     = sanitizeUserText(body.company ?? '', { maxLength: 200,  allowNewlines: false }).clean;
  const description = sanitizeUserText(body.description,   { maxLength: 4000 }).clean;

  // Cached rows written before this change used a catalogue-only denominator
  // and counted in-progress skills as matches. Recompute every request.
  const sbSvc = createSupabaseService();

  const { data: progressRows } = await sb
    .from('skill_progress')
    .select('skill_id, status')
    .eq('user_id', user.id)
    .in('status', ['learning', 'needs_review', 'mastered'])
    .limit(200);

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'OpenAI not configured' }, { status: 503 });

  const client = new OpenAI({ apiKey, timeout: 25_000, maxRetries: 1 });

  const extractionPrompt = `Extract the technical skills and technologies required from this job description.
Return a JSON array of skill strings only — no explanation, no markdown.
Include: programming languages, frameworks, tools, platforms, methodologies.
Limit to 20 most important skills.
Job title: ${jobTitle}
Description:
${wrapUserContent('description', description)}`;

  let jdSkills: string[] = [];
  try {
    const completion = await client.chat.completions.create({
      model:       'gpt-4.1-mini',
      messages:    [{ role: 'user', content: extractionPrompt }],
      temperature: 0.1,
      max_tokens:  400,
    });
    const raw = completion.choices[0]?.message?.content?.trim() ?? '[]';
    const cleaned = raw.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '').trim();
    jdSkills = JSON.parse(cleaned);
    if (!Array.isArray(jdSkills)) jdSkills = [];
    jdSkills = jdSkills.slice(0, 20).map(s => String(s).slice(0, 80));
  } catch {
    return NextResponse.json({ error: 'Skill extraction failed' }, { status: 502 });
  }

  void recordUsage(user.id, 'gap-analysis');

  const breakdown = analyseSkillGap(jdSkills, progressRows ?? []);

  const { error: cacheError } = await sbSvc.from('job_gap_analyses').upsert({
    user_id:           user.id,
    job_id:            jobId,
    job_title:         jobTitle,
    company,
    match_percent:     breakdown.matchPercent ?? 0,
    matched_skills:    breakdown.matchedSkills,
    missing_skills:    breakdown.missingSkills,
    all_jd_skills:     jdSkills,
    recommended_paths: breakdown.recommendedPaths,
    expires_at:        expiresAt(7),
  }, { onConflict: 'user_id,job_id' });
  if (cacheError) console.error('[gap-analysis] cache upsert failed:', cacheError.message);

  return NextResponse.json({
    jobId,
    ...breakdown,
    cached: false,
  } satisfies GapAnalysisResult);
}

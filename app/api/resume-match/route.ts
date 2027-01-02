import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { resume } from '@/lib/resume-data';
import { requireSubscription, recordUsage, checkEndpointRateLimit } from '@/lib/subscription';
import { rateLimitResponse } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';

const resumeText = `
Name: ${resume.name}
Title: ${resume.title}
Summary: ${resume.summary}
Skills: ${Object.values(resume.skills).flat().join(', ')}
Experience: ${[...resume.experience, ...resume.otherExperience].map(j => `${j.role}, ${j.org} (${j.period}): ${j.highlights.join(' ')}`).join(' | ')}
Projects: ${resume.projects.map(p => `${p.name}: ${p.description} (${p.tech.join(', ')})`).join(' | ')}
Education: ${resume.education.map(e => `${e.degree} from ${e.institution}`).join(', ')}
`.trim();

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const auth = await requireSubscription();
  if (auth instanceof NextResponse) return auth;

  // Per-endpoint daily limit (30 calls — expensive route at ~$0.020/call)
  if (!(await checkEndpointRateLimit(auth.user.id, 'resume-match'))) return rateLimitResponse();

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'OpenAI API not configured' }, { status: 503 });
  }
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 25_000, maxRetries: 1 });

  let body: { jobDescription?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { jobDescription } = body;
  if (typeof jobDescription !== 'string' || !jobDescription) {
    return NextResponse.json({ error: 'Missing job description' }, { status: 400 });
  }

  const prompt = `You are an ATS expert and Australian IT recruitment specialist with 15+ years placing engineers at Atlassian, CBA, Accenture, and AWS.

Analyse how well this resume matches the job description for the Australian IT market. Be specific — name actual terms from both documents.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription.slice(0, 3000)}

Return a JSON object with exactly this structure:
{
  "score": <number 0-100>,
  "summary": "<2 sentence honest assessment — mention the strongest match AND the biggest gap>",
  "matched": ["<exact keyword, skill, or tool found in both documents>", ...],
  "missing": ["<important keyword/skill/tool from JD that is absent or weak in resume>", ...],
  "suggestions": ["<specific, actionable tip — quote the JD term and where to add it in the resume>", ...]
}

Scoring guide (practice feedback only — not a prediction of ATS or recruiter outcomes):
- 80–100: Many of the listed terms appear in the resume
- 60–79: Several listed terms appear; some required terms are missing or weak
- 40–59: Partial overlap with the listed terms
- below 40: Few of the listed terms appear in the resume

Rules:
- matched: only list terms that genuinely appear in both — no hallucination
- missing: prioritise technical tools/skills the JD lists as required, not just preferred
- suggestions: 3–5 tips, each referencing a specific JD requirement and a specific resume section to update (e.g. "Add 'CI/CD pipelines' to the XYZ project bullet — JD requires it in 3 places")
- Use AU English: organised, recognised, behaviour
- Return valid JSON only — no markdown, no prose outside the JSON`;

  let response;
  try {
    response = await client.chat.completions.create({
      model: 'gpt-4.1',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens: 1000,
    });
  } catch {
    return NextResponse.json({ error: 'AI service temporarily unavailable' }, { status: 502 });
  }

  const raw = response.choices[0]?.message?.content ?? '';
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'AI returned an invalid response. Please try again.' }, { status: 502 });
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return NextResponse.json({ error: 'AI returned an unexpected format. Please try again.' }, { status: 502 });
  }

  const obj = parsed as Record<string, unknown>;
  const rawScore = typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : null;
  const summary  = typeof obj.summary === 'string' ? obj.summary.trim() : '';
  const toStringList = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map(x => x.trim()).slice(0, 20) : null;

  const matched     = toStringList(obj.matched);
  const missing     = toStringList(obj.missing);
  const suggestions = toStringList(obj.suggestions);

  if (rawScore === null || !summary || !matched || !missing || !suggestions) {
    return NextResponse.json({ error: 'AI returned an incomplete match report. Please try again.' }, { status: 502 });
  }

  void recordUsage(auth.user.id, 'resume-match');
  return NextResponse.json({
    score: Math.max(0, Math.min(100, Math.round(rawScore))),
    summary,
    matched,
    missing,
    suggestions,
  });
}

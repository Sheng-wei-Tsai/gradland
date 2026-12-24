import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import {
  requireSubscription,
  checkEndpointRateLimit,
  rateLimitResponse,
  recordUsage,
} from '@/lib/subscription';
import { COMPANIES } from '@/app/au-insights/companies/data';
import { assertSameOrigin } from '@/lib/safety';

const SYSTEM_PROMPT = `Help an international IT graduate in Australia practise for an interview.
Only the supplied employer notes are evidence. Do not infer hiring stages, salary, ratings,
visa eligibility, sponsorship or success rates. For missing information give questions to
ask the recruiter. Mark all exercises and examples as practice suggestions.

Return ONLY a JSON object with this exact structure:
{
  "culture": {
    "snapshot": "<What to ask about the team>",
    "workStyle": "<Question about work arrangements>",
    "standout": "<Detail to verify before applying>"
  },
  "techStack": {
    "primary": ["<Skill to practise>"],
    "infrastructure": ["<Tool to practise>"],
    "interesting": "<Practice exercise>"
  },
  "interviewProcess": {
    "rounds": "<Question about interview stages>",
    "style": "<Question about assessment format>",
    "tips": ["<specific preparation tip>", "<tip 2>", "<tip 3>"]
  },
  "candidateProfile": {
    "ideal": "<Example project to discuss>",
    "mustHaves": ["<Skill to demonstrate>"],
    "niceToHaves": ["<Extra example to prepare>"]
  },
  "forInternational": {
    "sponsorship": "<Question about sponsorship>",
    "pathway": "<How to check requirements for this particular role>"
  },
  "insiderTips": ["<Actionable preparation tip>", "<insight 2>", "<insight 3>"]
}

Be honest — include realistic challenges alongside positives. Return ONLY the JSON. No markdown fences, no preamble.`;

export interface CompanyResearch {
  culture: {
    snapshot: string;
    workStyle: string;
    standout: string;
  };
  techStack: {
    primary: string[];
    infrastructure: string[];
    interesting: string;
  };
  interviewProcess: {
    rounds: string;
    style: string;
    tips: string[];
  };
  candidateProfile: {
    ideal: string;
    mustHaves: string[];
    niceToHaves: string[];
  };
  forInternational: {
    sponsorship: string;
    pathway: string;
  };
  insiderTips: string[];
}

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  // 1. Auth + global rate limit
  const auth = await requireSubscription();
  if (auth instanceof NextResponse) return auth;

  // 2. Per-endpoint rate limit
  const withinLimit = await checkEndpointRateLimit(auth.user.id, 'companies/research');
  if (!withinLimit) return rateLimitResponse();

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'Anthropic API not configured' }, { status: 503 });
  }
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 25_000, maxRetries: 1 });

  // 3. Parse + validate input
  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === 'string' ? body.slug.trim().slice(0, 100) : '';
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid company slug' }, { status: 400 });
  }

  const company = COMPANIES.find(c => c.slug.toLowerCase() === slug);
  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  // 4. Build grounded context for Claude
  const context = [
    `Employer: ${company.name}, ${company.sourceLabel} (${company.sourceUrl})`,
    `Checked: ${company.verifiedAt}, direct HTTP ${company.httpStatus}`,
    `Applications: ${company.timing}`,
    `Work rights: ${company.workRights}`,
    `Practice exercise: ${company.practice}`,
  ].join('\n');

  // 5. Call Claude claude-sonnet-4-6 for high-quality interactive output
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1800,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: context }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    const research = JSON.parse(text) as CompanyResearch;

    await recordUsage(auth.user.id, 'companies/research');

    return NextResponse.json(research);
  } catch {
    return NextResponse.json({ error: 'Failed to generate research brief' }, { status: 500 });
  }
}

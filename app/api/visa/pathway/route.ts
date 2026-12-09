import { NextRequest, NextResponse } from 'next/server';
import { requireSubscription, recordUsage, checkEndpointRateLimit } from '@/lib/subscription';
import { rateLimitResponse } from '@/lib/auth-server';
import { assertSameOrigin } from '@/lib/safety';
import { analysePathways } from '@/lib/visa-pathway';
import type {
  PathwayInput,
  AgeBracket,
  EnglishLevel,
  EducationLevel,
  StateCode,
  PartnerStatus,
} from '@/lib/visa-pathway';
import type { VisaStatus } from '@/lib/visa-rules';

const VALID_VISA:    VisaStatus[]     = ['outside','student','graduate','working','resident','unsure'];
const VALID_AGE:     AgeBracket[]     = ['u25','25-32','33-39','40-44','45+'];
const VALID_ENGLISH: EnglishLevel[]   = ['below-competent','competent','proficient','superior'];
const VALID_EDU:     EducationLevel[] = ['doctorate','bachelor-or-master','diploma','aqf-recognised','other'];
const VALID_STATE:   StateCode[]      = ['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'];
const VALID_PARTNER: PartnerStatus[]  = ['single-or-au-partner','partner-skilled','partner-competent-english','partner-no-points'];
const POINTS_FLAGS = [
  'australianStudy', 'professionalYear', 'communityLanguage', 'regionalStudy', 'specialistEducation',
] as const;

export async function POST(req: NextRequest) {
  const csrf = assertSameOrigin(req);
  if (csrf) return csrf;

  const auth = await requireSubscription();
  if (auth instanceof NextResponse) return auth;

  if (!(await checkEndpointRateLimit(auth.user.id, 'visa-pathway'))) return rateLimitResponse();

  let body: Partial<PathwayInput>;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'Invalid request body' }, { status: 400 }); }

  // Validate every field — pathway logic assumes well-formed inputs
  const {
    currentVisa, anzsco, ageBracket, experienceYears,
    englishLevel, educationLevel, salary, state,
  } = body;

  if (!currentVisa     || !VALID_VISA.includes(currentVisa))         return badField('currentVisa');
  if (!anzsco          || !/^\d{6}$/.test(anzsco))                   return badField('anzsco');
  if (!ageBracket      || !VALID_AGE.includes(ageBracket))           return badField('ageBracket');
  if (typeof experienceYears !== 'number' || experienceYears < 0 || experienceYears > 50) return badField('experienceYears');
  if (!englishLevel    || !VALID_ENGLISH.includes(englishLevel))     return badField('englishLevel');
  if (!educationLevel  || !VALID_EDU.includes(educationLevel))       return badField('educationLevel');
  if (typeof salary !== 'number' || salary < 0 || salary > 1_000_000) return badField('salary');
  if (!state           || !VALID_STATE.includes(state))              return badField('state');

  // Optional points-test fields: absent means "not claimed"
  const { auExperienceYears, partner, sponsoredYears } = body;
  if (auExperienceYears !== undefined &&
      (typeof auExperienceYears !== 'number' || auExperienceYears < 0 || auExperienceYears > experienceYears)) {
    return badField('auExperienceYears');
  }
  if (partner !== undefined && !VALID_PARTNER.includes(partner)) return badField('partner');
  if (sponsoredYears !== undefined &&
      (typeof sponsoredYears !== 'number' || sponsoredYears < 0 || sponsoredYears > 50)) {
    return badField('sponsoredYears');
  }
  for (const flag of POINTS_FLAGS) {
    if (body[flag] !== undefined && typeof body[flag] !== 'boolean') return badField(flag);
  }

  const input: PathwayInput = {
    currentVisa, anzsco, ageBracket,
    experienceYears: Math.trunc(experienceYears),
    englishLevel, educationLevel,
    salary: Math.trunc(salary),
    state,
    ...(auExperienceYears !== undefined ? { auExperienceYears: Math.trunc(auExperienceYears) } : {}),
    ...(partner !== undefined ? { partner } : {}),
    ...(sponsoredYears !== undefined ? { sponsoredYears: Math.trunc(sponsoredYears) } : {}),
    ...Object.fromEntries(POINTS_FLAGS.filter(f => body[f] !== undefined).map(f => [f, body[f]])),
  };

  const analysis = analysePathways(input);

  void recordUsage(auth.user.id, 'visa-pathway');

  return NextResponse.json({ input, analysis });
}

function badField(field: string) {
  return NextResponse.json({ error: `Invalid or missing field: ${field}` }, { status: 400 });
}

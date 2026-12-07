/**
 * Australian skilled-migration pathway analyser.
 *
 * Pure deterministic rules engine — no AI calls. Scores an ICT graduate
 * against the five mainstream skilled visas:
 *
 *   • 189 — Skilled Independent (points-tested, MLTSSL occupations only)
 *   • 190 — Skilled Nominated (state nomination, +5 points; MLTSSL/STSOL/ROL + state list)
 *   • 491 — Skilled Work Regional (regional nomination, +15 points; leads to 191 PR)
 *   • 482 — Skills in Demand (employer-sponsored; Core Skills stream uses the CSOL)
 *   • 186 — Employer Nomination Scheme (Direct Entry, or TRT after 2 yr on a 482)
 *
 * RULES AS AT December 2026. Sources (Home Affairs is the authority; the
 * secondary sources are where the figures were cross-checked):
 *   - Points table for 189/190/491 — unchanged in 2026. A redesigned test was
 *     announced on 17 Sep 2026 but no new table is in force yet.
 *     https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table
 *   - Occupation lists: 189 uses the MLTSSL; 190/491 use MLTSSL + STSOL + ROL
 *     (each state then applies its own list); 482 Core Skills and 186 Direct
 *     Entry use the Core Skills Occupation List (CSOL, from 7 Dec 2024).
 *   - 189 invitation reality: SkillSelect rounds. Software Engineer and ICT
 *     Business Analyst received no 189 invitations in any 2025–26 round; the
 *     15 Oct 2026 round invited ICT Security Specialist at 100 points.
 *   - Income thresholds: see lib/visa-rules.ts (CSIT / SSIT, 2026–27).
 *
 * Review this file every 1 July and after each SkillSelect round report.
 * The tables are deliberately small and explicit so a yearly review is cheap.
 */

import { CSIT, SSIT } from './visa-rules';
import type { VisaStatus } from './visa-rules';

export const RULES_AS_AT = 'December 2026';

// ── INPUT ────────────────────────────────────────────────────────────────

export interface PathwayInput {
  currentVisa:     VisaStatus;
  anzsco:          string;     // 6-digit code, e.g. '261313'
  ageBracket:      AgeBracket;
  /** Total years of skilled employment in the nominated occupation (last 10 yr). */
  experienceYears: number;
  /** Of `experienceYears`, how many were in Australia. Defaults to 0. */
  australianExperienceYears?: number;
  englishLevel:    EnglishLevel;
  educationLevel:  EducationLevel;
  salary:          number;     // current/offered AUD base
  state:           StateCode;  // user's target / current state
  partner?:        PartnerStatus;
  /** Met the Australian study requirement (≥ 2 academic years of study in Australia). */
  australianStudy?:     boolean;
  /** Masters by research or doctorate from an Australian institution in a STEM field. */
  specialistEducation?: boolean;
  /** Completed an ACS / EA / CPA Professional Year in Australia. */
  professionalYear?:    boolean;
  /** Holds a NAATI credentialled community language qualification. */
  communityLanguage?:   boolean;
  /** Studied in regional Australia (meets the regional study requirement). */
  regionalStudy?:       boolean;
}

export type AgeBracket     = 'u25' | '25-32' | '33-39' | '40-44' | '45+';
export type EnglishLevel   = 'competent' | 'proficient' | 'superior';
export type EducationLevel = 'doctorate' | 'bachelor-or-master' | 'diploma' | 'aqf-recognised' | 'other';
export type StateCode      = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';
/**
 * single           — no partner, or partner is an Australian citizen / PR (10)
 * partner-skilled  — partner under 45, competent English, positive skills assessment (10)
 * partner-english  — partner has competent English only (5)
 * partner-other    — partner meets neither (0)
 */
export type PartnerStatus  = 'single' | 'partner-skilled' | 'partner-english' | 'partner-other';

// ── OUTPUT ───────────────────────────────────────────────────────────────

/**
 * eligible                 — you can apply / expect an invitation now
 * eligible-with-nomination — eligible once a state or region nominates you
 * long-shot                — you meet the legal minimum, but recent invitation
 *                            rounds make an invitation unlikely
 * close                    — a small, closable gap to the legal minimum
 * blocked                  — a hard requirement is not met
 */
export type PathwayVerdict = 'eligible' | 'eligible-with-nomination' | 'long-shot' | 'close' | 'blocked';

export interface PathwayResult {
  visa:               '189' | '190' | '491' | '482' | '186';
  visaName:           string;
  verdict:            PathwayVerdict;
  pointsScore:        number | null;     // null when subclass isn't points-tested
  pointsRequired:     number | null;     // legal minimum to lodge an EOI
  missing:            string[];          // what the user still needs
  next:               string;            // single next-action line
  timeToEligibility?: string;            // e.g. "3 years on 482 first"
}

export interface PointsBreakdownItem { category: string; points: number }

export interface PathwayAnalysis {
  pathways:    PathwayResult[];
  topPick:     PathwayResult;
  summary:     string;
  points:      { base: number; breakdown: PointsBreakdownItem[] };
  rulesAsAt:   string;
  computedAt:  string;
}

// ── DATA TABLES ──────────────────────────────────────────────────────────

/** Legal minimum to lodge an EOI for 189 / 190 / 491 (includes nomination points). */
export const POINTS_MINIMUM = 65;

/**
 * Recent 189 invitations for ICT occupations have needed 95–100 points
 * (Nov 2024: Software Engineer 95; Oct 2026: ICT Security Specialist 100).
 * Used when we have no occupation-specific round data.
 */
export const ICT_189_COMPETITIVE = 95;

/**
 * Federal skilled-list status for the ICT codes the planner offers.
 *   MLTSSL     — eligible for 189, 190, 491
 *   STSOL      — 190 and 491 only (no 189)
 *   unverified — secondary sources disagree; we don't claim 189 eligibility
 * Codes not in this table are treated as not on a skilled list.
 */
type SkilledList = 'MLTSSL' | 'STSOL' | 'unverified';
const SKILLED_LIST_ICT: Record<string, SkilledList> = {
  '261111': 'MLTSSL',     // ICT Business Analyst
  '261112': 'MLTSSL',     // Systems Analyst
  '261311': 'MLTSSL',     // Analyst Programmer
  '261312': 'MLTSSL',     // Developer Programmer
  '261313': 'MLTSSL',     // Software Engineer
  '262112': 'MLTSSL',     // ICT Security Specialist (invited at 100 pts, 15 Oct 2026)
  '263111': 'MLTSSL',     // Computer Network and Systems Engineer
  '261212': 'STSOL',      // Web Developer
  '263213': 'STSOL',      // ICT Systems Test Engineer
  '261314': 'unverified', // Software Tester
  '262111': 'unverified', // Database Administrator
  '135112': 'unverified', // ICT Project Manager
};

/**
 * Occupation-specific 189 round data, where we have it. Anything not listed
 * falls back to ICT_189_COMPETITIVE.
 */
interface InvitationData { lastCutoff: number | null; note: string }
const INVITATIONS_189: Record<string, InvitationData> = {
  '261313': { lastCutoff: null, note: 'No 189 invitations were issued for Software Engineer in any 2025–26 round (last invited at 95 points, Nov 2024).' },
  '261111': { lastCutoff: null, note: 'No 189 invitations were issued for ICT Business Analyst in any 2025–26 round.' },
  '262112': { lastCutoff: 100,  note: 'The 15 Oct 2026 round invited ICT Security Specialist at 100 points.' },
};

// Core Skills Occupation List (CSOL) — ICT codes. Gates 482 Core Skills and 186 Direct Entry.
const CSOL_ICT = new Set([
  '261111', // ICT Business Analyst
  '261112', // Systems Analyst
  '261212', // Web Developer
  '261311', // Analyst Programmer
  '261312', // Developer Programmer
  '261313', // Software Engineer / Developer
  '261314', // Software Tester
  '262111', // Database Administrator
  '262112', // ICT Security Specialist
  '263111', // Computer Network and Systems Engineer
  '263112', // Network Administrator
  '263211', // ICT Quality Assurance Engineer
  '263212', // ICT Support Engineer
  '263213', // ICT Systems Test Engineer
  '263299', // ICT Support and Test Engineers nec
  '135112', // ICT Project Manager
  '135199', // ICT Managers nec
]);

// State nomination availability per occupation family (190 + 491).
// Heuristic from 2025–26 state lists — states revise these every Jul–Sep,
// and most cap ICT nominations well above the 65-point minimum.
const STATE_NOMINATION_BY_PREFIX: Record<string, StateCode[]> = {
  '2611': ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT'],
  '2612': ['NSW', 'VIC', 'QLD', 'TAS', 'ACT'],
  '2613': ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'],
  '2621': ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT'],
  '2631': ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'],
  '2632': ['NSW', 'VIC', 'QLD', 'TAS'],
  '1351': ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT'],
};

// ── POINTS TEST ──────────────────────────────────────────────────────────

const AGE_POINTS: Record<AgeBracket, number> = {
  'u25':   25,
  '25-32': 30,
  '33-39': 25,
  '40-44': 15,
  '45+':    0,   // not eligible for 189/190/491 at all — see ageBlocked()
};

const ENGLISH_POINTS: Record<EnglishLevel, number> = {
  competent:  0,
  proficient: 10,
  superior:   20,
};

const EDUCATION_POINTS: Record<EducationLevel, number> = {
  'doctorate':           20,
  'bachelor-or-master':  15,
  'diploma':             10,
  'aqf-recognised':      10,
  'other':                0,
};

const PARTNER_POINTS: Record<PartnerStatus, number> = {
  'single':          10,
  'partner-skilled': 10,
  'partner-english':  5,
  'partner-other':    0,
};

/** Skilled employment in Australia (last 10 years). */
export function australianExperiencePoints(years: number): number {
  if (years >= 8) return 20;
  if (years >= 5) return 15;
  if (years >= 3) return 10;
  if (years >= 1) return  5;
  return 0;
}

/** Skilled employment outside Australia (last 10 years). */
export function overseasExperiencePoints(years: number): number {
  if (years >= 8) return 15;
  if (years >= 5) return 10;
  if (years >= 3) return  5;
  return 0;
}

/** Combined employment points are capped at 20. */
const EXPERIENCE_CAP = 20;

function ageBlocked(input: PathwayInput): boolean {
  return input.ageBracket === '45+';
}

export function calculatePoints(input: PathwayInput): {
  base:         number;
  withState:    number;       // base + 5 (190)
  withRegional: number;       // base + 15 (491)
  breakdown:    PointsBreakdownItem[];
} {
  const breakdown: PointsBreakdownItem[] = [];
  const add = (category: string, points: number) => { breakdown.push({ category, points }); return points; };

  let base = 0;
  base += add(`Age (${input.ageBracket})`, AGE_POINTS[input.ageBracket]);
  base += add(`English (${input.englishLevel})`, ENGLISH_POINTS[input.englishLevel]);
  base += add(`Education (${input.educationLevel})`, EDUCATION_POINTS[input.educationLevel]);

  const total = Math.max(0, input.experienceYears);
  const auYears = Math.min(total, Math.max(0, input.australianExperienceYears ?? 0));
  const osYears = total - auYears;
  const expPoints = Math.min(
    EXPERIENCE_CAP,
    australianExperiencePoints(auYears) + overseasExperiencePoints(osYears),
  );
  base += add(`Skilled employment (${auYears} yr in Australia, ${osYears} yr overseas)`, expPoints);

  const partner = input.partner ?? 'single';
  base += add(`Partner (${partner})`, PARTNER_POINTS[partner]);

  if (input.australianStudy)     base += add('Australian study requirement', 5);
  if (input.specialistEducation) base += add('Specialist education (STEM research degree)', 10);
  if (input.professionalYear)    base += add('Professional Year', 5);
  if (input.communityLanguage)   base += add('Credentialled community language (NAATI)', 5);
  if (input.regionalStudy)       base += add('Study in regional Australia', 5);

  return {
    base,
    withState:    base + 5,
    withRegional: base + 15,
    breakdown,
  };
}

// ── ELIGIBILITY HELPERS ──────────────────────────────────────────────────

function skilledList(anzsco: string): SkilledList | null {
  return SKILLED_LIST_ICT[anzsco] ?? null;
}

function inCSOL(anzsco: string): boolean {
  return CSOL_ICT.has(anzsco);
}

function statesForAnzsco(anzsco: string): StateCode[] {
  return STATE_NOMINATION_BY_PREFIX[anzsco.slice(0, 4)] ?? [];
}

function gapToMinimum(score: number): string[] {
  if (score >= POINTS_MINIMUM) return [];
  return [`Need ${POINTS_MINIMUM - score} more points to reach the ${POINTS_MINIMUM}-point minimum`];
}

/** Cheapest point-raising moves the user hasn't already taken. */
function pointsIdeas(input: PathwayInput): string {
  const ideas: string[] = [];
  if (input.englishLevel !== 'superior') ideas.push(input.englishLevel === 'competent' ? 'Proficient English (+10)' : 'Superior English (+20 total)');
  if (!input.professionalYear)  ideas.push('Professional Year (+5)');
  if (!input.communityLanguage) ideas.push('NAATI CCL (+5)');
  if (!input.australianStudy)   ideas.push('Australian study requirement (+5)');
  return ideas.length ? `Fastest gains: ${ideas.slice(0, 3).join(', ')}.` : 'Gain more Australian skilled employment.';
}

const AGE_LIMIT_MSG = 'Must be under 45 when invited — 189/190/491 are closed at 45+';

// ── PATHWAY ANALYSIS ─────────────────────────────────────────────────────

export function analysePathways(input: PathwayInput): PathwayAnalysis {
  const points = calculatePoints(input);
  const list   = skilledList(input.anzsco);
  const onCSOL = inCSOL(input.anzsco);
  const states = statesForAnzsco(input.anzsco);
  const tooOld = ageBlocked(input);

  const pathways: PathwayResult[] = [];

  // ── Subclass 189 — Skilled Independent ────────────────────────────
  pathways.push((() => {
    const missing: string[] = [];
    const visaName = 'Skilled Independent (189)';
    const base = { visa: '189' as const, visaName, pointsScore: points.base, pointsRequired: POINTS_MINIMUM };

    if (tooOld) {
      return { ...base, verdict: 'blocked' as const, missing: [AGE_LIMIT_MSG],
        next: 'Points-tested visas are closed at 45+. Look at employer-sponsored 482 → 186 instead.' };
    }
    if (list === null || list === 'STSOL') {
      missing.push(list === 'STSOL'
        ? 'Occupation is on the STSOL, not the MLTSSL — 189 is not available for it'
        : 'Occupation is not on a skilled occupation list');
      return { ...base, verdict: 'blocked' as const, missing,
        next: list === 'STSOL'
          ? 'Use state nomination (190) or regional (491), which accept STSOL occupations.'
          : 'Choose an occupation on the MLTSSL, or pursue the employer-sponsored 482 / 186 route.' };
    }

    missing.push(...gapToMinimum(points.base));
    if (points.base < POINTS_MINIMUM) {
      return { ...base, missing,
        verdict: points.base >= POINTS_MINIMUM - 10 ? 'close' as const : 'blocked' as const,
        next: pointsIdeas(input) };
    }

    // Meets the legal minimum — now compare with what rounds actually invite.
    const data = INVITATIONS_189[input.anzsco];
    if (list === 'unverified') {
      missing.push('Sources disagree on whether this occupation is on the MLTSSL — confirm on immi.homeaffairs.gov.au before lodging an EOI');
    }
    if (data && data.lastCutoff === null) {
      missing.push(data.note);
      return { ...base, verdict: 'long-shot' as const, missing,
        next: 'Lodge an EOI to stay in the pool, but plan on 190 / 491 or an employer-sponsored 482 as your main route.' };
    }
    const competitive = data?.lastCutoff ?? ICT_189_COMPETITIVE;
    if (points.base < competitive || list === 'unverified') {
      missing.push(data
        ? `${data.note} You have ${points.base}.`
        : `Recent 189 rounds have invited ICT occupations at ${ICT_189_COMPETITIVE}–100 points. You have ${points.base}.`);
      return { ...base, verdict: 'long-shot' as const, missing,
        next: `You can lodge an EOI, but an invitation is unlikely below ~${competitive}. ${pointsIdeas(input)}` };
    }
    return { ...base, verdict: 'eligible' as const, missing,
      next: 'Lodge an Expression of Interest in SkillSelect (now inside ImmiAccount) — your score is at the level recent rounds have invited.' };
  })());

  // ── Subclass 190 — State Nominated ─────────────────────────────────
  pathways.push((() => {
    const stateAvailable = states.includes(input.state);
    const missing: string[] = [];
    if (tooOld)          missing.push(AGE_LIMIT_MSG);
    if (list === null)   missing.push('Occupation is not on a skilled occupation list');
    if (!stateAvailable) missing.push(`${input.state} does not currently nominate ANZSCO ${input.anzsco}`);
    missing.push(...gapToMinimum(points.withState));

    const verdict: PathwayVerdict =
      tooOld || list === null || !stateAvailable           ? 'blocked'  :
      points.withState >= POINTS_MINIMUM                   ? 'eligible-with-nomination' :
      points.withState >= POINTS_MINIMUM - 10              ? 'close'    :
                                                             'blocked';

    return {
      visa: '190' as const,
      visaName: 'Skilled Nominated (190)',
      verdict,
      pointsScore:    points.withState,
      pointsRequired: POINTS_MINIMUM,
      missing,
      next: verdict === 'eligible-with-nomination'
        ? `Apply to ${input.state} for nomination (+5 points). States usually select ICT applicants well above ${POINTS_MINIMUM} and may require local work or residence — check ${input.state}'s current criteria.`
        : verdict === 'close'
          ? pointsIdeas(input)
          : !tooOld && !stateAvailable && states.length > 0
            ? `Try ${states.filter(s => s !== input.state).slice(0, 3).join(', ')}, which list this occupation family.`
            : 'Prioritise an employer-sponsored 482, or the 491 regional route.',
    };
  })());

  // ── Subclass 491 — Skilled Work Regional ──────────────────────────
  pathways.push((() => {
    const stateAvailable = states.includes(input.state);
    const missing: string[] = [];
    if (tooOld)          missing.push(AGE_LIMIT_MSG);
    if (list === null)   missing.push('Occupation is not on a skilled occupation list');
    if (!stateAvailable) missing.push(`${input.state} does not currently nominate ANZSCO ${input.anzsco} for 491`);
    missing.push(...gapToMinimum(points.withRegional));

    const verdict: PathwayVerdict =
      tooOld || list === null || !stateAvailable           ? 'blocked'  :
      points.withRegional >= POINTS_MINIMUM                ? 'eligible-with-nomination' :
      points.withRegional >= POINTS_MINIMUM - 5            ? 'close'    :
                                                             'blocked';

    return {
      visa: '491' as const,
      visaName: 'Skilled Work Regional (491)',
      verdict,
      pointsScore:    points.withRegional,
      pointsRequired: POINTS_MINIMUM,
      missing,
      next: verdict === 'eligible-with-nomination'
        ? `Seek regional nomination in ${input.state} (+15 points). You must live and work in a designated regional area.`
        : 'Move to a regional area willing to nominate, or raise your points.',
      timeToEligibility: '491 is provisional — apply for 191 PR after 3 years living in a regional area with taxable income above the threshold.',
    };
  })());

  // ── Subclass 482 — Skills in Demand ────────────────────────────────
  pathways.push((() => {
    const missing: string[] = [];
    if (!onCSOL)                   missing.push('Occupation not on the Core Skills Occupation List (CSOL)');
    if (input.salary < CSIT)       missing.push(`Salary A$${input.salary.toLocaleString()} below CSIT A$${CSIT.toLocaleString()}`);
    if (input.experienceYears < 1) missing.push('Need at least 1 year of relevant work experience (485 work counts)');

    const blocked = !onCSOL || input.salary < CSIT || input.experienceYears < 1;
    const thin    = !blocked && input.salary < CSIT * 1.05;
    const verdict: PathwayVerdict = blocked ? 'blocked' : thin ? 'close' : 'eligible';
    if (thin) missing.push('Salary is within 5% of CSIT — little room if the role\'s market rate is higher');

    const stream = input.salary >= SSIT ? 'Specialist Skills' : 'Core Skills';

    return {
      visa: '482' as const,
      visaName: `Skills in Demand 482 — ${stream}`,
      verdict,
      pointsScore:    null,
      pointsRequired: null,
      missing,
      next: verdict === 'eligible'
        ? `Find an approved sponsor. The salary must meet CSIT (A$${CSIT.toLocaleString()}) and the market rate for the role.`
        : verdict === 'close'
          ? 'Negotiate the base salary further above CSIT before the employer lodges the nomination.'
          : !onCSOL
            ? 'Choose an occupation on the CSOL — e.g. 261313, 261312 or 261311.'
            : 'Resolve the blockers above before approaching a sponsor.',
      timeToEligibility: stream === 'Specialist Skills'
        ? 'Up to 4-year visa with faster processing; Direct Entry 186 may follow.'
        : 'Up to 4-year visa; 2 years on a 482 (with any approved sponsor) opens the 186 TRT pathway.',
    };
  })());

  // ── Subclass 186 — Employer Nomination Scheme ─────────────────────
  pathways.push((() => {
    const missing: string[] = [];
    const onTRT       = input.currentVisa === 'working' && input.experienceYears >= 2;
    const directEntry = input.experienceYears >= 3 && onCSOL && input.salary >= CSIT;

    if (tooOld)                          missing.push('Age 45+ needs an exemption (e.g. high-income earner) — ask a registered migration agent');
    if (!onCSOL && !onTRT)               missing.push('Occupation not on the CSOL (Direct Entry route)');
    if (input.salary < CSIT)             missing.push(`Salary below CSIT A$${CSIT.toLocaleString()}`);
    if (!directEntry && !onTRT)          missing.push('Need 2 years on a 482 (TRT) or 3+ years experience plus a skills assessment (Direct Entry)');

    const verdict: PathwayVerdict =
      tooOld ? ((onTRT || directEntry) ? 'close' : 'blocked') :
      onTRT || directEntry ? 'eligible' :
      input.experienceYears >= 1 && input.salary >= CSIT * 0.95 ? 'close' : 'blocked';

    return {
      visa: '186' as const,
      visaName: 'Employer Nomination Scheme (186)',
      verdict,
      pointsScore:    null,
      pointsRequired: null,
      missing,
      next: onTRT
        ? 'TRT: ask your sponsor to nominate you for 186 — time on a 482 with any approved sponsor counts toward the 2 years.'
        : directEntry
          ? 'Direct Entry: find an employer willing to nominate you for 186 directly; you will need a positive skills assessment.'
          : input.currentVisa !== 'working'
            ? 'Get onto a 482 first, then transition via TRT after 2 years — the most common route to PR for international grads.'
            : 'Stay on your 482 until you reach 2 years, or build to 3 years experience for Direct Entry.',
      timeToEligibility: onTRT
        ? 'Eligible now if your employer nominates you.'
        : input.currentVisa === 'working'
          ? 'TRT opens after 2 years on a 482.'
          : 'Typically 3–5 years from 485 → 482 → 186 TRT.',
    };
  })());

  // ── PICK TOP RESULT ────────────────────────────────────────────────
  const RANK: Record<PathwayVerdict, number> = {
    'eligible': 5, 'eligible-with-nomination': 4, 'long-shot': 3, 'close': 2, 'blocked': 1,
  };
  const topPick = [...pathways].sort((a, b) => RANK[b.verdict] - RANK[a.verdict])[0];

  const summary =
    topPick.verdict === 'eligible'                 ? `You meet the requirements for ${topPick.visaName} now — that's your strongest path.` :
    topPick.verdict === 'eligible-with-nomination' ? `${topPick.visaName} is open if a state nominates you — that's your strongest path, but nomination is competitive.` :
    topPick.verdict === 'long-shot'                ? `You can lodge an EOI for ${topPick.visaName}, but recent rounds make an invitation unlikely at ${topPick.pointsScore} points. Build a backup route.` :
    topPick.verdict === 'close'                    ? `Closest path is ${topPick.visaName}. Address: ${topPick.missing.slice(0, 2).join('; ')}.` :
                                                     'No subclass is open right now — an employer-sponsored 482 is usually the first step.';

  return {
    pathways,
    topPick,
    summary,
    points:     { base: points.base, breakdown: points.breakdown },
    rulesAsAt:  RULES_AS_AT,
    computedAt: new Date().toISOString(),
  };
}

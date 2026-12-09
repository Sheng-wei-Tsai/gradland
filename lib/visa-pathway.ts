/**
 * Australian skilled-migration pathway analyser.
 *
 * Pure deterministic rules engine — no AI calls. Scores the five subclasses
 * an ICT graduate can realistically use:
 *
 *   • 189 — Skilled Independent (points-tested, invitation by SkillSelect round)
 *   • 190 — Skilled Nominated (state nomination, +5 points)
 *   • 491 — Skilled Work Regional (state/regional nomination, +15 points, leads to 191)
 *   • 482 — Skills in Demand (Core Skills or Specialist Skills stream, employer-sponsored)
 *   • 186 — Employer Nomination Scheme (Direct Entry, or TRT after 2 years on a 482)
 *
 * Rules and data:
 *   - Points: Home Affairs points table (see POINTS_TABLE in skilled-migration-data.ts).
 *     Pass mark 65; invitations go to the highest scores, by occupation.
 *   - Occupation lists, 189 round cutoffs and state nomination counts:
 *     lib/skilled-migration-data.ts (dated, covered by a freshness test).
 *   - CSIT / SSIT: lib/au-facts.ts.
 *
 * The engine tells users what the official data says and where it is thin.
 * It never invents a state occupation list or promises an invitation.
 */

import { CSIT_AMOUNT, SSIT_AMOUNT } from './visa-rules';
import type { VisaStatus } from './visa-rules';
import { longDate } from './au-facts';
import {
  LATEST_189_ROUND, STATE_NOMINATIONS, OCCUPATION_LISTS, POINTS_TABLE,
  listedFor, occupationLabel,
} from './skilled-migration-data';
import type { NominationCount } from './skilled-migration-data';

// ── INPUT ────────────────────────────────────────────────────────────────

export interface PathwayInput {
  currentVisa:     VisaStatus;
  anzsco:          string;     // 6-digit code, e.g. '261313'
  ageBracket:      AgeBracket;
  /** Years of skilled employment in the nominated (or a closely related) occupation, last 10 years. */
  experienceYears: number;
  /** Part of experienceYears worked in Australia. Missing = all overseas. */
  auExperienceYears?: number;
  englishLevel:    EnglishLevel;
  educationLevel:  EducationLevel;
  salary:          number;     // current/offered AUD base
  state:           StateCode;  // user's target / current state
  /** Missing = no partner points claimed. */
  partner?:        PartnerStatus;
  /** At least 2 academic years of study in Australia. */
  australianStudy?:     boolean;
  /** Completed an approved Professional Year in Australia. */
  professionalYear?:    boolean;
  /** NAATI credentialled community language. */
  communityLanguage?:   boolean;
  /** Australian study completed while living in regional Australia. */
  regionalStudy?:       boolean;
  /** Australian Masters by research or Doctorate in a relevant STEM field. */
  specialistEducation?: boolean;
  /** Years on a 482 with an approved sponsor (for 186 TRT). Missing = 0. */
  sponsoredYears?:      number;
}

export type AgeBracket     = 'u25' | '25-32' | '33-39' | '40-44' | '45+';
export type EnglishLevel   = 'below-competent' | 'competent' | 'proficient' | 'superior';
export type EducationLevel = 'doctorate' | 'bachelor-or-master' | 'diploma' | 'aqf-recognised' | 'other';
export type StateCode      = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';
export type PartnerStatus  =
  | 'single-or-au-partner'       // single, or partner is an Australian citizen / PR: 10
  | 'partner-skilled'            // partner under 45, Competent English, skills assessment: 10
  | 'partner-competent-english'  // partner has Competent English only: 5
  | 'partner-no-points';         // 0

// ── OUTPUT ───────────────────────────────────────────────────────────────

/**
 * eoi-only: meets the minimum to lodge an Expression of Interest, but the
 * latest official data shows invitations or nominations are not reaching it.
 */
export type PathwayVerdict = 'eligible' | 'eligible-with-nomination' | 'close' | 'eoi-only' | 'blocked';

export interface PathwayResult {
  visa:               '189' | '190' | '491' | '482' | '186';
  visaName:           string;
  verdict:            PathwayVerdict;
  pointsScore:        number | null;     // null when subclass isn't points-tested
  pointsRequired:     number | null;
  missing:            string[];          // what the user still needs
  next:               string;            // single next-action line
  timeToEligibility?: string;
}

export interface PointsBreakdown {
  base:         number;
  withState:    number;       // base + 5 (190)
  withRegional: number;       // base + 15 (491)
  /** False at 45 or older: the points-tested visas are closed. */
  ageEligible:  boolean;
  breakdown:    Array<{ category: string; points: number }>;
}

export interface PathwayAnalysis {
  pathways:   PathwayResult[];
  topPick:    PathwayResult;
  summary:    string;
  points:     PointsBreakdown;
  /** Which dated official data the result rests on. */
  dataNotes:  string[];
  computedAt: string;
}

// ── POINTS TEST ──────────────────────────────────────────────────────────

export const PASS_MARK = 65;

const AGE_POINTS: Record<AgeBracket, number> = {
  'u25':   25,
  '25-32': 30,
  '33-39': 25,
  '40-44': 15,
  '45+':    0,
};

const AGE_LABEL: Record<AgeBracket, string> = {
  'u25': '18–24', '25-32': '25–32', '33-39': '33–39', '40-44': '40–44', '45+': '45 or older',
};

const ENGLISH_LABEL: Record<EnglishLevel, string> = {
  'below-competent': 'below Competent', 'competent': 'Competent', 'proficient': 'Proficient', 'superior': 'Superior',
};

const EDUCATION_LABEL: Record<EducationLevel, string> = {
  'doctorate':          'Doctorate',
  'bachelor-or-master': 'Bachelor or Masters degree',
  'diploma':            'Australian diploma or trade qualification',
  'aqf-recognised':     'Qualification recognised by your assessing authority',
  'other':              'not recognised',
};

const ENGLISH_POINTS: Record<EnglishLevel, number> = {
  'below-competent': 0,
  'competent':       0,
  'proficient':     10,
  'superior':       20,
};

const EDUCATION_POINTS: Record<EducationLevel, number> = {
  'doctorate':           20,
  'bachelor-or-master':  15,
  'diploma':             10,
  'aqf-recognised':      10,
  'other':                0,
};

const PARTNER_POINTS: Record<PartnerStatus, number> = {
  'single-or-au-partner':      10,
  'partner-skilled':           10,
  'partner-competent-english':  5,
  'partner-no-points':          0,
};

const PARTNER_LABEL: Record<PartnerStatus, string> = {
  'single-or-au-partner':      'single, or partner is an Australian citizen/PR',
  'partner-skilled':           'skilled partner',
  'partner-competent-english': 'partner with Competent English',
  'partner-no-points':         'no partner points',
};

const EMPLOYMENT_CAP = 20;

function overseasEmploymentPoints(years: number): number {
  if (years >= 8) return 15;
  if (years >= 5) return 10;
  if (years >= 3) return  5;
  return 0;
}

function australianEmploymentPoints(years: number): number {
  if (years >= 8) return 20;
  if (years >= 5) return 15;
  if (years >= 3) return 10;
  if (years >= 1) return  5;
  return 0;
}

const OTHER_CATEGORIES: Array<{ key: keyof PathwayInput; label: string; points: number }> = [
  { key: 'specialistEducation', label: 'Specialist education (Australian research Masters/PhD)', points: 10 },
  { key: 'australianStudy',     label: 'Australian study requirement',                          points: 5 },
  { key: 'professionalYear',    label: 'Professional Year in Australia',                        points: 5 },
  { key: 'communityLanguage',   label: 'Credentialled community language (NAATI)',              points: 5 },
  { key: 'regionalStudy',       label: 'Study in regional Australia',                           points: 5 },
];

export function calculatePoints(input: PathwayInput): PointsBreakdown {
  const breakdown: Array<{ category: string; points: number }> = [];
  const add = (category: string, points: number) => { if (points > 0) breakdown.push({ category, points }); };

  add(`Age (${AGE_LABEL[input.ageBracket]})`, AGE_POINTS[input.ageBracket]);
  add(`English (${ENGLISH_LABEL[input.englishLevel]})`, ENGLISH_POINTS[input.englishLevel]);
  add(`Education (${EDUCATION_LABEL[input.educationLevel]})`, EDUCATION_POINTS[input.educationLevel]);

  const auYears       = Math.min(Math.max(0, input.auExperienceYears ?? 0), input.experienceYears);
  const overseasYears = Math.max(0, input.experienceYears - auYears);
  const au            = australianEmploymentPoints(auYears);
  const overseas      = overseasEmploymentPoints(overseasYears);
  const overseasCapped = Math.min(overseas, EMPLOYMENT_CAP - au);
  add(`Australian employment (${auYears} yr)`, au);
  add(`Overseas employment (${overseasYears} yr)${overseasCapped < overseas ? ', capped at 20 combined' : ''}`, overseasCapped);

  const partner = input.partner ?? 'partner-no-points';
  add(`Partner (${PARTNER_LABEL[partner]})`, PARTNER_POINTS[partner]);

  for (const c of OTHER_CATEGORIES) {
    if (input[c.key] === true) add(c.label, c.points);
  }

  const base = breakdown.reduce((sum, b) => sum + b.points, 0);
  return {
    base,
    withState:    base + 5,
    withRegional: base + 15,
    ageEligible:  input.ageBracket !== '45+',
    breakdown,
  };
}

// ── ELIGIBILITY HELPERS ──────────────────────────────────────────────────

const UNDER_45_MSG     = 'Must be under 45 when invited to apply';
const ENGLISH_MSG      = 'Need at least Competent English (IELTS 6 in each band, or PTE L47 R48 W51 S54 for tests from 7 Aug 2025)';
const ROUND_DATE       = longDate(LATEST_189_ROUND.date);
const NOMINATION_RANGE = `${longDate(STATE_NOMINATIONS.periodStart)} – ${longDate(STATE_NOMINATIONS.periodEnd)}`;

function passMarkGap(score: number): string[] {
  return score >= PASS_MARK ? [] : [`Need ${PASS_MARK - score} more points to reach the ${PASS_MARK}-point pass mark`];
}

function belowPassVerdict(score: number): PathwayVerdict {
  return score >= PASS_MARK - 10 ? 'close' : 'blocked';
}

function nominationCountLabel(count: NominationCount): string {
  return count === '<5' ? 'fewer than 5' : String(count);
}

// ── PATHWAY ANALYSIS ─────────────────────────────────────────────────────

export function analysePathways(input: PathwayInput): PathwayAnalysis {
  const points     = calculatePoints(input);
  const under45    = points.ageEligible;
  const englishOk  = input.englishLevel !== 'below-competent';
  const occupation = occupationLabel(input.anzsco);

  const pathways: PathwayResult[] = [];

  // ── Subclass 189 — Skilled Independent ────────────────────────────
  pathways.push((() => {
    const listed = listedFor(input.anzsco, '189');
    const cutoff = LATEST_189_ROUND.minPointsByCode[input.anzsco];
    const score  = points.base;
    const missing: string[] = [];
    if (!under45)   missing.push(UNDER_45_MSG);
    if (!englishOk) missing.push(ENGLISH_MSG);
    if (!listed)    missing.push(`${occupation} is not on the MLTSSL, so it cannot be nominated for 189`);
    missing.push(...passMarkGap(score));

    let verdict: PathwayVerdict;
    let next: string;
    if (!under45 || !englishOk || !listed) {
      verdict = 'blocked';
      next = listedFor(input.anzsco, '190')
        ? 'Aim for state nomination (190 / 491) or employer sponsorship (482 → 186) instead.'
        : 'Focus on employer sponsorship (482 → 186), or check whether a closely related occupation fits your skills assessment.';
    } else if (score < PASS_MARK) {
      verdict = belowPassVerdict(score);
      next = 'Raise your score: Proficient or Superior English is usually the fastest gain (+10 / +20).';
    } else if (cutoff === undefined) {
      verdict = 'eoi-only';
      missing.push(`No 189 invitations went to ${occupation} in the ${ROUND_DATE} round`);
      next = 'You can lodge an EOI, but do not plan around a 189 invite for this occupation: treat 190 / 491 or employer sponsorship as the main route.';
    } else if (score >= cutoff) {
      verdict = 'eligible';
      next = `Lodge an EOI on SkillSelect. The ${ROUND_DATE} round invited ${occupation} from ${cutoff} points; cutoffs move every round.`;
    } else {
      verdict = cutoff - score <= 10 ? 'close' : 'eoi-only';
      missing.push(`Need ${cutoff - score} more points to reach the ${cutoff}-point cutoff for ${occupation} in the ${ROUND_DATE} round`);
      next = 'Lodge an EOI and keep raising your score; English is usually the fastest gain.';
    }

    return {
      visa: '189' as const,
      visaName: 'Skilled Independent (189)',
      verdict,
      pointsScore:    score,
      pointsRequired: cutoff !== undefined && listed ? Math.max(cutoff, PASS_MARK) : PASS_MARK,
      missing,
      next,
    };
  })());

  // ── Subclasses 190 and 491 — state nominated ──────────────────────
  for (const visa of ['190', '491'] as const) {
    pathways.push((() => {
      const listed = listedFor(input.anzsco, visa);
      const score  = visa === '190' ? points.withState : points.withRegional;
      const bonus  = visa === '190' ? 5 : 15;
      const count  = STATE_NOMINATIONS.counts[visa][input.state];
      const missing: string[] = [];
      if (!under45)   missing.push(UNDER_45_MSG);
      if (!englishOk) missing.push(ENGLISH_MSG);
      if (!listed)    missing.push(`${occupation} is not on a list that allows subclass ${visa}`);
      missing.push(...passMarkGap(score));

      let verdict: PathwayVerdict;
      let next: string;
      if (!under45 || !englishOk || !listed) {
        verdict = 'blocked';
        next = 'Focus on employer sponsorship (482 → 186).';
      } else if (score < PASS_MARK) {
        verdict = belowPassVerdict(score);
        next = 'Raise your score: English, a Professional Year or Australian work experience add points.';
      } else if (count === 0 || count === '<5') {
        verdict = 'eoi-only';
        missing.push(count === 0
          ? `${input.state} issued no subclass ${visa} nominations from ${NOMINATION_RANGE}`
          : `${input.state} nominated fewer than 5 subclass ${visa} EOIs (all occupations) from ${NOMINATION_RANGE}`);
        next = `Check whether ${input.state} has reopened its ${visa} program, and compare states that are nominating.`;
      } else {
        verdict = 'eligible-with-nomination';
        next = `Check ${input.state}'s current ${visa} program for ${occupation}: each state sets its own occupation list and criteria, and nominations are competitive (${input.state} nominated ${nominationCountLabel(count)} EOIs for ${visa}, all occupations, ${NOMINATION_RANGE}).`;
      }

      return {
        visa,
        visaName: visa === '190' ? 'Skilled Nominated (190)' : 'Skilled Work Regional (491)',
        verdict,
        pointsScore:    score,
        pointsRequired: PASS_MARK,
        missing,
        next: `${next} Nomination adds ${bonus} points.`,
        ...(visa === '491'
          ? { timeToEligibility: '491 is provisional (5 years). After 3 years living and working in a designated regional area and meeting the income requirement, apply for 191 PR.' }
          : {}),
      };
    })());
  }

  // ── Subclass 482 — Skills in Demand ───────────────────────────────
  pathways.push((() => {
    const onCSOL     = listedFor(input.anzsco, '482');
    // Specialist Skills: any ANZSCO major group except trades (3), machinery operators (7) and labourers (8).
    const specialist = input.salary >= SSIT_AMOUNT && /^[12456]/.test(input.anzsco);
    const core       = onCSOL && input.salary >= CSIT_AMOUNT;
    const hasExp     = input.experienceYears >= 1;
    const missing: string[] = [];
    if (!onCSOL && !specialist) missing.push(`${occupation} is not on the CSOL, so the Core Skills stream is closed; the Specialist Skills stream needs a salary of at least A$${SSIT_AMOUNT.toLocaleString('en-AU')} (SSIT)`);
    if (onCSOL && !core && !specialist) missing.push(`Salary A$${input.salary.toLocaleString('en-AU')} is below CSIT A$${CSIT_AMOUNT.toLocaleString('en-AU')}`);
    if (!hasExp) missing.push('Need at least 1 year of relevant skilled experience');

    const blocked = (!core && !specialist) || !hasExp;
    const close   = !blocked && !specialist && input.salary < CSIT_AMOUNT * 1.05;
    const verdict: PathwayVerdict = blocked ? 'blocked' : close ? 'close' : 'eligible';
    const stream  = specialist ? 'Specialist Skills' : 'Core Skills';

    return {
      visa: '482' as const,
      visaName: `Skills in Demand 482 — ${stream}`,
      verdict,
      pointsScore:    null,
      pointsRequired: null,
      missing,
      next: verdict === 'eligible'
        ? `Find an approved sponsor. The salary must be at least ${stream === 'Specialist Skills' ? 'SSIT' : 'CSIT'} and also match the market rate for the role.`
        : verdict === 'close'
          ? 'Negotiate the offer above CSIT with margin: a 10% buffer protects you from indexation and market-rate checks.'
          : !onCSOL && !specialist
            ? 'Target an occupation on the CSOL (e.g. 261313, 261312, 261311) or a salary above SSIT.'
            : 'Resolve the blockers above before approaching a sponsor.',
      timeToEligibility: 'Up to 4 years. After 2 years with an approved sponsor you can apply for 186 PR through the TRT stream.',
    };
  })());

  // ── Subclass 186 — Employer Nomination Scheme ─────────────────────
  pathways.push((() => {
    const sponsoredYears = Math.max(0, input.sponsoredYears ?? 0);
    const salaryOk    = input.salary >= CSIT_AMOUNT;
    const personalOk  = under45 && englishOk;
    const onTRT       = input.currentVisa === 'working' && sponsoredYears >= 2 && salaryOk && personalOk;
    const directEntry = listedFor(input.anzsco, '186') && input.experienceYears >= 3 && salaryOk && personalOk;
    const missing: string[] = [];
    if (!under45)   missing.push(`${UNDER_45_MSG} (limited exemptions apply)`);
    if (!englishOk) missing.push(ENGLISH_MSG);
    if (!salaryOk)  missing.push(`Salary below CSIT A$${CSIT_AMOUNT.toLocaleString('en-AU')}`);
    if (!onTRT && !directEntry && personalOk) {
      missing.push(listedFor(input.anzsco, '186')
        ? 'Need 2 years on a 482 with an approved sponsor (TRT) or 3 years of experience (Direct Entry)'
        : `Need 2 years on a 482 with an approved sponsor (TRT); ${occupation} is not on the CSOL for Direct Entry`);
    }

    const verdict: PathwayVerdict =
      onTRT || directEntry ? 'eligible' :
      !personalOk ? 'blocked' :
      (input.experienceYears >= 1 || input.currentVisa === 'working') && input.salary >= CSIT_AMOUNT * 0.95 ? 'close' : 'blocked';

    return {
      visa: '186' as const,
      visaName: 'Employer Nomination Scheme (186)',
      verdict,
      pointsScore:    null,
      pointsRequired: null,
      missing,
      next: onTRT
        ? 'TRT stream: ask your 482 sponsor to nominate you for 186. No points test.'
        : directEntry
          ? 'Direct Entry: find an employer willing to nominate you for 186. You will need a positive skills assessment.'
          : input.currentVisa !== 'working'
            ? 'Get onto a 482 first, then apply through TRT after 2 years with an approved sponsor.'
            : 'Stay with an approved sponsor until you reach 2 years for TRT.',
      timeToEligibility: onTRT || directEntry
        ? 'Eligible to be nominated now; check current processing times on Home Affairs.'
        : input.currentVisa === 'working'
          ? `${Math.max(0, 2 - sponsoredYears)} more year(s) with an approved sponsor to reach TRT.`
          : 'Typically 3+ years: 485 → 482 (2 years) → 186 TRT.',
    };
  })());

  // ── PICK TOP RESULT ────────────────────────────────────────────────
  const RANK: Record<PathwayVerdict, number> = {
    'eligible': 5, 'eligible-with-nomination': 4, 'close': 3, 'eoi-only': 2, 'blocked': 1,
  };
  // On a tie, prefer the permanent visa: 186 / 189 / 190 are PR, 491 and 482 are temporary.
  const PERMANENCE: Record<PathwayResult['visa'], number> = { '186': 3, '189': 3, '190': 3, '491': 2, '482': 1 };
  const topPick = [...pathways].sort((a, b) =>
    RANK[b.verdict] - RANK[a.verdict] || PERMANENCE[b.visa] - PERMANENCE[a.visa])[0];

  const summary =
    topPick.verdict === 'eligible'                 ? `Your strongest path right now is ${topPick.visaName}.` :
    topPick.verdict === 'eligible-with-nomination' ? `${topPick.visaName} is open if a state nominates you: check that state's current program first.` :
    topPick.verdict === 'close'                    ? `Closest path is ${topPick.visaName}. Address: ${topPick.missing.slice(0, 2).join('; ')}.` :
    topPick.verdict === 'eoi-only'                 ? `You can lodge an EOI for ${topPick.visaName}, but ${lowerFirst(topPick.missing[topPick.missing.length - 1] ?? 'invitations are scarce')}.` :
                                                     'No subclass open right now — get onto a 482 first via an approved sponsor.';

  return {
    pathways,
    topPick,
    summary,
    points,
    dataNotes: [
      `Points from the Home Affairs points table, checked ${longDate(POINTS_TABLE.verifiedAt)}.`,
      `Occupation lists checked ${longDate(OCCUPATION_LISTS.verifiedAt)}.`,
      `189 cutoffs from the SkillSelect round of ${ROUND_DATE}.`,
      `State nomination counts for ${NOMINATION_RANGE}.`,
    ],
    computedAt: new Date().toISOString(),
  };
}

/** Lower-case the first letter unless it starts an acronym or code ("VIC", "No"→"no"). */
function lowerFirst(s: string): string {
  return /^[A-Z][A-Z0-9]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
}

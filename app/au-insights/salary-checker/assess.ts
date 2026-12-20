/**
 * Compare a job offer with the salary guide bands in `../data/job-market.ts`.
 *
 * Pure function so the arithmetic is testable. It only uses the published
 * guide figures: no invented company-type multipliers, and the "position in
 * range" is a linear place between the band's ends, not a percentile (the
 * guide does not publish a distribution).
 */
import { SALARIES_BY_ROLE } from '../data/job-market';

export type Experience = 'junior' | 'mid' | 'senior';
export type OfferVerdict = 'above' | 'fair' | 'below' | 'low';

export const EXPERIENCE_LABEL: Record<Experience, string> = {
  junior: '0–2 yrs (Graduate)',
  mid:    '2–5 yrs (Mid-level)',
  senior: '5+ yrs (Senior)',
};

export interface OfferAssessment {
  offer:         number;
  median:        number;
  rangeMin:      number;
  rangeMax:      number;
  /** 0 = bottom of the guide's band, 100 = top. */
  rangePosition: number;
  verdict:       OfferVerdict;
  counterTarget: number;
  counterLow:    number;
  counterHigh:   number;
  /** Whether the counter comes from the guide or had to be raised to clear the visa floor. */
  counterReason: 'guide' | 'visa-floor';
  script:        string;
}

const SCRIPTS: Record<OfferVerdict, string> = {
  above: 'Thank you so much for the offer — I\'m really excited about this opportunity. The compensation looks strong and I\'m happy to accept.',
  fair:  'Thank you for the offer. I\'m very interested in the role. Based on the salary guides I\'ve reviewed, I was hoping we could get to {counter}. Is there any flexibility on the base salary?',
  below: 'Thank you for the offer — I\'m genuinely excited about this opportunity. Published salary guides put {role} at {experience} around {median}. Could we revisit the base to get closer to {counter}? I\'m confident I can deliver strong results from day one.',
  low:   'I appreciate the offer and I\'m very interested in the role. However, the base salary is below the range published salary guides show for {role} at {experience} in Australia ({min} – {max}). Would the team be able to come up to {counter}? Without that, I\'d need to continue my search.',
};

const VISA_FLOOR_SCRIPT =
  'Thank you for the offer — I\'m very interested in the role. Because I\'ll need employer sponsorship, the base salary has to be at least {floor} to meet the Core Skills Income Threshold for a 482 visa. Would the team be able to offer {counter}?';

const aud = (n: number) => `$${n.toLocaleString('en-AU')}`;

export function assessOffer(input: {
  role: string;
  experience: Experience;
  offer: number;
  /** Visa salary floor (e.g. CSIT) the counter must clear; omit when none applies. */
  visaFloor?: number;
}): OfferAssessment | null {
  const band = SALARIES_BY_ROLE.find(r => r.role === input.role);
  if (!band || !(input.offer > 0)) return null;

  const k = 1000; // guide figures are in A$ thousands
  // Typical salary = the guide's own figure for that level. The range runs to
  // the neighbouring levels: junior → mid, mid between junior and senior,
  // senior from mid upward.
  const median   = band[input.experience] * k;
  const rangeMin = (input.experience === 'senior' ? band.mid : band.junior) * k;
  const rangeMax = (input.experience === 'junior' ? band.mid : band.senior) * k;

  const rangePosition = Math.round(Math.max(0, Math.min(100,
    ((input.offer - rangeMin) / (rangeMax - rangeMin)) * 100)));

  const ratio = input.offer / median;
  const verdict: OfferVerdict =
    ratio >= 1.08 ? 'above' :
    ratio >= 0.93 ? 'fair'  :
    ratio >= 0.80 ? 'below' : 'low';

  // Counter 5% above the guide figure, but never below the visa floor: a
  // counter under CSIT would block the 482 / 186 sponsorship route.
  const floor         = input.visaFloor ? Math.ceil(input.visaFloor / 1000) * 1000 : 0;
  const guideCounter  = Math.round((median * 1.05) / 1000) * 1000;
  const counterTarget = Math.max(guideCounter, floor);
  const counterReason = floor > guideCounter && input.offer < (input.visaFloor ?? 0) ? 'visa-floor' : 'guide';
  const counterLow    = Math.max(counterTarget - 2000, floor);
  const template = counterReason === 'visa-floor' ? VISA_FLOOR_SCRIPT : SCRIPTS[verdict];
  const script = template
    .replace('{floor}', aud(input.visaFloor ?? 0))
    .replace('{role}', input.role)
    .replace('{experience}', EXPERIENCE_LABEL[input.experience].toLowerCase())
    .replace('{median}', aud(median))
    .replace('{counter}', aud(counterTarget))
    .replace('{min}', aud(rangeMin))
    .replace('{max}', aud(rangeMax));

  return {
    offer: input.offer, median, rangeMin, rangeMax, rangePosition, verdict,
    counterTarget, counterLow, counterHigh: counterTarget + 2000, counterReason,
    script,
  };
}

/** Accept Australian dollar amounts without changing the scale of cents. */
export function parseAnnualOffer(raw: string): number {
  const match = raw.trim().match(/^(?:AUD\s*|A)?\$?\s*(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/i);
  if (!match) return 0;
  const dollars = Number(match[1].replaceAll(',', ''));
  const cents = Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(dollars * 100 + cents) ? dollars + cents / 100 : 0;
}

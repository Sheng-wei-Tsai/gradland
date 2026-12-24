/**
 * Dated Australian facts the career tools quote: visa salary thresholds, visa
 * application charges, 482/485 rules and the super guarantee rate.
 *
 * Each figure carries its official source, the date someone last checked it
 * there, and the last date it is valid. `__tests__/lib/au-facts.test.ts`
 * fails once any `validUntil` has passed, so a stale figure blocks
 * `npm run check` (and the deploy) instead of shipping silently.
 *
 * Yearly: CSIT and SSIT are indexed every 1 July. Before 30 June, look up
 * the new values at the source, then update value, validFrom, validUntil and
 * verifiedAt. Never move a date without checking the source. Visa charges are
 * indexed on the same day but can also change mid-year, as they did in March
 * and November 2026.
 *
 * Do not hardcode these figures in copy: import them from here.
 */

/** Anything quoted from an official source that goes stale on a known date. */
export interface DatedSource {
  name:       string;
  /** Last day the data applies, or the date by which to re-check it (ISO date). */
  validUntil: string;
  /** Day the data was last checked against `source` (ISO date). */
  verifiedAt: string;
  source:     string;
}

export interface DatedFact extends DatedSource {
  value:      number;
  /** First day the value applies (ISO date). */
  validFrom:  string;
}

const HOME_AFFAIRS_SALARY_REQUIREMENTS =
  'https://immi.homeaffairs.gov.au/visas/employing-and-sponsoring-someone/sponsoring-workers/nominating-a-position/salary-requirements';

/** Core Skills Income Threshold: floor for 482 Core Skills and 186 nominations. */
export const CSIT: DatedFact = {
  name:       'CSIT',
  value:      79_423,
  validFrom:  '2026-07-01',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-08',
  source:     HOME_AFFAIRS_SALARY_REQUIREMENTS,
};

/** Specialist Skills Income Threshold: floor for the 482 Specialist Skills stream. */
export const SSIT: DatedFact = {
  name:       'SSIT',
  value:      146_576,
  validFrom:  '2026-07-01',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-08',
  source:     HOME_AFFAIRS_SALARY_REQUIREMENTS,
};

/**
 * Superannuation Guarantee rate, paid by the employer on top of base salary.
 * Reached its legislated 12% on 1 July 2025; validUntil is a yearly re-check.
 */
export const SUPER_GUARANTEE: DatedFact = {
  name:       'Super guarantee',
  value:      0.12,
  validFrom:  '2025-07-01',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-08',
  source:     'https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee',
};

// ── Visa application charges ─────────────────────────────────────────────

/** Migration Regulations 1994, current compilation. Charges are in Schedule 1. */
const MIGRATION_REGULATIONS = 'https://www.legislation.gov.au/F1996B03551/latest/text';

export interface VisaCharge extends DatedFact {
  /** Charge for each family member aged 18 or over in the same application. */
  adult: number;
  /** Charge for each family member under 18 in the same application. */
  child: number;
}

/** First Temporary Graduate (485) visa: item 1229(2)(a)(iv). A second 485 and Pacific or Timor-Leste passports pay less. */
export const CHARGE_485: VisaCharge = {
  name:       '485 application charge',
  value:      5_750,
  adult:      2_875,
  child:      1_450,
  validFrom:  '2026-07-01',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-24',
  source:     MIGRATION_REGULATIONS,
};

/** Skills in Demand (482) visa: item 1240(2)(a)(iii). Pacific and Timor-Leste passports pay less. */
export const CHARGE_482: VisaCharge = {
  name:       '482 application charge',
  value:      4_015,
  adult:      4_015,
  child:      1_005,
  validFrom:  '2026-07-01',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-24',
  source:     MIGRATION_REGULATIONS,
};

/**
 * Onshore application charge: regulation 2.12C(10) and (11). Paid per person on
 * top of the visa charge. Covers the 485 (Class VC) and student visas. The 482
 * (Class GK) is not in its table. Pacific and Timor-Leste passports are exempt for the 485.
 */
export const ONSHORE_CHARGE: DatedFact = {
  name:       'Onshore application charge',
  value:      1_500,
  validFrom:  '2026-11-28',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-24',
  source:     'https://www.legislation.gov.au/F2026L01607/asmade/text',
};

// ── Visa rules with no figure ────────────────────────────────────────────

/**
 * IMMI 18/039 lists every occupation that needs a skills assessment before a
 * 482 application. On the day it was checked it had 24 entries: trades, cooks
 * and "program or project administrator". No ICT occupation was on it.
 */
export const SKILLS_ASSESSMENT_482: DatedSource = {
  name:       '482 mandatory skills assessment list',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-24',
  source:     'https://www.legislation.gov.au/F2018L00294/latest/text',
};

/** 485 skills assessment by stream: Schedule 2, clauses 485.223 and 485.224. */
export const SKILLS_ASSESSMENT_485: DatedSource = {
  name:       '485 skills assessment rule',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-24',
  source:     MIGRATION_REGULATIONS,
};

/** Bridging visa A start, travel and work conditions: Schedule 2, clauses 010.511 and 010.611. */
export const BRIDGING_A: DatedSource = {
  name:       'Bridging visa A conditions',
  validUntil: '2027-06-30',
  verifiedAt: '2026-12-24',
  source:     'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/bridging-visa-a-010',
};

export const AU_FACTS: readonly DatedFact[] = [CSIT, SSIT, SUPER_GUARANTEE, CHARGE_485, CHARGE_482, ONSHORE_CHARGE];
export const AU_RULES: readonly DatedSource[] = [SKILLS_ASSESSMENT_482, SKILLS_ASSESSMENT_485, BRIDGING_A];

/** Sources whose validUntil day has fully passed on `today` (compared in Australian Eastern time). */
export function expiredSources<T extends DatedSource>(sources: readonly T[], today: Date): T[] {
  // en-CA gives YYYY-MM-DD, which compares correctly as a string.
  const day = today.toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });
  return sources.filter(s => day > s.validUntil);
}

/** AU facts and rules whose validUntil day has fully passed on `today`. */
export function expiredFacts(today: Date): DatedSource[] {
  return expiredSources<DatedSource>([...AU_FACTS, ...AU_RULES], today);
}

/** "9 December 2026" for an ISO date. */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}

/** "12%" */
export function formatSuperRate(): string {
  return `${Math.round(SUPER_GUARANTEE.value * 1000) / 10}%`;
}

/** "2026–27" for a fact valid 1 July 2026 – 30 June 2027. */
export function financialYearLabel(fact: DatedFact): string {
  const start = Number(fact.validFrom.slice(0, 4));
  return `${start}–${String(start + 1).slice(2)}`;
}

/** "A$79,423" */
export function audLabel(fact: DatedFact): string {
  return aud(fact.value);
}

export function aud(amount: number): string {
  return `A$${amount.toLocaleString('en-AU')}`;
}

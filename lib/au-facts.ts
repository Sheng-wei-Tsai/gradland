/**
 * Dated Australian facts the career tools quote: visa salary thresholds and
 * the super guarantee rate.
 *
 * Each figure carries its official source, the date someone last checked it
 * there, and the last date it is valid. `__tests__/lib/au-facts.test.ts`
 * fails once any `validUntil` has passed, so a stale figure blocks
 * `npm run check` (and the deploy) instead of shipping silently.
 *
 * Yearly: CSIT and SSIT are indexed every 1 July. Before 30 June, look up
 * the new values at the source, then update value, validFrom, validUntil and
 * verifiedAt. Never move a date without checking the source.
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

export const AU_FACTS: readonly DatedFact[] = [CSIT, SSIT, SUPER_GUARANTEE];

/** Sources whose validUntil day has fully passed on `today` (compared in Australian Eastern time). */
export function expiredSources<T extends DatedSource>(sources: readonly T[], today: Date): T[] {
  // en-CA gives YYYY-MM-DD, which compares correctly as a string.
  const day = today.toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' });
  return sources.filter(s => day > s.validUntil);
}

/** AU facts whose validUntil day has fully passed on `today`. */
export function expiredFacts(today: Date): DatedFact[] {
  return expiredSources(AU_FACTS, today);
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
  return `A$${fact.value.toLocaleString('en-AU')}`;
}

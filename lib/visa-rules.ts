/**
 * Australian visa salary thresholds for skilled work visas.
 *
 * - Core Skills Income Threshold (CSIT): floor for the Skills in Demand (482)
 *   Core Skills stream and 186 ENS nominations. Replaced TSMIT.
 * - Specialist Skills Income Threshold (SSIT): floor for the 482 Specialist
 *   Skills stream.
 *
 * The figures, their source and their validity dates live in lib/au-facts.ts,
 * which a test keeps from going stale. Both are indexed each 1 July. An
 * employer must also pay at least the annual market salary rate (AMSR) for
 * the role when that is higher than the threshold.
 *
 * The threshold tells the user: "If your offer is below this, the employer
 * cannot sponsor you on a Core Skills 482, your visa pathway is at risk."
 */

import { CSIT, SSIT, financialYearLabel } from './au-facts';

export const CSIT_AMOUNT = CSIT.value;   // Core Skills Income Threshold (was TSMIT)
export const SSIT_AMOUNT = SSIT.value;   // Specialist Skills Income Threshold

export const SALARY_THRESHOLD_EDITION = `${financialYearLabel(CSIT)} (nominations lodged from 1 July ${CSIT.validFrom.slice(0, 4)})`;

const MARKET_RATE_NOTE = 'The employer must also pay at least the market salary rate for the role if that is higher.';

export type VisaStatus = 'outside' | 'student' | 'graduate' | 'working' | 'resident' | 'unsure';

export type ComplianceVerdict = 'safe' | 'risky' | 'below' | 'na';

export interface SalaryComplianceResult {
  /** Minimum salary required for the user's relevant visa pathway. */
  floor:        number;
  /** Verdict against the floor. `na` when threshold doesn't apply. */
  verdict:      ComplianceVerdict;
  /** Short label for UI ("CSIT 2025–26", "Specialist Skills floor", etc.) */
  floorLabel:   string;
  /** One-sentence explanation tailored to visa status. */
  rationale:    string;
}

/**
 * The salary floor a user needs depending on their current visa.
 * Returns `null` when no skilled-visa floor is relevant (e.g. resident).
 */
export function getVisaSalaryFloor(visa: VisaStatus | null | undefined): number | null {
  if (!visa) return CSIT_AMOUNT;
  switch (visa) {
    case 'working':  return CSIT_AMOUNT;   // already on 482 — needs ≥ CSIT for renewal/186 transition
    case 'graduate': return CSIT_AMOUNT;   // 485 → 482 transition needs CSIT
    case 'student':  return CSIT_AMOUNT;   // post-study planning
    case 'outside':  return CSIT_AMOUNT;   // overseas applicants need CSIT for sponsorship
    case 'resident': return null;        // PR/citizen — no employer-sponsored floor
    case 'unsure':   return CSIT_AMOUNT;   // safe default
    default:         return CSIT_AMOUNT;
  }
}

/**
 * Evaluate an offered salary against the relevant visa floor.
 *
 * @param offer  AUD base salary per year
 * @param visa   onboarding_visa_status value
 */
export function checkSalaryCompliance(offer: number, visa: VisaStatus | null | undefined): SalaryComplianceResult {
  const floor = getVisaSalaryFloor(visa);

  if (floor === null) {
    return {
      floor:      0,
      verdict:    'na',
      floorLabel: 'No employer-sponsored floor',
      rationale:  "As an Australian resident or citizen, no visa salary threshold applies — negotiate to market rate.",
    };
  }

  // Use Specialist Skills label when offer comfortably clears SSIT
  if (offer >= SSIT_AMOUNT) {
    return {
      floor:      SSIT_AMOUNT,
      verdict:    'safe',
      floorLabel: `Specialist Skills floor — A$${SSIT_AMOUNT.toLocaleString()}`,
      rationale:  `Your offer clears the Specialist Skills threshold (SSIT ${SALARY_THRESHOLD_EDITION}) — this is only the salary test for the Specialist Skills stream. ${MARKET_RATE_NOTE}`,
    };
  }

  if (offer >= floor) {
    const buffer = offer - floor;
    return {
      floor,
      verdict:    'safe',
      floorLabel: `Core Skills floor — A$${floor.toLocaleString()}`,
      rationale:  `Your offer clears the Core Skills Income Threshold by A$${buffer.toLocaleString()}. This is only the salary test for sponsorship. ${MARKET_RATE_NOTE}`,
    };
  }

  const gap = floor - offer;
  // Within 10% of floor → "risky" (employer might counter, indexation could push above)
  const verdict: ComplianceVerdict = gap <= floor * 0.1 ? 'risky' : 'below';

  return {
    floor,
    verdict,
    floorLabel: `Core Skills floor — A$${floor.toLocaleString()}`,
    rationale:
      verdict === 'risky'
        ? `Your offer is A$${gap.toLocaleString()} below CSIT. Sponsorship blocked at this number — push the base above A$${floor.toLocaleString()} to keep the 482 / 186 pathway open.`
        : `Your offer is A$${gap.toLocaleString()} below CSIT (${SALARY_THRESHOLD_EDITION}). An employer cannot sponsor a Core Skills 482 at this salary — accepting it forfeits the visa pathway.`,
  };
}

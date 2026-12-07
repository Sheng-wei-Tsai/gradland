/**
 * Australian visa salary thresholds for skilled work visas.
 *
 * Sources (2026–27 indexation, applies to nominations lodged 1 Jul 2026 – 30 Jun 2027):
 * - Core Skills Income Threshold (CSIT) — Skills in Demand (SID 482) Core Skills stream: A$79,423
 * - Specialist Skills Income Threshold (SSIT) — SID 482 Specialist Skills stream: A$146,576
 *   https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skills-in-demand-482
 *   Corroborated: KPMG GMS Flash Alert 2026-181, Hall & Wilcox (Jun 2026), Vialto (Jul 2026).
 * - Subclass 186 ENS Direct Entry uses the same income thresholds.
 *
 * Both are floors, not the whole test: the salary must also meet the
 * Annual Market Salary Rate for the role.
 *
 * Thresholds are indexed every 1 July. When updating, change the three
 * constants below together and re-run __tests__/lib/visa-rules.test.ts.
 */

export const CSIT = 79_423;    // Core Skills Income Threshold (replaced TSMIT)
export const SSIT = 146_576;   // Specialist Skills Income Threshold

export const SALARY_THRESHOLD_EDITION = '2026-27 (from 1 July 2026)';

/** "A$79,423" — for copy that quotes the current CSIT. */
export const CSIT_LABEL = `A$${CSIT.toLocaleString('en-AU')}`;
/** "A$146,576" — for copy that quotes the current SSIT. */
export const SSIT_LABEL = `A$${SSIT.toLocaleString('en-AU')}`;

export type VisaStatus = 'outside' | 'student' | 'graduate' | 'working' | 'resident' | 'unsure';

export type ComplianceVerdict = 'safe' | 'risky' | 'below' | 'na';

export interface SalaryComplianceResult {
  /** Minimum salary required for the user's relevant visa pathway. */
  floor:        number;
  /** Verdict against the floor. `na` when threshold doesn't apply. */
  verdict:      ComplianceVerdict;
  /** Short label for UI ("Core Skills floor — A$…", "Specialist Skills floor — A$…") */
  floorLabel:   string;
  /** One-sentence explanation tailored to visa status. */
  rationale:    string;
}

/**
 * The salary floor a user needs depending on their current visa.
 * Returns `null` when no skilled-visa floor is relevant (e.g. resident).
 */
export function getVisaSalaryFloor(visa: VisaStatus | null | undefined): number | null {
  if (!visa) return CSIT;
  switch (visa) {
    case 'working':  return CSIT;   // already on 482 — needs ≥ CSIT for renewal/186 transition
    case 'graduate': return CSIT;   // 485 → 482 transition needs CSIT
    case 'student':  return CSIT;   // post-study planning
    case 'outside':  return CSIT;   // overseas applicants need CSIT for sponsorship
    case 'resident': return null;        // PR/citizen — no employer-sponsored floor
    case 'unsure':   return CSIT;   // safe default
    default:         return CSIT;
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
  if (offer >= SSIT) {
    return {
      floor:      SSIT,
      verdict:    'safe',
      floorLabel: `Specialist Skills floor — A$${SSIT.toLocaleString()}`,
      rationale:  `Your offer clears the Specialist Skills threshold (SSIT ${SALARY_THRESHOLD_EDITION}) — eligible for the higher SID Specialist stream with faster processing.`,
    };
  }

  if (offer >= floor) {
    const buffer = offer - floor;
    return {
      floor,
      verdict:    'safe',
      floorLabel: `Core Skills floor — A$${floor.toLocaleString()}`,
      rationale:  `Your offer clears the Core Skills Income Threshold by A$${buffer.toLocaleString()}. Sponsorship-eligible.`,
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

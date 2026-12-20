import { describe, it, expect } from 'vitest';
import { assessOffer, parseAnnualOffer } from '@/app/au-insights/salary-checker/assess';
import { SALARIES_BY_ROLE } from '@/app/au-insights/data/job-market';

const se = SALARIES_BY_ROLE.find(r => r.role === 'Software Engineer')!;

describe('assessOffer', () => {
  it('uses the guide figure for the level itself as the typical salary', () => {
    // The guide's junior Software Engineer figure (A$75k) sits near the QILT
    // IT graduate median (A$73k); a junior/mid midpoint (A$97.5k) would tell
    // most graduates their offer is below market.
    const r = assessOffer({ role: 'Software Engineer', experience: 'junior', offer: 90_000 })!;
    expect(r.median).toBe(se.junior * 1000);
    expect(r.rangeMin).toBe(se.junior * 1000);
    expect(r.rangeMax).toBe(se.mid * 1000);
    expect(assessOffer({ role: 'Software Engineer', experience: 'senior', offer: 90_000 })!.median).toBe(se.senior * 1000);
  });

  it('a graduate offered the guide junior figure gets a fair verdict', () => {
    expect(assessOffer({ role: 'Software Engineer', experience: 'junior', offer: se.junior * 1000 })!.verdict).toBe('fair');
  });

  it('reports where the offer sits in the range, clamped 0-100, not a percentile', () => {
    const low  = assessOffer({ role: 'Software Engineer', experience: 'junior', offer: 10_000 })!;
    const high = assessOffer({ role: 'Software Engineer', experience: 'junior', offer: 900_000 })!;
    expect(low.rangePosition).toBe(0);
    expect(high.rangePosition).toBe(100);
    expect(low).not.toHaveProperty('percentile');
  });

  it('has no company-tier multiplier: the same offer gets the same answer', () => {
    // @ts-expect-error companyTier is no longer an input
    const withTier = assessOffer({ role: 'Software Engineer', experience: 'mid', offer: 110_000, companyTier: 'faang' })!;
    const plain    = assessOffer({ role: 'Software Engineer', experience: 'mid', offer: 110_000 })!;
    expect(withTier.median).toBe(plain.median);
  });

  it('negotiation scripts do not cite data the user does not have', () => {
    for (const offer of [40_000, 70_000, 95_000, 200_000]) {
      const r = assessOffer({ role: 'Software Engineer', experience: 'junior', offer })!;
      expect(r.script).not.toMatch(/ACS/);
      expect(r.script).not.toMatch(/\[[a-z-]+\]/); // every placeholder filled
    }
  });

  it('never suggests a counter below the visa salary floor', () => {
    // 485 grad offered A$72k: 5% above the A$75k guide figure is A$79k,
    // which is still under CSIT A$79,423 and would block 482 sponsorship.
    const r = assessOffer({ role: 'Software Engineer', experience: 'junior', offer: 72_000, visaFloor: 79_423 })!;
    expect(r.counterTarget).toBeGreaterThanOrEqual(79_423);
    expect(r.counterLow).toBeGreaterThanOrEqual(79_423);
    expect(r.script).toContain('$80,000');
  });

  it('explains the visa threshold when it, not the guide, sets the counter', () => {
    const r = assessOffer({ role: 'QA / Test Engineer', experience: 'junior', offer: 62_000, visaFloor: 79_423 })!;
    expect(r.counterReason).toBe('visa-floor');
    expect(r.script).toMatch(/sponsorship/);
    expect(r.script).toMatch(/\$79,423/);
    expect(r.script).not.toMatch(/salary guides/);
  });

  it('keeps the guide-based counter when there is no visa floor', () => {
    const r = assessOffer({ role: 'Software Engineer', experience: 'junior', offer: 72_000 })!;
    expect(r.counterTarget).toBe(79_000);
  });

  it('returns null for an unknown role or empty offer', () => {
    expect(assessOffer({ role: 'Astronaut', experience: 'junior', offer: 90_000 })).toBeNull();
    expect(assessOffer({ role: 'Software Engineer', experience: 'junior', offer: 0 })).toBeNull();
  });
});

describe('annual offer input', () => {
  it('preserves cents on pasted Australian salaries', () => {
    expect(parseAnnualOffer('$72,000.00')).toBe(72000);
    expect(parseAnnualOffer('AUD 72000.5')).toBe(72000.5);
    expect(parseAnnualOffer('72000')).toBe(72000);
  });
  it('rejects ambiguous amounts instead of joining digits', () => {
    for (const raw of ['-72000', '72k', '72,00', '72.000.00', '72000 + 12%']) {
      expect(parseAnnualOffer(raw)).toBe(0);
    }
  });
});

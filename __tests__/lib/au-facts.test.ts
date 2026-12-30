import { describe, it, expect } from 'vitest';
import { AU_FACTS, AU_RULES, CHARGE_482, CHARGE_485, CSIT, ONSHORE_CHARGE, SSIT, SUPER_GUARANTEE, audLabel, expiredFacts, financialYearLabel, formatSuperRate, longDate } from '@/lib/au-facts';

describe('AU facts — 2026–27 values', () => {
  // Home Affairs "Salary requirements to nominate a worker": nominations lodged
  // 1 July 2026 – 30 June 2027 (Migration Amendment Regulations 2026, F2026L00874).
  it('CSIT is A$79,423 for 2026–27', () => {
    expect(CSIT.value).toBe(79_423);
    expect(CSIT.validFrom).toBe('2026-07-01');
    expect(CSIT.validUntil).toBe('2027-06-30');
  });

  it('SSIT is A$146,576 for 2026–27', () => {
    expect(SSIT.value).toBe(146_576);
    expect(SSIT.validUntil).toBe('2027-06-30');
  });

  // Superannuation Guarantee reached its legislated 12% on 1 July 2025.
  it('super guarantee is 12% and formats as "12%"', () => {
    expect(SUPER_GUARANTEE.value).toBe(0.12);
    expect(formatSuperRate()).toBe('12%');
  });

  // Migration Regulations 1994, compilation 296 (16 December 2026), Schedule 1.
  it('485 and 482 charges match items 1229(2)(a)(iv) and 1240(2)(a)(iii)', () => {
    expect([CHARGE_485.value, CHARGE_485.adult, CHARGE_485.child]).toEqual([5_750, 2_875, 1_450]);
    expect([CHARGE_482.value, CHARGE_482.adult, CHARGE_482.child]).toEqual([4_015, 4_015, 1_005]);
  });

  // F2026L01607, applications made on or after 28 November 2026.
  it('the onshore charge is A$1,500 from 28 November 2026', () => {
    expect(ONSHORE_CHARGE.value).toBe(1_500);
    expect(ONSHORE_CHARGE.validFrom).toBe('2026-11-28');
  });

  it('every fact and rule names an official source and the date it was checked', () => {
    for (const fact of [...AU_FACTS, ...AU_RULES]) {
      expect(fact.source).toMatch(/^https:\/\//);
      expect(fact.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('labels', () => {
  it('formats a dollar fact as A$ with thousands separators', () => {
    expect(audLabel(CSIT)).toBe('A$79,423');
  });

  it('formats the financial year a fact applies to', () => {
    expect(financialYearLabel(CSIT)).toBe('2026–27');
  });

  it('formats an ISO date as an Australian long date', () => {
    expect(longDate('2026-10-15')).toBe('15 October 2026');
    expect(longDate('2026-07-01')).toBe('1 July 2026');
  });
});

describe('expiredFacts', () => {
  it('reports nothing on the last valid day', () => {
    expect(expiredFacts(new Date('2027-06-30T12:00:00Z'))).toEqual([]);
  });

  it('reports the thresholds the day after they lapse', () => {
    const names = expiredFacts(new Date('2027-07-01T12:00:00Z')).map(f => f.name);
    expect(names).toContain('CSIT');
    expect(names).toContain('SSIT');
    expect(names).toContain('485 application charge');
    expect(names).toContain('482 mandatory skills assessment list');
  });
});

// Freshness gate: fails `npm test` (and so `npm run check` and the deploy
// job) once any fact is past its validity date. To fix, look up the new
// figure at the fact's source and update lib/au-facts.ts. Do not move the
// date without checking the source.
describe('freshness gate', () => {
  it('no AU fact is past its validUntil date', () => {
    const stale = expiredFacts(new Date()).map(f => `${f.name} (valid until ${f.validUntil}, source ${f.source})`);
    expect(stale, `Stale facts in lib/au-facts.ts: ${stale.join('; ')}`).toEqual([]);
  });
});

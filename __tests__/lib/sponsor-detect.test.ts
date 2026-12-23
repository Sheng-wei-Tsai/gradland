import { describe, it, expect } from 'vitest';
import { deniesSponsorship, detectSponsorSignal, resolveSponsorSignal } from '@/lib/sponsor-detect';

describe('detectSponsorSignal', () => {
  it('returns false for null', () => {
    expect(detectSponsorSignal(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    expect(detectSponsorSignal(undefined)).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(detectSponsorSignal('')).toBe(false);
  });

  it('returns false when no pattern matches', () => {
    expect(detectSponsorSignal('Competitive salary and great team culture')).toBe(false);
  });

  it('returns true for "will sponsor visa"', () => {
    expect(detectSponsorSignal('We will sponsor visa for the right candidate')).toBe(true);
  });

  it('returns true for "482 visa sponsorship available"', () => {
    expect(detectSponsorSignal('482 visa sponsorship available for eligible candidates')).toBe(true);
  });

  it('returns true for "accredited sponsor"', () => {
    expect(detectSponsorSignal('We are an accredited sponsor and can support your visa')).toBe(true);
  });

  it('returns true for "sponsorship provided"', () => {
    expect(detectSponsorSignal('Sponsorship provided for outstanding applicants')).toBe(true);
  });

  it('returns false when NEGATIVE overrides a POSITIVE match', () => {
    expect(detectSponsorSignal('No visa sponsorship — must have full Australian work rights')).toBe(false);
  });

  it('returns false for "Australian citizens only"', () => {
    expect(detectSponsorSignal('Australian citizens only. Competitive package offered.')).toBe(false);
  });

  it('returns false for "citizens and permanent residents only"', () => {
    expect(detectSponsorSignal('Citizens and permanent residents only need apply')).toBe(false);
  });

  it('returns false for "cannot sponsor"', () => {
    expect(detectSponsorSignal('Unfortunately we cannot sponsor visa applicants at this time')).toBe(false);
  });

  it('NEGATIVE "no visa sponsorship" overrides any POSITIVE keyword in the same text', () => {
    expect(detectSponsorSignal('482 visa available but no visa sponsorship offered for this role')).toBe(false);
  });
});

// Phrasings taken from real AU job ads. Before the 2026-12 audit every one of
// these was tagged "Sponsors visa", because only fixed word orders such as
// "unable to sponsor" counted as a denial.
describe('detectSponsorSignal — real-world denials', () => {
  const denials = [
    'Visa sponsorship is not available for this role.',
    'We are unable to offer visa sponsorship.',
    'Applicants must have full working rights in Australia. Visa sponsorship not offered.',
    'Candidates requiring visa sponsorship need not apply',
    "We can't provide visa sponsorship for this position.",
    'This role does not offer visa sponsorship.',
    'Sponsorship is unavailable for this role.',
    'We offer visa sponsorship for the right candidate. Must be an Australian citizen to obtain NV1 clearance.',
    'Visa sponsorship available. Applicants must hold a Baseline security clearance.',
    'Visa sponsorship available. Australian citizenship is required for this role.',
  ];
  for (const text of denials) {
    it(`is false for: ${text}`, () => {
      expect(detectSponsorSignal(text)).toBe(false);
    });
  }

  it('ignores an application-form question about sponsorship', () => {
    expect(detectSponsorSignal('Do you require visa sponsorship? Please indicate in your application.')).toBe(false);
  });

  it('still detects an offer of sponsorship alongside unrelated negatives', () => {
    expect(detectSponsorSignal('Visa sponsorship is available. No recruiters please.')).toBe(true);
  });
});

describe('sponsor signals in full ads', () => {
  const partial = "Visa sponsorship: We do sponsor visas! However, we aren't able to successfully sponsor visas for every role and every candidate.";

  it('reads "not for every role" as a qualified offer, not a denial', () => {
    expect(deniesSponsorship(partial)).toBe(false);
    expect(detectSponsorSignal(partial)).toBe(true);
  });

  it('still reads "not for any role" as a denial', () => {
    expect(deniesSponsorship("We aren't able to sponsor visas for this role.")).toBe(true);
  });

  it('ignores executive sponsors and company-sponsored perks', () => {
    expect(deniesSponsorship('Do not wait for the executive sponsor to ask.')).toBe(false);
    expect(detectSponsorSignal('Company-sponsored events.')).toBe(false);
  });
});

describe('resolveSponsorSignal', () => {
  it('is true for a listed sponsor whose ad says nothing about visas', () => {
    expect(resolveSponsorSignal(true, 'Graduate software engineer, Sydney')).toBe(true);
  });

  it('is false for a listed sponsor whose ad says sponsorship is not available', () => {
    expect(resolveSponsorSignal(true, 'Visa sponsorship is not available for this role.')).toBe(false);
  });

  it('is true for an unlisted employer whose ad offers sponsorship', () => {
    expect(resolveSponsorSignal(false, '482 visa sponsorship available')).toBe(true);
  });

  it('is false for an unlisted employer with no mention of visas', () => {
    expect(resolveSponsorSignal(undefined, 'Graduate software engineer, Sydney')).toBe(false);
  });
});

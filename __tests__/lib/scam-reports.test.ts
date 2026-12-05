import { describe, it, expect } from 'vitest';
import { isFreeEmailDomain, normalizeEmail, parseScamReport } from '@/lib/scam-reports';

const VALID = {
  sender_email: '  Mark.Recruiter@Gmail.com ',
  description:  'Asked me to pay for a visa check before the interview.',
  red_flags:    ['upfront_payment'],
  channel:      'email',
};

describe('normalizeEmail', () => {
  it('trims and lower-cases', () => {
    expect(normalizeEmail('  A.B@Example.COM ')).toBe('a.b@example.com');
  });
  it.each(['', 'no-at-sign', 'a@b', 'two@@at.com', 'spa ce@x.com', 42, null])('rejects %p', v => {
    expect(normalizeEmail(v)).toBeNull();
  });
});

describe('isFreeEmailDomain', () => {
  it('detects webmail domains', () => {
    expect(isFreeEmailDomain('x@gmail.com')).toBe(true);
    expect(isFreeEmailDomain('x@hays.com.au')).toBe(false);
  });
});

describe('parseScamReport', () => {
  it('normalises the email and adds the free-email flag automatically', () => {
    const r = parseScamReport(VALID);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sender_email).toBe('mark.recruiter@gmail.com');
    expect(r.value.red_flags).toEqual(['upfront_payment', 'free_email']);
    expect(r.value.sender_name).toBeNull();
  });

  it('rejects unknown red flags and channels', () => {
    expect(parseScamReport({ ...VALID, red_flags: ['made_up'] }).ok).toBe(false);
    expect(parseScamReport({ ...VALID, channel: 'carrier-pigeon' }).ok).toBe(false);
  });

  it('requires a meaningful description', () => {
    expect(parseScamReport({ ...VALID, description: 'scam' }).ok).toBe(false);
  });

  it('dedupes flags, strips control characters and truncates long text', () => {
    const r = parseScamReport({
      ...VALID,
      red_flags:       ['no_company', 'no_company'],
      claimed_company: 'Acme\u0000 Corp' + 'x'.repeat(300),
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.red_flags).toEqual(['no_company', 'free_email']);
    expect(r.value.claimed_company).not.toContain('\u0000');
    expect(r.value.claimed_company!.length).toBe(120);
  });

  it('rejects a missing body', () => {
    expect(parseScamReport(null)).toEqual({ ok: false, error: 'Invalid request body' });
  });
});

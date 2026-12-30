import { describe, it, expect } from 'vitest';
import { getNextAction } from '@/components/PersonalisedHero';
import type { DashboardSummary } from '@/app/api/dashboard/summary/route';

const base: DashboardSummary = {
  onboardingCompleted: true,
  onboardingRole: 'backend',
  onboardingVisaStatus: '485',
  onboardingJobStage: 'searching',
  onboardingAnzsco: null,
  onboardingExperienceYrs: null,
  visaStep: null,
  reviewDue: null,
  resumeStaleDays: null,
  applicationCount: 0,
  interviewCount: 0,
  confirmedApplicationCount: 0,
  unconfirmedApplicationCount: 0,
  everInterviewCount: 0,
  offerCount: 0,
  acceptedCount: 0,
  startedCount: 0,
};

describe('getNextAction', () => {
  it('keeps interview prep first when a current interview is recorded', () => {
    const next = getNextAction({ ...base, interviewCount: 1 });
    expect(next.title).toMatch(/Interview lined up/);
  });

  it('asks the user to confirm unconfirmed rows before treating them as submissions', () => {
    const next = getNextAction({ ...base, unconfirmedApplicationCount: 2 });
    expect(next.title).toBe('Confirm submitted applications');
  });

  it('puts applications before profile setup, and finding jobs before study', () => {
    const busy = { ...base, onboardingCompleted: false, unconfirmedApplicationCount: 1 };
    expect(getNextAction(busy)).toMatchObject({ title: 'Confirm submitted applications', href: '/dashboard?tab=applications' });
    expect(getNextAction({ ...base, onboardingCompleted: false }).title).toBe('Complete your profile');
    expect(getNextAction({ ...base, resumeStaleDays: 40, reviewDue: { skillId: 'css', pathId: 'frontend' } }).title).toBe('Find matching jobs');
  });

  it('lets the user correct a blocker that is not theirs', () => {
    const next = getNextAction({ ...base, interviewCount: 1, unconfirmedApplicationCount: 1 }, 'Interview lined up — prep with Alex');
    expect(next.title).toBe('Confirm submitted applications');
  });
});

import { describe, it, expect } from 'vitest';
import {
  applicationStats,
  confirmWrite,
  networkHrefForJob,
  normaliseApplication,
  shouldKeepCurrentStatus,
  shouldRecordOnApplyClick,
  stagePatch,
  type ApplicationRow,
} from '@/lib/jobs/applications';

const base: ApplicationRow = {
  id: 'a1',
  job_id: 'job-1',
  title: 'Junior Data Engineer',
  company: 'Example Co',
  url: 'https://example.com/job',
  status: 'applied',
  applied_at: '2026-12-01T00:00:00Z',
};

describe('job applications', () => {
  it('never records a submission from an apply-link click', () => {
    expect(shouldRecordOnApplyClick()).toBe(false);
  });

  it('marks legacy rows as unconfirmed and does not invent an interview from an offer', () => {
    const offer = normaliseApplication({ ...base, status: 'offer' });
    expect(offer.legacyUnconfirmed).toBe(true);
    expect(offer.everOffered).toBe(true);
    expect(offer.everInterviewed).toBe(false);
    expect(offer.interviewRecorded).toBe(false);
  });

  it('keeps a recorded interview after the current stage moves to offer or rejected', () => {
    const afterOffer = normaliseApplication({
      ...base, status: 'offer', confirmed: true, ever_interviewed: true, interview_at: '2026-12-10T00:00:00Z',
    });
    expect(afterOffer.status).toBe('offer');
    expect(afterOffer.everInterviewed).toBe(true);

    const afterReject = normaliseApplication({
      ...base, status: 'rejected', confirmed: true, ever_interviewed: true, interview_at: '2026-12-10T00:00:00Z',
    });
    expect(afterReject.everInterviewed).toBe(true);
    expect(applicationStats([afterOffer, afterReject]).everInterviewed).toBe(2);
  });

  it('does not overwrite interview or offer when the apply link is confirmed again', () => {
    expect(shouldKeepCurrentStatus('interview', 'applied')).toBe(true);
    expect(shouldKeepCurrentStatus('offer', 'applied')).toBe(true);
    const existing = normaliseApplication({ ...base, status: 'interview', confirmed: true });
    expect(confirmWrite(existing, '2026-12-12T00:00:00Z').action).toBe('noop');
  });

  it('records accepted and started separately from offer', () => {
    const current = normaliseApplication({ ...base, status: 'offer', confirmed: true, ever_offered: true });
    const accepted = stagePatch(current, 'accepted', '2026-12-15T00:00:00Z');
    expect(accepted).toMatchObject({ status: 'accepted', ever_accepted: true, ever_offered: true });
    expect(accepted.ever_interviewed).toBeUndefined();
    const started = stagePatch({ ...current, status: 'accepted', everAccepted: true }, 'started', '2026-12-20T00:00:00Z');
    expect(started).toMatchObject({ status: 'started', ever_started: true });
  });

  it('builds a network link from the job id only', () => {
    expect(networkHrefForJob('job-1')).toBe('/network?job=job-1');
  });
});

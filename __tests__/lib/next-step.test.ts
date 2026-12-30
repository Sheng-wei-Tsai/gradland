import { describe, expect, it } from 'vitest';
import { nextJobStep, sortForTracker } from '@/lib/jobs/next-step';
import { normaliseApplication, type ApplicationRow } from '@/lib/jobs/applications';

const NOW = Date.parse('2026-12-23T00:00:00Z');
const app = (over: Partial<ApplicationRow>) => normaliseApplication({
  id: over.job_id ?? 'a', job_id: 'j1', title: 'Backend developer', company: 'Canva', url: 'https://example.com',
  status: 'applied', applied_at: '2026-12-20T00:00:00Z', confirmed: true, ...over,
});

describe('nextJobStep', () => {
  it('goes from the most urgent step to the first one', () => {
    const interview = app({ status: 'interview', company: 'Atlassian' });
    const offer = app({ status: 'offer', company: 'Xero' });
    const unconfirmed = app({ confirmed: false });
    const quiet = app({ applied_at: '2026-12-01T00:00:00Z', company: 'Optus' });

    expect(nextJobStep([quiet, unconfirmed, offer, interview], ['s'], NOW)).toMatchObject({ title: 'Prepare for your interview at Atlassian', href: '/interview-prep/junior-backend' });
    expect(nextJobStep([quiet, unconfirmed, offer], ['s'], NOW)).toMatchObject({ title: 'Decide on your offer from Xero', href: '/au-insights?tab=salary' });
    expect(nextJobStep([quiet, unconfirmed], ['s'], NOW)).toMatchObject({ title: 'Did you submit this application?', tab: 'applications' });
    expect(nextJobStep([quiet], ['s'], NOW)).toMatchObject({ title: 'Follow up with Optus', tab: 'applications' });
    expect(nextJobStep([app({})], ['s'], NOW)).toMatchObject({ title: 'Apply for the job you saved', tab: 'saved' });
    expect(nextJobStep([], [], NOW)).toMatchObject({ href: '/jobs' });
  });

  it('waits 14 days since the last recorded change, not since applying', () => {
    const old = '2026-11-01T00:00:00Z';
    expect(nextJobStep([app({ applied_at: old, updated_at: '2026-12-15T00:00:00Z' })], [], NOW).href).toBe('/jobs');
    expect(nextJobStep([app({ applied_at: old, updated_at: '2026-12-09T00:00:00Z' })], [], NOW).body).toMatch(/for 14 days/);
  });

  it('does not nag about closed applications or saved jobs already tracked', () => {
    const closed = app({ status: 'rejected', applied_at: '2026-10-01T00:00:00Z' });
    expect(nextJobStep([closed], ['j1'], NOW).href).toBe('/jobs');
  });
});

it('sortForTracker lists live stages first and keeps the given order inside a stage', () => {
  const rows = [['r', 'rejected'], ['a1', 'applied'], ['i', 'interview'], ['a2', 'applied'], ['o', 'offer']]
    .map(([job_id, status]) => app({ job_id, status }));
  expect(sortForTracker(rows).map(r => r.id)).toEqual(['i', 'o', 'a1', 'a2', 'r']);
});

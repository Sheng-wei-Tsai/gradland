import { describe, it, expect } from 'vitest';
import { estimateWeeksRemaining, estimateGrantDate, type StepsMap } from '@/lib/visa-tracker';

describe('visa tracker calculations', () => {
  it('sums remaining weeks only for uncompleted steps even when completed out of order', () => {
    const steps: StepsMap = {
      '1': { status: 'in_progress', docs: [], notes: '' }, // 10w
      '2': { status: 'completed',   docs: [], notes: '' }, // 4w (done)
      '3': { status: 'not_started', docs: [], notes: '' }, // 8w
      '4': { status: 'not_started', docs: [], notes: '' }, // 0w
      '5': { status: 'not_started', docs: [], notes: '' }, // 3w
      '6': { status: 'not_started', docs: [], notes: '' }, // 12w
    };
    expect(estimateWeeksRemaining(steps)).toBe(33);
  });

  it('returns 0 weeks when all 6 steps are completed', () => {
    const done: StepsMap = Object.fromEntries(
      ['1', '2', '3', '4', '5', '6'].map(k => [k, { status: 'completed', docs: [], notes: '' }]),
    );
    expect(estimateWeeksRemaining(done)).toBe(0);
  });

  it('anchors est. grant date to today when journey started in the past', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    // Started 6 months ago with 8 weeks left → should be ~Jan 2027, NOT Aug 2026
    const est = estimateGrantDate('2026-06-01', 8, now);
    expect(est).toBe('Jan 2027');
  });

  it('anchors est. grant date to a future start date when not yet started', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const est = estimateGrantDate('2027-03-01', 12, now);
    expect(est).toBe('May 2027');
  });

  it('returns Done! when 0 weeks remain and null when start date is empty or invalid', () => {
    expect(estimateGrantDate('2026-06-01', 0, new Date('2026-12-01T00:00:00Z'))).toBe('Done!');
    expect(estimateGrantDate('', 10)).toBeNull();
    expect(estimateGrantDate('not-a-date', 10)).toBeNull();
  });
});

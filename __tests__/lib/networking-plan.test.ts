import { describe, it, expect } from 'vitest';
import {
  NETWORKING_TASK_IDS,
  networkingProgress,
  parseNetworkingChecklist,
} from '@/lib/networking-plan';

describe('networkingProgress', () => {
  it('uses the live task list and ignores stale ids', () => {
    expect(NETWORKING_TASK_IDS).toHaveLength(21);
    const stale = [...NETWORKING_TASK_IDS, 'old-task', 'w1t1'];
    const progress = networkingProgress(stale);
    expect(progress.completed).toBe(21);
    expect(progress.total).toBe(21);
    expect(progress.pct).toBe(100);
  });

  it('does not divide by 22', () => {
    const progress = networkingProgress(NETWORKING_TASK_IDS);
    expect(progress.pct).toBe(100);
    expect(Math.round((21 / 22) * 100)).toBe(95);
  });

  it('parses stored checklist ids safely', () => {
    expect(parseNetworkingChecklist('["w1t1","nope"]')).toEqual(['w1t1', 'nope']);
    expect(parseNetworkingChecklist('not-json')).toEqual([]);
  });
});

import { describe, it, expect } from 'vitest';
import * as data from '@/app/au-insights/data/job-market';

describe('job market data', () => {
  it('has no per-university graduate table without a published source', () => {
    expect('GRAD_BY_UNI' in data).toBe(false);
  });
});

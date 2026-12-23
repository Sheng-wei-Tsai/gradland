import { describe, it, expect } from 'vitest';
import * as data from '@/app/au-insights/data/job-market';

describe('job market data', () => {
  it('has no per-university graduate table without a published source', () => {
    expect('GRAD_BY_UNI' in data).toBe(false);
  });

  it('does not publish a mixed-base or estimated vacancy index', () => {
    expect(data.IVI_QUARTERLY).toEqual([]);
    expect(data.IVI_BY_STATE).toEqual([]);
    expect(data.IVI_BASE_NOTE).toMatch(/base years/i);
  });

  it('uses QILT 2025 international computing full-time rates', () => {
    const rates = data.GRAD_BY_FIELD.map(row => row.rate);
    expect(rates).toEqual([42.2, 65.3, 44.4, 81.5]);
    expect(data.GRAD_EMPLOYMENT).toEqual([]);
  });
});

import { describe, it, expect } from 'vitest';
import { expiredSources } from '@/lib/au-facts';
import { ICT_JOB_ADS as series, latestICTMonth, adCount, TECH_JOB_ADS_2026 } from '@/lib/au-tech-landscape';

describe('JSA Internet Vacancy Index, national ICT professionals', () => {
  it('uses consecutive months from one seasonally adjusted release, not the earlier ACS snapshot', () => {
    expect(series.publisher).toBe('Jobs and Skills Australia');
    expect(series.source).toMatch(/^https:\/\/www\.jobsandskills\.gov\.au\/.*anzsco2_occupations_states_and_territories.*\.xlsx$/);
    expect(series.published).toBe('2026-12-16');
    expect(series.verifiedAt).toBe('2026-12-24');
    expect(series.months).toHaveLength(35);
    series.months.forEach(({ observed, onlineAds }, i) => {
      expect(observed).toBe(new Date(Date.UTC(2024, i, 1)).toISOString().slice(0, 7));
      expect(onlineAds).toBeGreaterThan(0);
      expect(Number.isFinite(onlineAds)).toBe(true);
    });
    expect(series.months[0].onlineAds).toBe(8177.452);
    expect(series.months[22].onlineAds).toBe(6305.05);
    expect(series.months[33].onlineAds).toBe(5778.05);
    expect(TECH_JOB_ADS_2026.onlineAds).toBe(5743);
    expect(latestICTMonth).toEqual({ observed: '2026-11', onlineAds: 5958.68 });
    expect(adCount(latestICTMonth.onlineAds)).toBe('5,959');
  });

  it('expires after the review day in Sydney, including during daylight saving', () => {
    expect(expiredSources([series], new Date('2027-01-27T12:59:59Z'))).toEqual([]);
    expect(expiredSources([series], new Date('2027-01-27T13:00:00Z'))).toEqual([series]);
  });

  it('requires a new review when the next IVI release is due', () => {
    expect(expiredSources([series], new Date()), 'Check the new JSA workbook and update the release and review dates').toEqual([]);
  });
});

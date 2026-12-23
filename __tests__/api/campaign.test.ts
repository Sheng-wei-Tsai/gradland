import { describe, expect, it } from 'vitest';
import { campaignLabel, campaignTag, tallyCampaigns } from '@/app/api/track/campaign';

describe('campaignTag', () => {
  it('combines source and campaign in one value', () => {
    expect(campaignTag('Reddit', 'Launch Jan')).toBe('utm:reddit/launch-jan');
    expect(campaignTag('linkedin', undefined)).toBe('utm:linkedin');
  });
  it('ignores a missing or unusable source', () => {
    for (const source of [undefined, null, '', 42, {}, '小紅書', '///']) expect(campaignTag(source, 'launch')).toBeNull();
  });
  it('limits length and characters', () => {
    expect(campaignTag('a'.repeat(500), 'b'.repeat(500))).toBe(`utm:${'a'.repeat(40)}/${'b'.repeat(60)}`);
    expect(campaignTag('x/<script>', 'a%_b')).toBe('utm:x-script/a-_b');
  });
});

it('labels campaigns and leaves ordinary referrers alone', () => {
  expect(campaignLabel('utm:reddit/launch')).toBe('reddit · launch');
  expect(campaignLabel('https://www.reddit.com')).toBe('https://www.reddit.com');
});

it('counts visits, not page views, and which pages each visit reached', () => {
  const row = (referrer: string, session_id: string, path: string) => ({ referrer, session_id, path });
  expect(tallyCampaigns([
    row('utm:linkedin', 'c', '/jobs-guide'),
    row('utm:reddit/launch', 'a', '/jobs'), row('utm:reddit/launch', 'a', '/jobs/1'), row('utm:reddit/launch', 'a', '/dashboard'),
    row('utm:reddit/launch', 'b', '/login'),
  ])).toEqual([
    { label: 'reddit · launch', visits: 2, jobs: 1, signIn: 1, dashboard: 1 },
    { label: 'linkedin', visits: 1, jobs: 0, signIn: 0, dashboard: 0 },
  ]);
});

import { describe, expect, it } from 'vitest';
import {
  channelOf, emptyRow, groupChannels, isAccountFromTouch, isMissingSchema, parseTouch, percent, sumRows, tallyVisits, touchValue,
} from '@/lib/attribution';

describe('channelOf', () => {
  it.each([
    ['utm:reddit/oce-jan', 'Reddit', 'oce-jan'],
    ['https://www.reddit.com', 'Reddit', 'www.reddit.com'],
    ['android-app://com.reddit.frontpage', 'Reddit', 'com.reddit.frontpage'],
    ['utm:xiaohongshu/jan', 'Xiaohongshu (小紅書)', 'jan'],
    ['utm:xhs', 'Xiaohongshu (小紅書)', 'No campaign name'],
    ['https://www.xiaohongshu.com', 'Xiaohongshu (小紅書)', 'www.xiaohongshu.com'],
    ['utm:linkedin/en-jan', 'LinkedIn', 'en-jan'],
    ['https://lnkd.in', 'LinkedIn', 'lnkd.in'],
    ['https://www.google.com.au', 'Organic search', 'www.google.com.au'],
    ['https://au.search.yahoo.com', 'Organic search', 'au.search.yahoo.com'],
    ['https://mail.google.com', 'mail.google.com', 'mail.google.com'],
    ['utm:club/qut', 'University clubs', 'qut'],
    ['utm:newsletter/week-1', 'newsletter', 'week-1'],
    ['https://notreddit.com', 'notreddit.com', 'notreddit.com'],
    ['https://google.evil.example', 'google.evil.example', 'google.evil.example'],
    [null, 'Direct or unknown', 'Direct or unknown'],
    ['(other)', 'Other sources', 'Other sources'],
  ])('%s is %s', (tag, channel, source) => {
    expect(channelOf(tag)).toEqual({ channel, source });
  });
});

describe('groupChannels', () => {
  const row = (tag: string | null, visits: number, more = {}) => ({ ...emptyRow(tag), visits, ...more });

  it('adds up campaigns within a channel, largest first', () => {
    const groups = groupChannels([
      row('utm:reddit/a', 3, { signups: 1, saves: 2 }), row(null, 9, { signups: 0, saves: 0 }), row('utm:reddit/b', 8, { signups: 2, saves: 5 }),
    ]);
    expect(groups.map(g => [g.name, g.total.visits, g.total.signups, g.total.saves])).toEqual([['Reddit', 11, 3, 7], ['Direct or unknown', 9, 0, 0]]);
    expect(groups[0].sources.map(s => [s.name, s.visits])).toEqual([['b', 8], ['a', 3]]);
  });

  it('keeps "not measured" distinct from zero', () => {
    expect(sumRows([row('utm:x', 1), row('utm:y', 2)])).toMatchObject({ visits: 3, signups: null, confirmed: null });
  });
});

it('shows percentages only from 30, and never for unmeasured counts', () => {
  expect(percent(15, 30)).toBe('50%');
  expect(percent(1, 300)).toBe('0.3%');
  expect(percent(0, 300)).toBe('0%');
  expect(percent(15, 29)).toBeNull();
  expect(percent(null, 300)).toBeNull();
});

it('counts each visit once, under the source it started from', () => {
  const view = (session_id: string, path: string, referrer: string | null, at: number) =>
    ({ session_id, path, referrer, created_at: new Date(at).toISOString() });
  const rows = tallyVisits([
    view('a', '/dashboard', 'https://github.com', 3000), view('a', '/jobs/1', 'utm:reddit/launch', 2000), view('a', '/', 'utm:reddit/launch', 1000),
    view('b', '/jobs-guide', null, 1000),
  ]);
  expect(rows).toEqual([
    { ...emptyRow('utm:reddit/launch'), visits: 1, jobs: 1 },
    { ...emptyRow(null), visits: 1, jobs: 0 },
  ]);
});

describe('source cookie', () => {
  const at = Date.parse('2026-12-24T00:00:00Z');
  it('round-trips a tag and Direct', () => {
    expect(parseTouch(touchValue('utm:reddit/launch', at))).toEqual({ tag: 'utm:reddit/launch', at });
    expect(parseTouch(touchValue(null, at))).toEqual({ tag: null, at });
  });
  it.each([undefined, '', 'x', '12.utm:a', 'NaN.utm:a', `${at}.<script>`, `${at}.utm:${'a'.repeat(300)}`, `${at}.javascript:alert(1)`])('rejects %s', v => {
    expect(parseTouch(v)).toBeNull();
  });
  it('credits an account only when the visit came first, within 30 days', () => {
    const day = 86_400_000;
    const touch = { tag: 'utm:reddit', at };
    expect(isAccountFromTouch(touch, new Date(at + 60_000).toISOString())).toBe(true);
    expect(isAccountFromTouch(touch, new Date(at + 29 * day).toISOString())).toBe(true);
    expect(isAccountFromTouch(touch, new Date(at + 31 * day).toISOString())).toBe(false);
    // An existing member who later opens a campaign link.
    expect(isAccountFromTouch(touch, new Date(at - 60_000).toISOString())).toBe(false);
    expect(isAccountFromTouch(touch, undefined)).toBe(false);
  });
});

it('recognises a migration that has not been applied', () => {
  for (const code of ['PGRST202', 'PGRST204', 'PGRST205', '42P01', '42703']) expect(isMissingSchema({ code })).toBe(true);
  for (const e of [null, undefined, {}, { code: '57014' }, { code: '42501' }]) expect(isMissingSchema(e)).toBe(false);
});

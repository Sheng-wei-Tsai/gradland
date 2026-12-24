import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'fs';
import AdminPage from '@/app/admin/page';
import { emptyRow, type AttributionReport, type Counts } from '@/lib/attribution';

vi.mock('@/components/AdminGuard', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));

const zero: Counts = { visits: 0, jobs: 0, applyVisits: 0, applyClicks: 0, signups: 0, savers: 0, saves: 0, applicants: 0, confirmed: 0, unconfirmed: 0 };
const report = (over: Partial<AttributionReport> = {}): AttributionReport => ({
  days: 30, pending: [], truncated: false, signupsSince: '2026-12-25T00:00:00Z', clicksSince: '2026-12-25T00:00:00Z',
  rows: [
    { tag: 'utm:reddit/oce-jan', ...zero, visits: 100, jobs: 60, applyVisits: 10, applyClicks: 14, signups: 5, savers: 3, saves: 12, applicants: 2, confirmed: 4, unconfirmed: 1 },
    { tag: 'utm:reddit/ausvisa-jan', ...zero, visits: 20, jobs: 5, signups: 1 },
    { tag: 'utm:xiaohongshu/jan', ...zero, visits: 12, jobs: 6, signups: 2 },
    { tag: null, ...zero, visits: 50, jobs: 10, signups: 1 },
  ],
  unlinked: { ...zero, signups: 7, savers: 1, saves: 2 },
  earlier: { savers: 4, saves: 9, applicants: 1, confirmed: 3 },
  ...over,
});
const stats = {
  recentUsers: [], recentComments: [],
  stats: {
    days: 30, visits: { sessions: 182, views: 400, previousSessions: 91, trackingSince: '2026-12-01T00:00:00Z' },
    members: { total: 50, new: 16, previousNew: 8, active: 9, onboarded: 1, paid: 1, deleted: 0 },
    daily: [{ date: '2026-12-24', sessions: 1, views: 1, signups: 1 }], topPages: [], referrers: [{ label: 'utm:reddit/oce-jan', count: 3 }], countries: [], devices: [], usage: [],
    health: { liveJobs: 1, jobsUpdatedAt: null, errors: 0, pendingReports: 0 },
  },
};

const fetchMock = vi.fn();
let channels: () => Response;
beforeEach(() => {
  channels = () => Response.json(report());
  fetchMock.mockReset().mockImplementation(async (url: string) => url.startsWith('/api/admin/attribution') ? channels() : Response.json(stats));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const show = async () => { render(<AdminPage />); return screen.findByRole('table', { name: /by channel/i }); };
const cells = (table: HTMLElement, name: RegExp) =>
  within(within(table).getByRole('rowheader', { name }).closest('tr')!).getAllByRole('cell').map(c => c.textContent);
const tile = (name: string) => screen.getByText(name, { selector: 'dt' }).closest('div')!.textContent;

describe('channel overview on /admin', () => {
  it('compares channels, with campaigns under each one', async () => {
    const table = await show();
    expect(within(table).getAllByRole('columnheader').map(h => h.textContent)).toEqual([
      'Channel', 'Visits', 'Viewed jobs', 'New sign-ups', 'Saved jobs', 'Apply clicks', 'Confirmed applications', 'Visits that became sign-ups',
    ]);
    expect(cells(table, /^Reddit$/)).toEqual(['120', '6554% of visits', '6', '123 members', '1410 visits', '42 members', '5%']);
    expect(cells(table, /^oce-jan$/)[0]).toBe('100');
    expect(within(table).getAllByRole('rowheader').map(h => h.textContent)).toEqual([
      'Reddit', 'oce-jan', 'ausvisa-jan', 'Direct or unknown', 'Xiaohongshu (小紅書)', 'jan', 'No source recorded',
    ]);
  });

  it('gives no percentage below 30 visits', async () => {
    const row = cells(await show(), /^Xiaohongshu/);
    expect(row[1]).toBe('6');
    expect(row.at(-1)).toBe('Under 30 visits');
  });

  it('counts sign-ups with no source, and keeps earlier members’ activity separate', async () => {
    const table = await show();
    expect(cells(table, /No source recorded/)).toEqual(['–', '–', '7', '21 member', '–', '0', '–']);
    expect(tile('New sign-ups')).toMatch(/^New sign-ups16/);
    expect(screen.getByText(/joined before this period saved 9 jobs and confirmed 3 applications/)).toBeTruthy();
  });

  it('keeps apply clicks apart from confirmed and unconfirmed applications', async () => {
    await show();
    expect(tile('Apply clicks')).toMatch(/^Apply clicks14/);
    expect(tile('Confirmed applications')).toMatch(/^Confirmed applications4/);
    expect(tile('Confirmed applications')).toMatch(/1 older record isn’t confirmed/);
  });

  it('shows the funnel for one channel at a time', async () => {
    await show();
    const step = (name: RegExp) => within(screen.getByRole('region', { name: /funnel/i })).getByText(name).closest('li')!.textContent;
    expect(step(/^Visited/)).toMatch(/182/);
    fireEvent.change(screen.getByLabelText('Channel'), { target: { value: 'Reddit' } });
    expect(step(/^Visited/)).toMatch(/120/);
    expect(step(/^Signed up/)).toMatch(/6/);
  });

  it('lets a phone, which starts with channels only, open the campaigns', async () => {
    const table = await show();
    const button = screen.getByRole('button', { name: 'Show campaigns' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(table.className).not.toContain('attr-open');
    fireEvent.click(button);
    expect(screen.getByRole('button', { name: 'Hide campaigns' }).getAttribute('aria-expanded')).toBe('true');
    expect(table.className).toContain('attr-open');
  });

  it('reloads for 7, 30 and 90 days', async () => {
    await show();
    fireEvent.click(screen.getByRole('button', { name: '90 days' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/attribution?days=90'));
  });
});

describe('before the migrations are applied', () => {
  it('names them, and still compares visits by channel', async () => {
    const { tag: _tag, ...none } = emptyRow(null);
    channels = () => Response.json(report({
      pending: ['043', '044', '045'], rows: [{ ...emptyRow('utm:reddit/oce-jan'), visits: 40, jobs: 20 }],
      unlinked: { ...none, signups: 6 }, earlier: null, signupsSince: null, clicksSince: null,
    }));
    const table = await show();
    const notice = screen.getByRole('note').textContent!;
    for (const file of ['043_job_outcomes.sql', '044_network_career_help.sql', '045_campaign_attribution.sql']) expect(notice).toContain(file);
    expect(cells(table, /^Reddit$/)).toEqual(['40', '2050% of visits', '–', '–', '–', '–', '–']);
    expect(tile('New sign-ups')).toMatch(/^New sign-ups6/);
    expect(tile('Saved jobs')).toMatch(/^Saved jobsNot tracked yet/);
  });

  it('with only 043 missing, holds back confirmed applications alone', async () => {
    const noConfirm = <T extends object>(c: T) => ({ ...c, applicants: null, confirmed: null });
    channels = () => { const r = report(); return Response.json({ ...r, pending: ['043'], rows: r.rows.map(noConfirm), unlinked: noConfirm(r.unlinked!), earlier: noConfirm(r.earlier!) }); };
    const row = cells(await show(), /^Reddit$/);
    expect(row[4]).toBe('1410 visits');
    expect(row[5]).toBe('–');
    expect(screen.getByRole('note').textContent).not.toContain('045');
    expect(tile('Confirmed applications')).toMatch(/Not tracked yet/);
  });
});

describe('empty and error states', () => {
  it('shows a true zero when only the unrelated 044 is missing', async () => {
    channels = () => Response.json(report({ pending: ['044'], rows: [], unlinked: null, earlier: null }));
    render(<AdminPage />);
    await screen.findByText(/No visits or sign-ups/);
    expect(tile('Confirmed applications')).toMatch(/^Confirmed applications0/);
  });

  it('explains how to start when nothing is recorded', async () => {
    channels = () => Response.json(report({ rows: [], unlinked: null, earlier: null }));
    render(<AdminPage />);
    expect(await screen.findByText(/No visits or sign-ups in this period/)).toBeTruthy();
    expect(screen.getByText(/utm_source=reddit/)).toBeTruthy();
  });

  it('offers a retry, without hiding the rest of the page', async () => {
    channels = () => Response.json({ error: 'x' }, { status: 500 });
    render(<AdminPage />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/Couldn’t load channels/);
    expect(await screen.findByText('Total members')).toBeTruthy();
    channels = () => Response.json(report());
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('table', { name: /by channel/i })).toBeTruthy();
  });
});

it('styles use design tokens only', () => {
  const css = readFileSync('app/admin/admin-attribution.css', 'utf8');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  expect(css.match(/@media[^{]+/g)?.map(m => m.trim())).toEqual(['@media (max-width: 640px)']);
});

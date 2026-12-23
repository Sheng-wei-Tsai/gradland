import { render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AnalyticsPage from '@/app/admin/analytics/page';

vi.mock('@/components/AdminGuard', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));
afterEach(() => vi.unstubAllGlobals());

function show(campaigns: unknown) {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({
    overview: { totalViews: 90, uniqueSessions: 50, topDay: { date: '', views: 0 } }, daily: [], campaigns, topPages: [],
    referrers: [{ source: 'utm:reddit/launch', count: 40 }], countries: [], devices: { mobile: 0, tablet: 0, desktop: 0 },
  })));
  render(<AnalyticsPage />);
}

it('compares campaigns, with percentages only from 30 visits', async () => {
  show({ truncated: false, rows: [
    { label: 'reddit · launch', visits: 40, jobs: 20, signIn: 4, dashboard: 2 },
    { label: 'linkedin', visits: 5, jobs: 5, signIn: 1, dashboard: 0 },
  ] });
  const cells = (name: string) => within(screen.getByRole('rowheader', { name }).closest('tr')!).getAllByRole('cell').map(c => c.textContent);
  await screen.findByRole('table');
  expect(cells('reddit · launch')).toEqual(['40', '20 (50%)', '4 (10%)', '2 (5%)']);
  expect(cells('linkedin')).toEqual(['5', '5', '1', '0']);
  expect(screen.queryByText('utm:reddit/launch')).toBeNull();
});

it('says so when there are no campaigns or they failed to load', async () => {
  show({ truncated: false, rows: [] });
  expect(await screen.findByText(/No campaign visits yet/)).toBeTruthy();
  show(null);
  expect((await screen.findByRole('alert')).textContent).toMatch(/Couldn’t load campaign visits/);
});

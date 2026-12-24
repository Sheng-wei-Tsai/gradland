import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AnalyticsPage from '@/app/admin/analytics/page';

vi.mock('@/components/AdminGuard', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));
afterEach(() => vi.unstubAllGlobals());

it('names campaign sources, and sends you to the overview for conversions', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({
    overview: { totalViews: 90, uniqueSessions: 50, topDay: { date: '', views: 0 } }, daily: [], topPages: [],
    referrers: [{ source: 'utm:reddit/launch', count: 40 }], countries: [], devices: { mobile: 0, tablet: 0, desktop: 0 },
  })));
  render(<AnalyticsPage />);
  expect(await screen.findByText('reddit · launch')).toBeTruthy();
  expect(screen.queryByText('utm:reddit/launch')).toBeNull();
  expect(screen.getByRole('link', { name: /sign-ups, saves and applications by channel/i }).getAttribute('href')).toBe('/admin');
});

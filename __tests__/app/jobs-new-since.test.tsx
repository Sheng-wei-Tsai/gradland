import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import JobsPage from '@/app/jobs/page';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock('@/lib/supabase', () => ({ supabase: { from: vi.fn() } }));
vi.mock('@/components/CompanyLogo', () => ({ default: () => null }));

const job = (id: string) => ({
  id, title: `Role ${id}`, company: 'Canva', location: 'Sydney NSW', state: 'NSW', is_remote: false, description: 'x',
  salary: null, salary_min: null, salary_max: null, url: 'https://example.com', posted_at: '2026-12-20T00:00:00Z',
  employment_type: null, seniority: null, work_rights: 'unspecified', sponsor_signal: false, sponsor_confirmed: false,
  primary_source: 'greenhouse', sources: [], publisher: null,
});

let countFails = false;
let echoSince = true;
const lastWeek = new Date(Date.now() - 7 * 86_400_000).toISOString();

beforeEach(() => {
  countFails = false; echoSince = true;
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url.startsWith('/api/jobs/listings')) return { ok: true, json: async () => ({ listings: [] }) };
    const since = new URL(url, 'http://x').searchParams.get('since');
    if (since && countFails) return { ok: false, json: async () => ({}) };
    const jobs = since && echoSince ? [job('new')] : [job('new'), job('old')];
    return { ok: true, json: async () => ({ jobs, total: jobs.length, page: 1, pageSize: 25, hasMore: false, lastUpdated: null, since: echoSince ? since : null }) };
  }));
});
afterEach(() => vi.unstubAllGlobals());

it('tells a returning visitor what was added, and can show only those jobs', async () => {
  localStorage.setItem('jobs-last-visit-v1', JSON.stringify({ previous: null, latest: Date.parse(lastWeek) }));
  render(<JobsPage />);
  expect(await screen.findByText(/^1 added since your last visit on /)).toBeVisible();
  expect(screen.getByText('Role old')).toBeVisible();

  fireEvent.click(screen.getByRole('button', { name: 'Show only these' }));
  await waitFor(() => expect(screen.queryByText('Role old')).toBeNull());
  expect(await screen.findByText('Role new')).toBeVisible();

  fireEvent.click(screen.getByRole('button', { name: 'Show all jobs' }));
  expect(await screen.findByText('Role old')).toBeVisible();
  expect(JSON.parse(localStorage.getItem('jobs-last-visit-v1')!).previous).toBe(Date.parse(lastWeek));
});

it('shows a first-time visitor the past 24 hours', async () => {
  render(<JobsPage />);
  expect(await screen.findByText(/1 added in the past 24 hours/)).toBeVisible();
});

it('keeps the job list and makes no claim when the count fails or was not applied', async () => {
  countFails = true;
  const { unmount } = render(<JobsPage />);
  expect(await screen.findByText('Role old')).toBeVisible();
  expect(screen.queryByText(/added/)).toBeNull();
  unmount();
  countFails = false; echoSince = false;
  render(<JobsPage />);
  expect(await screen.findByText('Role old')).toBeVisible();
  expect(screen.queryByText(/added/)).toBeNull();
});

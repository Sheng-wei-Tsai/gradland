import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';

const { from, reopenOnboarding } = vi.hoisted(() => ({ from: vi.fn(), reopenOnboarding: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({ user: { id: 'user' }, loading: false, reopenOnboarding }),
}));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from,
    auth: { getSession: async () => ({ data: { session: { access_token: 'test' } } }) },
  },
}));

function dashboardData(complete: boolean, error = false) {
  const tables: Record<string, unknown> = {
    saved_jobs: [],
    job_applications: [{ id: '1', title: 'Backend developer', status: 'interview', applied_at: '2026-12-01' }],
    job_alerts: [],
    profiles: { onboarding_completed: complete, onboarding_role: 'backend' },
    resume_analyses: complete ? { id: '1' } : null,
    skill_progress: complete ? { id: '1' } : null,
  };
  from.mockImplementation((table: string) => ({
    select() { return this; },
    eq() { return this; },
    order() { return this; },
    limit() { return this; },
    maybeSingle() { return this; },
    data: tables[table], error,
  }));
}

beforeEach(() => {
  const component = { score: 0, detail: 'No activity' };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      score: 0, bandColor: 'var(--jade)', band: 'Getting started',
      components: { resume: component, skills: component, interview: component, quiz: component },
      boostAction: { label: 'Analyse your resume', href: '/dashboard/resume-analyser', gain: '+8 pts' },
    }),
  }));
});
afterEach(() => vi.unstubAllGlobals());

it('leads with the next step, combines the resume prompts and draws only the track at zero', async () => {
  dashboardData(false);
  render(<DashboardPage />);
  expect(screen.getByRole('status')).toHaveTextContent('Loading dashboard');
  const ring = await screen.findByLabelText('Readiness score: 0');
  expect(ring.querySelectorAll('circle')).toHaveLength(1);
  expect(screen.getAllByRole('heading', { level: 2 })[0]).toHaveTextContent('Get started');
  expect(screen.getByText(/1\/5 complete/)).toBeVisible();
  expect(screen.getAllByText('Analyse your resume')).toHaveLength(1);
  expect(screen.getByText(/Readiness \+8 pts/).closest('a')).toHaveAttribute('href', '/dashboard/resume-analyser');
  fireEvent.click(screen.getByRole('button', { name: 'Edit preferences' }));
  expect(reopenOnboarding).toHaveBeenCalled();
  expect(screen.getByText('DevOps Engineer · Melbourne').closest('a')).toHaveAttribute('href', '/jobs?keywords=devops+engineer');
});

it('leads with results after completion and keeps the score suggestion and role links', async () => {
  dashboardData(true);
  render(<DashboardPage />);
  await screen.findByText(/Boost your score/);
  expect(screen.queryByText('Get started')).toBeNull();
  expect(screen.getAllByRole('heading', { level: 2 })[0]).toHaveTextContent('Job search progress');
  expect(screen.getByText('Interview Prep').closest('a')).toHaveAttribute('href', '/interview-prep/junior-backend');
  const tab = screen.getByRole('button', { name: 'Applications (1)' });
  fireEvent.click(tab);
  expect(tab).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Backend developer')).toBeVisible();
  expect(screen.getByText('Prep for interview')).toHaveAttribute('href', '/interview-prep/junior-backend');
  fireEvent.click(screen.getByRole('button', { name: 'Alerts (0)' }));
  expect(screen.getByText('No saved searches yet')).toBeVisible();
});

it('allows retry after a query failure without reporting empty counts', async () => {
  dashboardData(false, true);
  render(<DashboardPage />);
  await screen.findByRole('alert');
  expect(screen.queryByText('Saved Jobs')).toBeNull();
  dashboardData(false);
  fireEvent.click(screen.getByText('Try again'));
  expect(await screen.findByText('Get started')).toBeVisible();
});

it('keeps the tracker available while retrying the readiness request', async () => {
  dashboardData(true);
  vi.mocked(fetch).mockRejectedValueOnce(new Error('Offline'));
  render(<DashboardPage />);
  expect(await screen.findByRole('alert')).toHaveTextContent('readiness score');
  expect(screen.getByRole('button', { name: 'Saved (0)' })).toBeVisible();
  fireEvent.click(screen.getByText('Try again'));
  expect(await screen.findByLabelText('Readiness score: 0')).toBeVisible();
});

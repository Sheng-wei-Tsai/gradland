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
    job_applications: [{ id: '1', job_id: 'j1', title: 'Backend developer', company: 'Atlassian', url: 'https://example.com/1', status: 'interview', applied_at: '2026-12-01' }],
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

it('leads with the next step and applications, combines the resume prompts and draws only the track at zero', async () => {
  dashboardData(false);
  render(<DashboardPage />);
  expect(screen.getByRole('status')).toHaveTextContent('Loading dashboard');
  const ring = await screen.findByLabelText('Readiness score: 0');
  expect(ring.querySelectorAll('circle')).toHaveLength(1);
  expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
    'Prepare for your interview at Atlassian', 'Your applications', 'Get started', 'Career tools', 'Practice progress',
  ]);
  expect(screen.getByRole('button', { name: 'Applications (1)' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText(/1\/5 complete/)).toBeVisible();
  expect(screen.getAllByText('Analyse your resume')).toHaveLength(1);
  expect(screen.getByText(/Readiness \+8 pts/).closest('a')).toHaveAttribute('href', '/dashboard/resume-analyser');
  fireEvent.click(screen.getByRole('button', { name: 'Edit preferences' }));
  expect(reopenOnboarding).toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Saved (0)' }));
  expect(screen.getByText('DevOps Engineer · Melbourne').closest('a')).toHaveAttribute('href', '/jobs?keywords=devops+engineer');
});

it('leads with results after completion and keeps the score suggestion and role links', async () => {
  dashboardData(true);
  render(<DashboardPage />);
  await screen.findByText(/Practice progress/);
  expect(screen.queryByText('Get started')).toBeNull();
  expect(screen.getByRole('link', { name: /Practise now/ })).toHaveAttribute('href', '/interview-prep/junior-backend');
  expect(screen.getByRole('link', { name: /See new jobs/ })).toHaveAttribute('href', '/jobs');
  expect(screen.getByText('Interview Prep').closest('a')).toHaveAttribute('href', '/interview-prep/junior-backend');
  const tab = screen.getByRole('button', { name: 'Applications (1)' });
  fireEvent.click(tab);
  expect(tab).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Backend developer')).toBeVisible();
  expect(screen.getByText('Prep for interview')).toHaveAttribute('href', '/interview-prep/junior-backend');
  expect(screen.getByText(/Unconfirmed legacy record/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Saved searches (0)' }));
  expect(screen.getByText('No saved searches yet')).toBeVisible();
});

it('allows retry after a query failure without reporting empty counts', async () => {
  dashboardData(false, true);
  render(<DashboardPage />);
  await screen.findByRole('alert');
  expect(screen.queryByText('Your applications')).toBeNull();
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

it('disables tracking for already-tracked saved jobs, maps frontend interview prep, and surfaces alert delete errors', async () => {
  const tables: Record<string, unknown> = {
    saved_jobs: [
      { id: 's1', job_id: 'j1', title: 'React Frontend Engineer', company: 'Canva', location: 'Sydney', salary: null, url: 'https://example.com/1' },
    ],
    job_applications: [
      { id: 'a1', job_id: 'j1', title: 'React Frontend Engineer', company: 'Canva', url: 'https://example.com/1', status: 'interview', applied_at: '2026-12-01', confirmed: true },
    ],
    job_alerts: [
      { id: 'al1', keywords: 'React', location: 'NSW — Sydney', full_time: true, frequency: 'weekly', created_at: '2026-12-01' },
    ],
    profiles: { onboarding_completed: true, onboarding_role: 'frontend' },
    resume_analyses: { id: '1' },
    skill_progress: { id: '1' },
  };
  from.mockImplementation((table: string) => ({
    select() { return this; },
    eq() { return this; },
    order() { return this; },
    limit() { return this; },
    maybeSingle() { return this; },
    data: tables[table], error: null,
  }));

  render(<DashboardPage />);
  fireEvent.click(await screen.findByRole('button', { name: 'Saved (1)' }));
  const trackedBtn = screen.getByRole('button', { name: 'Confirmed ✓' });
  expect(trackedBtn).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: 'Applications (1)' }));
  expect(screen.getByText('Prep for interview')).toHaveAttribute('href', '/interview-prep/junior-frontend');

  vi.mocked(fetch).mockResolvedValueOnce({ ok: false, status: 500 } as Response);
  fireEvent.click(screen.getByRole('button', { name: 'Saved searches (1)' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete alert');
  expect(screen.getByText('React')).toBeVisible();
});

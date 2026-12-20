import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ProfilePage from '@/app/dashboard/profile/page';
import CoverLetterPage from '@/app/cover-letter/page';
import LoginPage from '@/app/login/page';
import VisaTrackerPage from '@/app/dashboard/visa-tracker/page';

const {
  pushMock,
  replaceMock,
  reopenOnboardingMock,
  searchParamsState,
  authState,
} = vi.hoisted(() => ({
  pushMock: vi.fn(),
  replaceMock: vi.fn(),
  reopenOnboardingMock: vi.fn(),
  searchParamsState: { params: new URLSearchParams() },
  authState: {
    user: { id: 'u1', email: 'dev@example.com', created_at: '2026-01-01T00:00:00Z', user_metadata: { full_name: 'Dev User' }, app_metadata: {} } as Record<string, unknown> | null,
    loading: false,
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
  useSearchParams: () => searchParamsState.params,
}));

vi.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({
    user: authState.user,
    loading: authState.loading,
    reopenOnboarding: reopenOnboardingMock,
    signInWithGithub: vi.fn(),
    signInWithEmail: vi.fn().mockResolvedValue({ error: null }),
    signUpWithEmail: vi.fn().mockResolvedValue({ error: null }),
  }),
}));

vi.mock('@/components/ReadinessScore', () => ({
  default: () => <div data-testid="readiness-stub" />,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select() { return this; },
      eq() { return this; },
      order() { return this; },
      limit() { return this; },
      maybeSingle() { return Promise.resolve({ data: null, error: null }); },
      then(resolve: (v: { data: unknown[] }) => void) { return Promise.resolve({ data: [] }).then(resolve); },
    }),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  searchParamsState.params = new URLSearchParams();
  authState.user = { id: 'u1', email: 'dev@example.com', created_at: '2026-01-01T00:00:00Z', user_metadata: { full_name: 'Dev User' }, app_metadata: {} };
  authState.loading = false;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProfilePage member flows', () => {
  it('reopens onboarding modal instead of linking to a broken /onboarding route and surfaces network leave errors', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          role_title: 'Software Engineer',
          visa_type: '485',
          skills: ['TypeScript'],
          city: 'Sydney',
          is_hired: false,
          hired_company: null,
          hired_skills: [],
          hired_message: null,
        }),
      })
      .mockResolvedValueOnce({ ok: false, status: 500 });
    vi.stubGlobal('fetch', fetchMock);

    render(<ProfilePage />);
    const updateBtn = await screen.findByRole('button', { name: /Update career goal & role/i });
    fireEvent.click(updateBtn);
    expect(reopenOnboardingMock).toHaveBeenCalledTimes(1);

    const leaveBtn = await screen.findByRole('button', { name: 'Leave network' });
    fireEvent.click(leaveBtn);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not leave the network/i);
    // Profile remains rendered when DELETE fails
    expect(screen.getByText('Software Engineer')).toBeVisible();
  });

  it('shows a retryable alert when loading network profile fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false, status: 500 }));
    render(<ProfilePage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not load your network profile/i);
    expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
  });
});

describe('CoverLetterPage error handling', () => {
  it('shows UpgradeCTA on 403 without putting error text into the cover letter output', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ error: 'Subscription required' }),
    }));

    render(<CoverLetterPage />);
    fireEvent.change(screen.getByLabelText(/Job Title/i), { target: { value: 'Graduate Developer' } });
    fireEvent.change(screen.getByLabelText(/Company/i), { target: { value: 'Atlassian' } });
    fireEvent.change(screen.getByLabelText(/Job Description/i), { target: { value: 'Build web apps' } });
    fireEvent.change(screen.getByLabelText(/Your Background/i), { target: { value: 'B.IT grad' } });

    fireEvent.click(screen.getByRole('button', { name: /Generate Cover Letter/i }));
    expect(await screen.findByText(/Cover letter generation is a Pro feature/i)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull();
  });

  it('shows sign-in alert on 401 instead of generic output text', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Unauthorized' }),
    }));

    render(<CoverLetterPage />);
    fireEvent.change(screen.getByLabelText(/Job Title/i), { target: { value: 'Graduate Developer' } });
    fireEvent.change(screen.getByLabelText(/Company/i), { target: { value: 'Atlassian' } });
    fireEvent.change(screen.getByLabelText(/Job Description/i), { target: { value: 'Build web apps' } });
    fireEvent.change(screen.getByLabelText(/Your Background/i), { target: { value: 'B.IT grad' } });

    fireEvent.click(screen.getByRole('button', { name: /Generate Cover Letter/i }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Please sign in/i);
    expect(screen.queryByRole('button', { name: 'Download' })).toBeNull();
  });
});

describe('LoginPage redirect safety & OAuth errors', () => {
  it('blocks protocol-relative next URLs and redirects to /dashboard', async () => {
    searchParamsState.params = new URLSearchParams('next=//evil.example.com');
    render(<LoginPage />);
    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('displays an error alert when redirected from OAuth with ?error=auth_failed', () => {
    authState.user = null;
    searchParamsState.params = new URLSearchParams('error=auth_failed');
    render(<LoginPage />);
    expect(screen.getByRole('alert')).toHaveTextContent(/Sign-in could not be completed/i);
  });
});

describe('VisaTrackerPage load & save error safety', () => {
  it('blocks editing and offers retry when initial load fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Server error' }),
    }));

    render(<VisaTrackerPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Couldn’t load your saved visa tracker/i);
    expect(screen.queryByLabelText('Employer')).toBeNull();
  });

  it('sends started_at: null when saving without a start date', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ employer: '', occupation: '', started_at: null, steps: {} }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ok: true }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<VisaTrackerPage />);
    const employerInput = await screen.findByLabelText('Employer');
    fireEvent.change(employerInput, { target: { value: 'Canva' } });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    }, { timeout: 2000 });

    const postCall = fetchMock.mock.calls[1];
    const body = JSON.parse(postCall[1].body as string);
    expect(body.employer).toBe('Canva');
    expect(body.started_at).toBeNull();
    expect(await screen.findByText('✓ Saved')).toBeVisible();
  });
});

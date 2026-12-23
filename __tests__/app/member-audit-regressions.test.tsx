import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import PersonalisedHero from '@/components/PersonalisedHero';
import ReadinessScore from '@/components/ReadinessScore';
import ProfilePage from '@/app/dashboard/profile/page';
import DeleteAccountPage from '@/app/dashboard/account/delete/page';
import MessagesClient from '@/app/network/messages/MessagesClient';
import InterviewSession from '@/app/interview-prep/[role]/InterviewSession';
import { INTERVIEW_ROLES } from '@/lib/interview-roles';

const { pushMock, replaceMock, signOutMock, reopenOnboardingMock, authState, getSessionMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  replaceMock: vi.fn(),
  signOutMock: vi.fn().mockResolvedValue(undefined),
  reopenOnboardingMock: vi.fn(),
  getSessionMock: vi.fn().mockResolvedValue({ data: { session: { access_token: 'tok' } } }),
  authState: {
    user: {
      id: 'member-1',
      email: 'member@example.com',
      created_at: '2026-01-15T00:00:00Z',
      user_metadata: { full_name: 'Alex Chen' },
      app_metadata: { provider: 'github' },
    } as unknown as User | null,
    loading: false,
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({
    user: authState.user,
    loading: authState.loading,
    signOut: signOutMock,
    reopenOnboarding: reopenOnboardingMock,
  }),
}));

vi.mock('@/components/MermaidDiagram', () => ({
  default: ({ chart }: { chart: string }) => <div data-testid="mermaid-chart">{chart}</div>,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: getSessionMock,
    },
    from: () => ({
      select() { return this; },
      eq() { return this; },
      order() { return this; },
      limit() { return this; },
      maybeSingle() { return Promise.resolve({ data: null, error: null }); },
      upsert() { return Promise.resolve({ error: null }); },
    }),
  },
}));

const mockUser = {
  id: 'member-1',
  email: 'member@example.com',
  created_at: '2026-01-15T00:00:00Z',
  user_metadata: { full_name: 'Alex Chen' },
  app_metadata: { provider: 'github' },
} as unknown as User;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  authState.user = mockUser;
  authState.loading = false;
  getSessionMock.mockResolvedValue({ data: { session: { access_token: 'tok' } } });
  // jsdom doesn't implement scrollIntoView
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PersonalisedHero signed-in dashboard & Free/Pro state', () => {
  it('maps devops and data-engineer roles to valid interview-prep slugs (no 404s) and avoids duplicate resume cards', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        onboardingCompleted: true,
        onboardingRole: 'devops',
        onboardingVisaStatus: 'graduate',
        onboardingJobStage: 'applying',
        onboardingAnzsco: '261313',
        onboardingExperienceYrs: 1,
        visaStep: null,
        reviewDue: null,
        resumeStaleDays: 20,
        applicationCount: 2,
        interviewCount: 0,
      }),
    }));

    render(<PersonalisedHero user={mockUser} />);
    await screen.findByText(/Find matching jobs/i);

    const interviewLink = screen.getByText('Interview prep').closest('a');
    expect(interviewLink).toHaveAttribute('href', '/interview-prep/devops-cloud');

    // Finding a job is the primary action, so Today shows the resume reminder and not a second job card
    expect(screen.getByText('20d old')).toBeVisible();
    expect(screen.queryByText('New jobs')).toBeNull();
  });

  it('maps active interview CTA for data-engineer to /interview-prep/data-engineer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        onboardingCompleted: true,
        onboardingRole: 'data-engineer',
        onboardingVisaStatus: 'graduate',
        onboardingJobStage: 'interviews',
        onboardingAnzsco: '261313',
        onboardingExperienceYrs: 2,
        visaStep: null,
        reviewDue: null,
        resumeStaleDays: null,
        applicationCount: 3,
        interviewCount: 1,
      }),
    }));

    render(<PersonalisedHero user={mockUser} />);
    const prepNow = await screen.findByRole('link', { name: /Prep now/i });
    expect(prepNow).toHaveAttribute('href', '/interview-prep/data-engineer');
  });

  it('shows Pro upgrade note for Free users on 403 roadmap generation instead of generic failure', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          onboardingCompleted: true,
          onboardingRole: 'backend',
          onboardingVisaStatus: 'graduate',
          onboardingJobStage: 'applying',
          onboardingAnzsco: '261313',
          onboardingExperienceYrs: 1,
          visaStep: null,
          reviewDue: null,
          resumeStaleDays: null,
          applicationCount: 0,
          interviewCount: 0,
        }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ error: 'Subscription required', code: 'SUBSCRIPTION_REQUIRED' }),
      }));

    render(<PersonalisedHero user={mockUser} />);
    // Folded away below applications until someone asks for it
    const roadmap = (await screen.findByText('Learning roadmap')).closest('details')!;
    expect(screen.queryByRole('button', { name: /Generate my personalised roadmap/i })).toBeNull();
    roadmap.open = true;
    fireEvent(roadmap, new Event('toggle'));
    const genBtn = await screen.findByRole('button', { name: /Generate my personalised roadmap/i });
    fireEvent.click(genBtn);

    expect(await screen.findByText(/Personalised AI learning roadmaps are a Pro feature/i)).toBeVisible();
    expect(screen.getByRole('link', { name: /Upgrade to Pro/i })).toHaveAttribute('href', '/pricing');
  });
});

describe('ReadinessScore error resilience outside overview', () => {
  it('shows a retryable alert on fetch failure on profile pages instead of rendering null', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          score: 64,
          band: 'Getting There',
          bandColor: 'var(--gold)',
          components: {
            resume: { score: 70, detail: 'Analysed today' },
            skills: { score: 60, detail: '3 of 5 mastered' },
            interview: { score: 50, detail: '250 XP earned' },
            quiz: { score: 76, detail: '3 videos, avg 70%' },
          },
          boostAction: { label: 'Practice an interview session', href: '/interview-prep', gain: '+10 pts' },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<ReadinessScore />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Couldn’t load your readiness score/i);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('64')).toBeVisible();
  });
});

describe('ProfilePage & DeleteAccountPage member identity state', () => {
  it('shows GitHub as the auth provider for GitHub OAuth members', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          score: 50,
          band: 'Building Foundation',
          bandColor: 'var(--gold)',
          components: {
            resume: { score: 50, detail: 'ok' },
            skills: { score: 50, detail: 'ok' },
            interview: { score: 50, detail: 'ok' },
            quiz: { score: 50, detail: 'ok' },
          },
          boostAction: { label: 'Analyse your resume', href: '/dashboard/resume-analyser', gain: '+8 pts' },
        }),
      }));

    render(<ProfilePage />);
    expect(await screen.findByText('GitHub')).toBeVisible();
  });

  it('clears client auth state via signOut before redirecting after account deletion', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true }) }));

    render(<DeleteAccountPage />);
    fireEvent.change(screen.getByPlaceholderText('DELETE'), { target: { value: 'DELETE' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }));

    await waitFor(() => {
      expect(signOutMock).toHaveBeenCalledTimes(1);
      expect(pushMock).toHaveBeenCalledWith('/?deleted=1');
    });
  });
});

describe('MessagesClient first-message sidebar sync', () => {
  it('adds a brand-new ?with=<partnerId> conversation to the sidebar after sending the first message', async () => {
    const partnerId = '11111111-1111-4111-8111-111111111111';
    vi.stubGlobal('fetch', vi.fn()
      // GET /api/network/messages (empty conversation list)
      .mockResolvedValueOnce({ ok: true, json: async () => [] })
      // GET /api/network/messages/:partnerId (empty thread)
      .mockResolvedValueOnce({ ok: true, json: async () => [] })
      // PATCH /api/network/messages/:partnerId
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true }) })
      // POST /api/network/messages
      .mockResolvedValueOnce({ ok: true, status: 201, json: async () => ({ id: 'msg-1' }) }));

    render(<MessagesClient myProfileId="my-profile" initialPartnerId={partnerId} />);
    const input = await screen.findByLabelText('Compose message');
    fireEvent.change(input, { target: { value: 'Hi, saw your referral post!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    // Message appears both in thread bubble AND newly created sidebar conversation row
    await waitFor(() => {
      expect(screen.getAllByText('Hi, saw your referral post!')).toHaveLength(2);
    });
  });
});

describe('InterviewSession Free vs Pro & signed-out boundaries', () => {
  const backendRole = INTERVIEW_ROLES.find(r => r.id === 'junior-backend')!;

  it('renders UpgradeCTA for Free members when /api/interview/questions returns 403', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ error: 'Subscription required', code: 'SUBSCRIPTION_REQUIRED' }),
    }));

    render(<InterviewSession role={backendRole} />);
    expect(await screen.findByText(/Interview prep with Alex is a Pro feature/i)).toBeVisible();
    expect(screen.getByRole('link', { name: /See Pro plans/i })).toHaveAttribute('href', '/pricing');
  });

  it('renders sign-in CTA with return path when /api/interview/questions returns 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Authentication required', code: 'UNAUTHENTICATED' }),
    }));

    render(<InterviewSession role={backendRole} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Please sign in/i);
    expect(screen.getByRole('link', { name: /Sign in/i })).toHaveAttribute('href', '/login?next=/interview-prep/junior-backend');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import OnboardingModal from '@/components/OnboardingModal';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

// Mock supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { getSession: vi.fn().mockResolvedValue({ data: { session: null } }) },
  },
}));

describe('OnboardingModal', () => {
  const onComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the welcome screen on step 0', () => {
    render(<OnboardingModal onComplete={onComplete} />);
    // Welcome screen has "Let's go →" primary CTA
    expect(screen.getByText(/Let's go/i)).toBeInTheDocument();
  });

  it('shows the first question when "Let\'s go" is clicked', () => {
    render(<OnboardingModal onComplete={onComplete} />);
    fireEvent.click(screen.getByText(/Let's go/i));
    // Now on step 1 — should show "What IT role are you targeting?"
    expect(screen.getByText(/IT role/i)).toBeInTheDocument();
  });

  it('Skip button is present on question steps', () => {
    render(<OnboardingModal onComplete={onComplete} />);
    fireEvent.click(screen.getByText(/Let's go/i));
    // On a question step, a defer/skip option should be available
    expect(screen.getByText(/I'll do this later/i)).toBeInTheDocument();
  });

  it('displays role options on step 1', () => {
    render(<OnboardingModal onComplete={onComplete} />);
    fireEvent.click(screen.getByText(/Let's go/i));
    expect(screen.getByText(/Frontend/i)).toBeInTheDocument();
    expect(screen.getByText(/Full Stack/i)).toBeInTheDocument();
  });

  it('shows an error alert and preserves progress when saving onboarding fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Database unavailable' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      render(<OnboardingModal onComplete={onComplete} />);
      fireEvent.click(screen.getByText(/Let's go/i));
      fireEvent.click(screen.getByText('Frontend'));
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Graduate visa/i));
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/1–2 years/i));
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Actively applying/i));
      fireEvent.click(screen.getByRole('button', { name: /I'm ready/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
      expect(onComplete).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: /I'm ready/i })).not.toBeDisabled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { analysePathways } from '@/lib/visa-pathway';
import type { PathwayInput } from '@/lib/visa-pathway';

vi.mock('@/components/AuthProvider', () => ({
  useAuth: () => ({ user: { id: 'u1' }, loading: false }),
}));
vi.mock('@/components/UpgradeCTA', () => ({ default: () => null }));

const { default: PathwayPlanner } = await import('@/app/visa-pathway/PathwayPlanner');

let lastPayload: PathwayInput | null = null;

beforeEach(() => {
  lastPayload = null;
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/visa/pathway') {
      lastPayload = JSON.parse(String(init?.body));
      return new Response(JSON.stringify({ analysis: analysePathways(lastPayload!) }), { status: 200 });
    }
    return new Response('null', { status: 404 });
  }));
});

describe('PathwayPlanner', () => {
  it('uses the PTE scores for tests taken from 7 August 2025', () => {
    render(<PathwayPlanner />);
    expect(screen.getByRole('option', { name: /Proficient \(IELTS 7 \/ PTE 58·59·69·76\)/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /PTE 65\)/ })).toBeNull();
  });

  it('sends partner, points flags and Australian experience, and shows the breakdown', async () => {
    render(<PathwayPlanner />);
    fireEvent.click(screen.getByLabelText(/Professional Year/));
    fireEvent.change(screen.getByLabelText(/of which in Australia/), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Analyse my pathway/ }));

    await waitFor(() => expect(screen.getByText('Your points test score')).toBeInTheDocument());
    expect(lastPayload).toMatchObject({
      partner: 'single-or-au-partner',
      professionalYear: true,
      australianStudy: false,
      auExperienceYears: 2,
    });
    expect(screen.getByText('Professional Year in Australia')).toBeInTheDocument();
    expect(screen.getByText(/SkillSelect round of 15 October 2026/)).toBeInTheDocument();
  });

  it('asks for time on a 482 only for working-visa holders', () => {
    render(<PathwayPlanner />);
    expect(screen.queryByLabelText(/Years on a 482/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Current visa'), { target: { value: 'working' } });
    expect(screen.getByLabelText(/Years on a 482/)).toBeInTheDocument();
  });
});

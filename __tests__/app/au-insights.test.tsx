import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { resolveInsightsTab } from '@/lib/au-insights-tabs';
import AUInsightsPage from '@/app/au-insights/page';
import GradPrograms from '@/app/au-insights/grad-programs/GradPrograms';
import { GRAD_PROGRAMS, applicationTiming, workRightsNote } from '@/app/au-insights/data/grad-programs';
import { CSIT, audLabel } from '@/lib/au-facts';

let tab = '';
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(tab ? { tab } : {}) }));
vi.mock('@/components/CompanyLogo', () => ({ default: () => null }));

beforeEach(() => { tab = ''; });

describe('resolveInsightsTab', () => {
  it('opens on market reality', () => {
    for (const param of [null, undefined, '', 'nonsense', 'toString', '__proto__']) {
      expect(resolveInsightsTab(param)).toBe('market');
    }
  });

  it('keeps old links working after their tabs were retired', () => {
    for (const old of ['tiers', 'ecosystem', 'guide', 'skillmap', 'compare']) expect(resolveInsightsTab(old)).toBe('market');
    for (const old of ['sponsorship', 'visa-news', 'visa']) expect(resolveInsightsTab(old)).toBe('visa');
    expect(resolveInsightsTab('salary')).toBe('salary');
    expect(resolveInsightsTab('gradprograms')).toBe('gradprograms');
  });
});

describe('/au-insights', () => {
  it('shows four topics and sourced market figures first', () => {
    render(<AUInsightsPage />);
    const topics = within(screen.getByRole('navigation', { name: 'Market topics' })).getAllByRole('link');
    expect(topics.map(a => a.textContent)).toEqual(['Market reality', 'Work rights and visas', 'Check a salary', 'Graduate programs']);
    expect(topics[0]).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('44.4%')).toBeTruthy();
    expect(screen.getByText(/5,743 online tech job ads/)).toBeTruthy();
    expect(screen.getAllByText(/^Source:/).length).toBeGreaterThanOrEqual(5);
  });

  it('sends the retired sponsor ranking to work rights, with the current threshold', () => {
    tab = 'sponsorship';
    render(<AUInsightsPage />);
    expect(screen.getByRole('heading', { level: 2, name: 'Work rights and visas' })).toBeTruthy();
    expect(screen.getByText(new RegExp(audLabel(CSIT).replace('$', '\\$')))).toBeTruthy();
    expect(screen.getByRole('link', { name: /mention sponsorship/ })).toHaveAttribute('href', '/jobs?rights=sponsor');
  });
});

describe('work rights: official 482 and 485 facts', () => {
  it('adds the onshore charge to the 485 only, and links official sources', () => {
    tab = 'visa';
    const { container } = render(<AUInsightsPage />);
    const row = (name: RegExp) => screen.getByText(name).parentElement!.textContent;
    expect(row(/^Student visa to 485$/)).toContain('when your course is in session');
    expect(row(/^485 after a diploma or trade course$/)).toContain('include evidence');
    expect(row(/^Graduate visa \(485\)$/)).toContain('A$7,250 for a first 485');
    expect(row(/^Skills in Demand visa \(482\)$/)).toMatch(/A\$4,015.*onshore charge doesn’t apply/);
    expect(row(/^482, IT occupations$/)).toMatch(/Usually not.*can still ask/);
    const hosts = [...container.querySelectorAll<HTMLAnchorElement>('.insights-source a')].map(a => new URL(a.href).host);
    expect(new Set(hosts)).toEqual(new Set(['www.legislation.gov.au', 'immi.homeaffairs.gov.au']));
  });
});

describe('graduate programs', () => {
  it('never claims a program is open or sponsors a visa', () => {
    const { container } = render(<GradPrograms />);
    expect(container.querySelectorAll('.insights-programs > li')).toHaveLength(GRAD_PROGRAMS.length);
    expect(container.textContent).not.toMatch(/next intake opens|Live status|Apply now|✅|Closes in/i);
  });

  it('labels past dates as estimates, so a past month is not shown as the next intake', () => {
    const cba = GRAD_PROGRAMS.find(p => p.company.startsWith('Commonwealth'))!;
    expect(applicationTiming(cba)).toBe('Estimated timing · Applications open in March and August. Check the stream for deadlines.');
    expect(applicationTiming(cba)).not.toMatch(/March to May|next intake/i);
    const undated = GRAD_PROGRAMS.find(p => p.slug === 'anz')!;
    expect(applicationTiming(undated)).toBe('No Australian application dates listed. Check individual jobs.');
  });

  it('shows the full citizenship rule and asks the employer when unspecified', () => {
    const westpac = GRAD_PROGRAMS.find(p => p.company === 'Westpac')!;
    expect(workRightsNote(westpac)).toBe('Australian or New Zealand citizen, or Australian permanent resident at application.');
    expect(workRightsNote({ ...westpac, workRights: null })).toBe('Not publicly specified. Check the application page.');
  });
});

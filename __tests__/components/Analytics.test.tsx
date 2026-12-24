import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Analytics from '@/components/Analytics';
import { JobCard } from '@/app/jobs/components/JobCard';
import FeaturedJobCard from '@/app/jobs/components/FeaturedJobCard';

const nav = vi.hoisted(() => ({ pathname: '/jobs' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));

const fetchMock = vi.fn((..._args: [string, RequestInit]) => Promise.resolve(new Response()));
const sent = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string));
const visit = (url: string) => { window.history.replaceState(null, '', url); nav.pathname = window.location.pathname; };
const consent = (value: string) => { document.cookie = `cookies-consent=${value}; path=/`; };

const referrer = (value: string) => Object.defineProperty(document, 'referrer', { value, configurable: true });
const setDnt = (value: string | null) => Object.defineProperty(navigator, 'doNotTrack', { value, configurable: true });

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
  sessionStorage.clear();
  document.cookie = 'cookies-consent=; path=/; max-age=0';
  document.cookie = 'hd_src=; path=/; max-age=0';
  referrer('');
});
afterEach(() => { cleanup(); setDnt(null); });

describe('campaign tracking', () => {
  it('sends and stores nothing without consent', () => {
    consent('essential');
    visit('/jobs?utm_source=reddit&utm_campaign=launch');
    render(<Analytics />);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sessionStorage.length).toBe(0);
  });

  it('keeps the campaign when consent comes after leaving the landing page', () => {
    visit('/jobs?utm_source=reddit&utm_campaign=launch');
    const { rerender } = render(<Analytics />);
    visit('/au-insights');
    rerender(<Analytics />);
    expect(sessionStorage.length).toBe(0);
    consent('accepted-v2');
    act(() => { window.dispatchEvent(new Event('cookies-consent-changed')); });
    expect(sent()).toEqual([expect.objectContaining({ path: '/au-insights', utmSource: 'reddit', utmCampaign: 'launch' })]);
  });

  it('keeps the campaign after a full reload, such as signing in', () => {
    consent('accepted-v2');
    visit('/jobs?utm_source=linkedin');
    render(<Analytics initialConsent />).unmount();
    visit('/dashboard');
    render(<Analytics initialConsent />);
    expect(sent().at(-1)).toMatchObject({ path: '/dashboard', utmSource: 'linkedin' });
  });

  it('sends no campaign for an ordinary visit', () => {
    consent('accepted-v2');
    visit('/jobs');
    render(<Analytics initialConsent />);
    expect(sent()[0]).not.toHaveProperty('utmSource');
  });
});

describe('where a visit started', () => {
  it('keeps the first referrer after GitHub sign-in reloads the page', () => {
    consent('accepted-v2');
    referrer('https://www.google.com/');
    visit('/jobs');
    render(<Analytics initialConsent />).unmount();
    referrer('https://github.com/');
    visit('/dashboard');
    render(<Analytics initialConsent />);
    expect(sent().at(-1)).toMatchObject({ path: '/dashboard', referrer: 'https://www.google.com/' });
  });

  it('does not mistake returning from sign-in for a referral', () => {
    consent('accepted-v2');
    referrer('https://github.com/');
    visit('/dashboard');
    const { rerender } = render(<Analytics initialConsent />);
    visit('/jobs');
    rerender(<Analytics initialConsent />);
    expect(sent().map(b => b.referrer)).toEqual([null, null]);
  });
});

describe('apply links', () => {
  const job = {
    id: 'j1', title: 'Dev', company: 'Acme', location: 'Brisbane', url: 'https://jobs.example/1', description: 'x', posted_at: '2026-12-20T00:00:00Z',
    sources: [{ name: 'a', label: 'A', apply_url: 'https://a.example/1' }, { name: 'b', label: 'B', apply_url: 'https://b.example/1' }],
  } as unknown as Parameters<typeof JobCard>[0]['job'];
  const actions = { isSaved: false, isLoggedIn: false, onSaveToggle: vi.fn(), onOpenApply: vi.fn() } as unknown as Parameters<typeof JobCard>[0]['actions'];
  const applied = () => sent().filter(b => b.event === 'apply').map(b => b.url);
  const show = () => {
    visit('/jobs');
    render(<><Analytics initialConsent /><JobCard job={job} actions={actions} onOpenDetail={vi.fn()} />
      <FeaturedJobCard listing={{ id: 'f', title: 'Lead', company: 'B', location: 'Perth', job_type: 'full-time', description: 'y', apply_url: 'https://f.example/1' } as unknown as Parameters<typeof FeaturedJobCard>[0]['listing']} /></>);
  };

  it('counts the real job card links, including a middle click and the other sources menu', () => {
    consent('accepted-v2');
    show();
    const [apply, featured] = screen.getAllByRole('link', { name: 'Apply →' });
    fireEvent.click(apply);
    fireEvent(featured, new MouseEvent('auxclick', { bubbles: true, button: 1 }));
    fireEvent(featured, new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    fireEvent.click(screen.getByRole('button', { name: /via A \+1/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: /B/ }));
    fireEvent.click(screen.getByRole('link', { name: 'Ask about this role' }));
    expect(applied()).toEqual(['https://jobs.example/1', 'https://f.example/1', 'https://b.example/1']);
  });

  it('counts nothing without consent or with Do Not Track', () => {
    consent('essential');
    show();
    fireEvent.click(screen.getAllByRole('link', { name: 'Apply →' })[0]);
    cleanup();
    consent('accepted-v2');
    setDnt('1');
    show();
    fireEvent.click(screen.getAllByRole('link', { name: 'Apply →' })[0]);
    expect(applied()).toEqual([]);
    expect(sessionStorage.length).toBe(0);
  });
});

it('deletes what it stored when consent is withdrawn', () => {
  consent('accepted-v2');
  document.cookie = 'hd_src=1766534400000.utm%3Areddit; path=/';
  visit('/jobs?utm_source=reddit');
  render(<Analytics initialConsent />);
  expect(sessionStorage.length).toBeGreaterThan(0);
  consent('essential');
  act(() => { window.dispatchEvent(new Event('cookies-consent-changed')); });
  expect(sessionStorage.length).toBe(0);
  expect(document.cookie).not.toContain('hd_src');
});

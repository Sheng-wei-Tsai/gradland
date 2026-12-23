import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Analytics from '@/components/Analytics';

const nav = vi.hoisted(() => ({ pathname: '/jobs' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));

const fetchMock = vi.fn((..._args: [string, RequestInit]) => Promise.resolve(new Response()));
const sent = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string));
const visit = (url: string) => { window.history.replaceState(null, '', url); nav.pathname = window.location.pathname; };
const consent = (value: string) => { document.cookie = `cookies-consent=${value}; path=/`; };

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
  sessionStorage.clear();
  document.cookie = 'cookies-consent=; path=/; max-age=0';
});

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
    consent('accepted');
    act(() => { window.dispatchEvent(new Event('cookies-consent-changed')); });
    expect(sent()).toEqual([expect.objectContaining({ path: '/au-insights', utmSource: 'reddit', utmCampaign: 'launch' })]);
  });

  it('keeps the campaign after a full reload, such as signing in', () => {
    consent('accepted');
    visit('/jobs?utm_source=linkedin');
    render(<Analytics initialConsent />).unmount();
    visit('/dashboard');
    render(<Analytics initialConsent />);
    expect(sent().at(-1)).toMatchObject({ path: '/dashboard', utmSource: 'linkedin' });
  });

  it('sends no campaign for an ordinary visit', () => {
    consent('accepted');
    visit('/jobs');
    render(<Analytics initialConsent />);
    expect(sent()[0]).not.toHaveProperty('utmSource');
  });
});

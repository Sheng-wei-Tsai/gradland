import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Analytics from '@/components/Analytics';
import CookieConsent from '@/components/CookieConsent';
import Footer from '@/components/Footer';

vi.mock('next/navigation', () => ({ usePathname: () => '/jobs' }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  for (const name of ['cookies-consent', 'hd_src']) document.cookie = `${name}=; path=/; max-age=0`;
});

describe('cookie preferences', () => {
  it('clears the old source and waits for fresh consent before tracking', () => {
    const send = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', send);
    document.cookie = 'cookies-consent=accepted; path=/';
    document.cookie = 'hd_src=old; path=/';
    sessionStorage.setItem('hd_sid', 'old-session');
    render(<><Analytics initialConsent /><CookieConsent /></>);
    expect(screen.getByRole('dialog')).toHaveTextContent('new account');
    expect(send).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('hd_sid')).toBeNull();
    expect(document.cookie).not.toContain('hd_src');
    fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    expect(document.cookie).toContain('cookies-consent=accepted-v2');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('respects a previous refusal and treats malformed choices as unset', () => {
    document.cookie = 'cookies-consent=essential; path=/';
    const previous = render(<CookieConsent />);
    expect(screen.queryByRole('dialog')).toBeNull();
    previous.unmount();
    document.cookie = 'cookies-consent=%ZZ; path=/';
    render(<CookieConsent />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('withdraws consent from the footer and deletes the analytics items', () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response())));
    document.cookie = 'cookies-consent=accepted-v2; path=/';
    document.cookie = 'hd_src=1766500000000.utm:reddit/launch; path=/';
    render(<><Analytics initialConsent /><CookieConsent /><Footer /></>);
    expect(sessionStorage.getItem('hd_sid')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Cookie preferences' }));
    expect(screen.getByRole('dialog', { name: 'Cookie preferences' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Essential only' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.cookie).toBe('cookies-consent=essential');
    expect(sessionStorage.length).toBe(0);
  });

  it('removes the source cookie even when the browser blocks tab storage', () => {
    document.cookie = 'hd_src=old; path=/';
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError');
    });
    render(<><Analytics /><CookieConsent /></>);
    expect(document.cookie).not.toContain('hd_src');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('does not take focus on a first visit', () => {
    render(<CookieConsent />);
    expect(screen.getByRole('dialog')).not.toHaveFocus();
  });
});

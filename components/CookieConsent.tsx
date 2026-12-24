'use client';

import { ANALYTICS_OPT_IN, CONSENT_COOKIE } from '@/lib/analytics-consent';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export const REOPEN_EVENT = 'cookies-consent-reopen';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 12 months

type Choice = typeof ANALYTICS_OPT_IN | 'essential';

function readConsent(): Choice | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${CONSENT_COOKIE}=`;
  const value = document.cookie.split(/;\s*/).find(pair => pair.startsWith(prefix))?.slice(prefix.length);
  return value === ANALYTICS_OPT_IN || value === 'essential' ? value : null;
}

function writeConsent(choice: Choice) {
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE}=${choice}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent('cookies-consent-changed', { detail: choice }));
}

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const reopened = useRef(false);

  useEffect(() => {
    // Ask on first visit or when a previous opt-in no longer covers what we collect.
    setOpen(readConsent() === null);

    // Opened again from CookiePreferencesButton
    const reopen = () => { reopened.current = true; setOpen(true); panel.current?.focus(); };
    window.addEventListener(REOPEN_EVENT, reopen);
    return () => window.removeEventListener(REOPEN_EVENT, reopen);
  }, []);

  // Someone who asked for the panel should land in it. The first-visit banner never takes focus.
  useEffect(() => {
    if (open && reopened.current) panel.current?.focus();
  }, [open]);

  if (!open) return null;

  const choose = (choice: Choice) => {
    writeConsent(choice);
    setOpen(false);
  };

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-label="Cookie preferences"
      className="cookie-panel"
    >
      <p>
        We use cookies for sign-in. If you accept analytics, we count page views and job clicks and save how you found us with your new account if you sign up within 30 days.{' '}
        <Link href="/cookies">Cookies Policy</Link>
      </p>
      <div>
        <button type="button" onClick={() => choose('essential')}>Essential only</button>
        <button type="button" onClick={() => choose(ANALYTICS_OPT_IN)}>Accept all</button>
      </div>
    </div>
  );
}

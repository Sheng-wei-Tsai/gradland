'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const COOKIE_NAME = 'cookies-consent';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 12 months

type Choice = 'accepted' | 'essential';

function readConsent(): Choice | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)cookies-consent=([^;]+)/);
  if (!match) return null;
  const v = decodeURIComponent(match[1]);
  return v === 'accepted' || v === 'essential' ? v : null;
}

function writeConsent(choice: Choice) {
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${choice}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent('cookies-consent-changed', { detail: choice }));
}

export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Show banner only on first visit (no cookie yet)
    setOpen(readConsent() === null);

    // Re-open via global hook (e.g. footer "Cookie preferences" link)
    const reopen = () => setOpen(true);
    window.addEventListener('cookies-consent-reopen', reopen);
    return () => window.removeEventListener('cookies-consent-reopen', reopen);
  }, []);

  if (!open) return null;

  const choose = (choice: Choice) => {
    writeConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="cookie-panel"
    >
      <p>
        We use essential cookies for sign-in. Anonymous analytics stay off until you accept.{' '}
        <Link href="/cookies">Cookies Policy</Link>
      </p>
      <div>
        <button type="button" onClick={() => choose('essential')}>Essential only</button>
        <button type="button" onClick={() => choose('accepted')}>Accept all</button>
      </div>
    </div>
  );
}

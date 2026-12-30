'use client';
import type { ReactNode } from 'react';
import { REOPEN_EVENT } from '@/components/CookieConsent';

/** Opens the cookie panel again, so consent can be withdrawn as easily as it was given. */
export default function CookiePreferencesButton({ className, children = 'Cookie preferences' }: { className: string; children?: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(REOPEN_EVENT))}>
      {children}
    </button>
  );
}

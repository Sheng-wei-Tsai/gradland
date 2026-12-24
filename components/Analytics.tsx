'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { VISIT_KEYS, forgetVisit, hasAnalyticsConsent } from '@/lib/attribution-client';

function getOrCreateSessionId(): string {
  let sid = sessionStorage.getItem(VISIT_KEYS.session);
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem(VISIT_KEYS.session, sid);
  }
  return sid;
}

interface Entry { referrer: string | null; utmSource?: string; utmCampaign?: string | null }

function readCampaign(): Omit<Entry, 'referrer'> | null {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source');
  return utmSource ? { utmSource: utmSource.slice(0, 100), utmCampaign: params.get('utm_campaign')?.slice(0, 100) ?? null } : null;
}

function readEntry(): Entry {
  // These pages open after GitHub sign-in or an email link, so their referrer is not a channel.
  const afterSignIn = /^\/(dashboard|login)(\/|$)/.test(window.location.pathname);
  return { referrer: afterSignIn ? null : document.referrer || null, ...readCampaign() };
}

/** Keeps how the visit started for the rest of the tab session. Call only after consent. */
function sessionEntry(landing: Entry): Entry {
  let stored: Entry | null = null;
  try { stored = JSON.parse(sessionStorage.getItem(VISIT_KEYS.entry) ?? 'null'); } catch { /* replaced below */ }
  if (stored && !landing.utmSource) return stored;
  sessionStorage.setItem(VISIT_KEYS.entry, JSON.stringify(landing));
  return landing;
}

function getDevice(): 'mobile' | 'tablet' | 'desktop' {
  const ua = navigator.userAgent;
  if (/Mobi|Android/i.test(ua)) return 'mobile';
  if (/Tablet|iPad/i.test(ua)) return 'tablet';
  return 'desktop';
}

function send(body: object) {
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

// Every link that leaves for a job ad: cards, featured cards, the dashboard's saved list and "via" menus.
const APPLY_LINKS = 'a.job-apply-link[href], .job-source-menu a[href]';

// initialConsent is read server-side from the cookie so the component starts
// with the correct state — avoids the brief consent=false flash on returning visitors.
export default function Analytics({ initialConsent = false }: { initialConsent?: boolean }) {
  const pathname = usePathname();
  const [consent, setConsent] = useState(initialConsent);
  // Held in memory only until the visitor accepts, who may have left the landing page by then.
  const landing = useRef<Entry | null>(null);

  useEffect(() => {
    landing.current = { ...(landing.current ?? readEntry()), ...readCampaign() };
  }, [pathname]);

  // Verify client-side cookie on mount (handles DNT) and re-check on user choice.
  useEffect(() => {
    const check = () => {
      const allowed = hasAnalyticsConsent();
      if (!allowed) forgetVisit();
      setConsent(allowed);
    };
    check();
    window.addEventListener('cookies-consent-changed', check);
    return () => window.removeEventListener('cookies-consent-changed', check);
  }, []);

  // initialConsent only knows the cookie, so check again here: Do Not Track may be on.
  useEffect(() => {
    if (!consent || !hasAnalyticsConsent()) return;
    if (pathname.startsWith('/admin')) return;
    send({ path: pathname, device: getDevice(), sessionId: getOrCreateSessionId(), ...sessionEntry(landing.current ?? readEntry()) });
  }, [pathname, consent]);

  // Opening an apply link is counted as a click, never as an application.
  useEffect(() => {
    if (!consent) return;
    const onClick = (e: MouseEvent) => {
      if (e.type === 'auxclick' && e.button !== 1) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>(APPLY_LINKS);
      if (!link || !hasAnalyticsConsent()) return;
      send({ event: 'apply', url: link.href, sessionId: getOrCreateSessionId() });
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, [consent]);

  return null;
}

'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

function getOrCreateSessionId(): string {
  const key = 'hd_sid';
  let sid = sessionStorage.getItem(key);
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem(key, sid);
  }
  return sid;
}

interface Campaign { utmSource: string; utmCampaign: string | null }

function readCampaign(): Campaign | null {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source');
  return utmSource ? { utmSource: utmSource.slice(0, 100), utmCampaign: params.get('utm_campaign')?.slice(0, 100) ?? null } : null;
}

/** Keeps the campaign for the rest of the tab session. Call only after consent. */
function sessionCampaign(landing: Campaign | null): Campaign | null {
  const key = 'hd_utm';
  if (landing) sessionStorage.setItem(key, JSON.stringify(landing));
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function getDevice(): 'mobile' | 'tablet' | 'desktop' {
  const ua = navigator.userAgent;
  if (/Mobi|Android/i.test(ua)) return 'mobile';
  if (/Tablet|iPad/i.test(ua)) return 'tablet';
  return 'desktop';
}

function hasAnalyticsConsent(): boolean {
  if (typeof document === 'undefined') return false;
  // Honour Do Not Track regardless of stored consent
  const dnt = (navigator as Navigator & { doNotTrack?: string; msDoNotTrack?: string }).doNotTrack
    ?? (window as Window & { doNotTrack?: string }).doNotTrack;
  if (dnt === '1' || dnt === 'yes') return false;
  const match = document.cookie.match(/(?:^|;\s*)cookies-consent=([^;]+)/);
  return match ? decodeURIComponent(match[1]) === 'accepted' : false;
}

// initialConsent is read server-side from the cookie so the component starts
// with the correct state — avoids the brief consent=false flash on returning visitors.
export default function Analytics({ initialConsent = false }: { initialConsent?: boolean }) {
  const pathname = usePathname();
  const [consent, setConsent] = useState(initialConsent);
  // Held in memory only until the visitor accepts, who may have left the landing page by then.
  const landing = useRef<Campaign | null>(null);

  useEffect(() => {
    landing.current = readCampaign() ?? landing.current;
  }, [pathname]);

  // Verify client-side cookie on mount (handles DNT) and re-check on user choice.
  useEffect(() => {
    setConsent(hasAnalyticsConsent());
    const onChange = () => setConsent(hasAnalyticsConsent());
    window.addEventListener('cookies-consent-changed', onChange);
    return () => window.removeEventListener('cookies-consent-changed', onChange);
  }, []);

  useEffect(() => {
    if (!consent) return;
    if (pathname.startsWith('/admin')) return;

    const sessionId = getOrCreateSessionId();
    const device = getDevice();
    const referrer = document.referrer || null;

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, referrer, device, sessionId, ...sessionCampaign(landing.current) }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, consent]);

  return null;
}

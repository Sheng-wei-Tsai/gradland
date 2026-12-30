/** Browser side of attribution. Everything here does nothing until the visitor accepts analytics cookies. */
import { ANALYTICS_OPT_IN, CONSENT_COOKIE } from '@/lib/analytics-consent';
import { SOURCE_COOKIE, isAccountFromTouch, parseTouch } from '@/lib/attribution';

export const VISIT_KEYS = { session: 'hd_sid', entry: 'hd_utm', claimed: 'hd_claimed' } as const;

function readCookie(name: string): string | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  try { return match ? decodeURIComponent(match[1]) : undefined; } catch { return undefined; }
}

export function hasAnalyticsConsent(): boolean {
  if (typeof document === 'undefined') return false;
  // Honour Do Not Track regardless of stored consent
  const dnt = (navigator as Navigator & { doNotTrack?: string }).doNotTrack
    ?? (window as Window & { doNotTrack?: string }).doNotTrack;
  if (dnt === '1' || dnt === 'yes') return false;
  return readCookie(CONSENT_COOKIE) === ANALYTICS_OPT_IN;
}

/** Deletes what was stored about this visit, for when consent is withdrawn. */
export function forgetVisit() {
  document.cookie = `${SOURCE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
  try {
    for (const key of Object.values(VISIT_KEYS)) sessionStorage.removeItem(key);
  } catch { /* Tab storage may be disabled even when cookies are available. */ }
}

/** Ask the server to record which channel brought a new account. Existing members send nothing. */
export function claimAttribution(user: { id: string; created_at?: string }) {
  try {
    if (!hasAnalyticsConsent() || sessionStorage.getItem(VISIT_KEYS.claimed) === user.id) return;
    const touch = parseTouch(readCookie(SOURCE_COOKIE));
    if (!touch || !isAccountFromTouch(touch, user.created_at)) return;
    sessionStorage.setItem(VISIT_KEYS.claimed, user.id);
    const retryLater = () => sessionStorage.removeItem(VISIT_KEYS.claimed);
    fetch('/api/auth/attribution', { method: 'POST', keepalive: true })
      .then(res => { if (!res.ok) retryLater(); })
      .catch(retryLater);
  } catch { /* storage is blocked; signing in must still work */ }
}

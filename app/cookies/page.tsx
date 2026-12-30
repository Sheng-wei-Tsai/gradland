import type { Metadata } from 'next';
import Link from 'next/link';
import CookiePreferencesButton from '@/components/CookiePreferencesButton';

export const metadata: Metadata = {
  title:       'Cookies Policy',
  description: 'What cookies and browser-storage Gradland sets, what each one is for, and how to manage your consent.',
  alternates:  { canonical: '/cookies' },
};

const LAST_UPDATED = '24 December 2026';
const CONTACT_EMAIL = 'admin@gradland.au';

interface StoredItem { name: string; provider: string; category: 'Essential' | 'Analytics' | 'Preferences'; purpose: string; retention: string }

// Keep in step with the code: lib/attribution*.ts, components/CookieConsent.tsx and every
// localStorage or sessionStorage key. __tests__/lib/cookie-disclosure.test.ts checks this.
const cookies: StoredItem[] = [
  { name: 'sb-…-auth-token', provider: 'Supabase Auth', category: 'Essential', purpose: 'Keeps you signed in. May be split into numbered parts, with a short-lived code-verifier cookie during sign-in.', retention: 'Cookie, up to 400 days. Removed when you sign out.' },
  { name: 'cookies-consent', provider: 'Gradland', category: 'Essential', purpose: "Remembers your choice. We ask again if a previous opt-in did not cover linking your sign-up to a campaign.", retention: 'Cookie, 12 months.' },
  { name: '__stripe_mid / __stripe_sid', provider: 'Stripe', category: 'Essential', purpose: 'Fraud prevention during Stripe Checkout.', retention: "Set on Stripe's domain, not ours." },
  { name: 'theme, lang', provider: 'Gradland', category: 'Preferences', purpose: 'Light or dark theme, and language (English or Traditional Chinese).', retention: 'Browser storage, until you clear it.' },
  { name: 'jobs-filters-v2, jobs-last-visit-v1', provider: 'Gradland', category: 'Preferences', purpose: 'Your last job filters, and when you last looked, so we can show what is new.', retention: 'Browser storage, until you clear it.' },
  { name: 'cover_letter_background', provider: 'Gradland', category: 'Preferences', purpose: 'The background text you type for cover letters, so you do not have to type it again. Avoid saving it on a shared computer.', retention: 'Browser storage, until you empty the field or clear it.' },
  { name: 'onboarding_partial, onboarding_dismissed', provider: 'Gradland', category: 'Preferences', purpose: 'Unfinished welcome questions (role, visa status, experience, job stage) and whether you skipped them.', retention: 'Browser storage. Answers are removed when you finish.' },
  { name: 'interview-questions-…, interview-session-…, networking-30day-checklist', provider: 'Gradland', category: 'Preferences', purpose: 'Interview practice questions, your unfinished answers and your networking checklist.', retention: 'Browser storage. Sessions are removed when you finish or restart.' },
  { name: 'techpath_enrolled_paths, skill_topics_checked, skill_diagrams, skill_review_schedule, roadmap_images, github_skills_done, claude-code-guide-progress-v2, ai_engineer_lab_v1, claude_lab_v1', provider: 'Gradland', category: 'Preferences', purpose: 'Progress, review dates and saved diagrams in the learning tools.', retention: 'Browser storage, until you clear it.' },
  { name: 'company_research_…', provider: 'Gradland', category: 'Preferences', purpose: 'Company research you have opened, so it loads faster.', retention: 'Tab storage, until you close the tab.' },
  { name: 'tama_pet, tama_fed', provider: 'Gradland', category: 'Preferences', purpose: 'The virtual pet game on articles.', retention: 'Browser storage, until you clear it.' },
  { name: 'hd_sid', provider: 'Gradland', category: 'Analytics', purpose: 'A random ID for this browser tab, used to count visits, page views and opened job links.', retention: 'Tab storage, until you close the tab.' },
  { name: 'hd_utm', provider: 'Gradland', category: 'Analytics', purpose: 'The site or campaign link that brought you here.', retention: 'Tab storage, until you close the tab.' },
  { name: 'hd_src', provider: 'Gradland', category: 'Analytics', purpose: 'The last site or campaign link that brought you here. If you then create an account, we save that source with the account.', retention: 'Cookie, 30 days.' },
  { name: 'hd_claimed', provider: 'Gradland', category: 'Analytics', purpose: 'Your account ID, so the source is sent only once after you sign up.', retention: 'Tab storage, until you close the tab.' },
];

const containerStyle: React.CSSProperties = {
  maxWidth: '760px',
  margin: '0 auto',
  padding: '3rem 1.5rem 5rem',
  color: 'var(--text-primary)',
  lineHeight: 1.75,
};

const h1Style: React.CSSProperties = {
  fontFamily: "'Lora', serif",
  fontSize: '2rem',
  fontWeight: 700,
  color: 'var(--brown-dark)',
  marginBottom: '0.5rem',
};

const h2Style: React.CSSProperties = {
  fontFamily: "'Lora', serif",
  fontSize: '1.25rem',
  fontWeight: 700,
  color: 'var(--brown-dark)',
  marginTop: '2.25rem',
  marginBottom: '0.75rem',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  margin: '1rem 0 1.5rem',
  fontSize: '0.86rem',
};

const cellStyle: React.CSSProperties = {
  padding: '0.6rem 0.65rem',
  borderBottom: '1px solid var(--parchment)',
  verticalAlign: 'top',
  textAlign: 'left',
};

const badgeFor = (c: 'Essential' | 'Analytics' | 'Preferences'): React.CSSProperties => ({
  display: 'inline-block',
  padding: '0.15em 0.55em',
  borderRadius: '99px',
  fontSize: '0.7rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: 'white',
  background: c === 'Essential' ? 'var(--terracotta)' : c === 'Analytics' ? 'var(--gold)' : 'var(--jade)',
});

export default function CookiesPage() {
  return (
    <div style={containerStyle}>
      <h1 style={h1Style}>Cookies Policy</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem' }}>
        Last updated: {LAST_UPDATED}
      </p>

      <p>
        Gradland uses cookies and similar browser storage (localStorage and sessionStorage) to make the
        site work, remember your preferences and measure usage. This page lists what we set, why we
        set it, and how to control it.
      </p>

      <h2 style={h2Style}>Categories</h2>
      <ul>
        <li><strong>Essential</strong> — required for the site to function (session, security, billing). Cannot be disabled if you wish to use the site.</li>
        <li><strong>Preferences</strong> — remember your choices, drafts and progress in this browser. Clear your browser storage to remove them.</li>
        <li><strong>Analytics</strong> — visit counts and which site or campaign brought you here. <strong>Off by default</strong>; only set if you accept analytics. If you create an account within 30 days of a visit after accepting, that source is saved with it.</li>
      </ul>

      <h2 style={h2Style}>Detailed list</h2>
      <div role="region" aria-label="Cookie details" tabIndex={0} style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...cellStyle, fontWeight: 700, color: 'var(--brown-dark)' }}>Name</th>
              <th style={{ ...cellStyle, fontWeight: 700, color: 'var(--brown-dark)' }}>Provider</th>
              <th style={{ ...cellStyle, fontWeight: 700, color: 'var(--brown-dark)' }}>Category</th>
              <th style={{ ...cellStyle, fontWeight: 700, color: 'var(--brown-dark)' }}>Purpose</th>
              <th style={{ ...cellStyle, fontWeight: 700, color: 'var(--brown-dark)' }}>Retention</th>
            </tr>
          </thead>
          <tbody>
            {cookies.map(c => (
              <tr key={c.name}>
                <td style={{ ...cellStyle, fontFamily: '"Courier New", monospace', fontSize: '0.82rem' }}>{c.name}</td>
                <td style={cellStyle}>{c.provider}</td>
                <td style={cellStyle}><span style={badgeFor(c.category)}>{c.category}</span></td>
                <td style={cellStyle}>{c.purpose}</td>
                <td style={cellStyle}>{c.retention}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={h2Style}>Manage your consent</h2>
      <p>You can change your preferences at any time:</p>
      <ul>
        <li>Use the button below, or <strong>Cookie preferences</strong> at the bottom of any page. Choosing <strong>Essential only</strong> stops analytics and clears the source cookie and this tab’s analytics storage. Close any other Gradland tabs to clear their tab storage. This does not delete past visit records.</li>
        <li>Clear the <code>cookies-consent</code> cookie in your browser. The banner will reappear on your next visit.</li>
        <li>Use your browser&apos;s settings to block cookies entirely (this may break login).</li>
      </ul>
      <CookiePreferencesButton className="cookie-prefs-button" />

      <h2 style={h2Style}>Third-party cookies</h2>
      <p>
        We do not embed third-party advertising or social-media tracking pixels. <strong>YouTube</strong> may
        set its own cookies when you open a learning page with an embedded video, and{' '}
        <strong>Stripe</strong> sets cookies during checkout. Both are set on their own domains, not ours, so
        our banner does not control them. Stripe&apos;s cookie policy is published at{' '}
        <a href="https://stripe.com/au/cookie-settings" target="_blank" rel="noopener noreferrer"
           style={{ color: 'var(--terracotta)', textDecoration: 'underline' }}>
          stripe.com/au/cookie-settings
        </a>.
      </p>

      <h2 style={h2Style}>Do Not Track</h2>
      <p>
        We honour the <code>DNT</code> request header where the browser sends it: when set to <code>1</code>,
        analytics cookies are not loaded even if you previously granted consent.
      </p>

      <h2 style={h2Style}>Updates</h2>
      <p>
        If we add, remove, or change a cookie, we will update this page and (where the change is
        material) re-prompt you for consent.
      </p>

      <h2 style={h2Style}>Questions</h2>
      <p>
        See our <Link href="/privacy" style={{ color: 'var(--terracotta)', textDecoration: 'underline' }}>Privacy Policy</Link>{' '}
        for the broader picture, or email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'var(--terracotta)', textDecoration: 'underline' }}>{CONTACT_EMAIL}</a>.
      </p>
    </div>
  );
}

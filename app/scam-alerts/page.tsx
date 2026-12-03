import type { Metadata } from 'next';
import Link from 'next/link';
import { createSupabaseService } from '@/lib/auth-server';
import { RED_FLAGS, type PublicScamAlert, type RedFlag } from '@/lib/scam-reports';
import ScamAlertsClient from './ScamAlertsClient';

export const metadata: Metadata = {
  title:       'Recruitment Scam Alerts — Gradland',
  description: 'Recruiter emails reported by international graduates in Australia, the red flags to watch for, and how to report a job scam.',
  alternates:  { canonical: '/scam-alerts' },
};

// Approved reports change rarely; refresh every 10 minutes.
export const revalidate = 600;

async function loadAlerts(): Promise<{ alerts: PublicScamAlert[]; failed: boolean }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { alerts: [], failed: false };
  }
  const sb = createSupabaseService();
  const { data, error } = await sb
    .from('public_scam_alerts')
    .select('sender_email, report_count, red_flags, claimed_companies, first_reported_at, last_reported_at')
    .order('last_reported_at', { ascending: false })
    .limit(200);
  return { alerts: (data ?? []) as PublicScamAlert[], failed: Boolean(error) };
}

const h1Style: React.CSSProperties = {
  fontFamily: "'Lora', serif", fontSize: '2rem', fontWeight: 700, color: 'var(--brown-dark)', marginBottom: '0.5rem',
};
const h2Style: React.CSSProperties = {
  fontFamily: "'Lora', serif", fontSize: '1.2rem', fontWeight: 700, color: 'var(--brown-dark)', margin: '2.25rem 0 0.75rem',
};

export default async function ScamAlertsPage() {
  const { alerts, failed } = await loadAlerts();

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: '3rem 1.5rem 5rem', color: 'var(--text-primary)', lineHeight: 1.7 }}>
      <h1 style={h1Style}>Recruitment scam alerts</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
        Fake recruiters target international graduates with flattering emails, then ask for fees, ID documents or
        bank details. Check an address here before you send your resume, and report the ones that contact you.
      </p>

      <h2 style={h2Style}>Red flags to watch for</h2>
      <ul style={{ paddingLeft: '1.2rem' }}>
        {(Object.keys(RED_FLAGS) as RedFlag[]).map(k => <li key={k}>{RED_FLAGS[k]}</li>)}
      </ul>
      <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
        Real Australian recruiters name the agency and the client (or say the client is confidential and share the
        role details), use a company email address, and never charge candidates. If unsure, find the agency on
        LinkedIn and contact them through their website, not the email you received.
      </p>

      <h2 style={h2Style}>Reported addresses</h2>
      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
        Each address below was reported by Gradland users and reviewed by us before publishing. A listing means
        users reported it, <strong>not</strong> that Gradland has verified a scam. If you believe your address is
        listed in error, <Link href="/contact" style={{ color: 'var(--terracotta)', textDecoration: 'underline' }}>contact us</Link>{' '}
        with the subject &quot;Scam alert dispute&quot; and we will review it.
      </p>
      <ScamAlertsClient alerts={alerts} loadFailed={failed} />

      <h2 style={h2Style}>Report it officially too</h2>
      <p style={{ fontSize: '0.92rem' }}>
        Report job scams to Scamwatch (ACCC) at{' '}
        <a href="https://www.scamwatch.gov.au/report-a-scam" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)', textDecoration: 'underline' }}>
          scamwatch.gov.au
        </a>
        . If you have sent money or bank details, contact your bank straight away. If you shared ID documents,
        IDCARE (1800 595 160) can help.
      </p>
    </div>
  );
}

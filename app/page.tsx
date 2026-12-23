import { FEED } from '@/lib/seo';
import HomepageHero from '@/components/HomepageHero';
import { createSupabaseService } from '@/lib/auth-server';

// Static page. Revalidate every hour to refresh the member and resume counts.
export const revalidate = 3600;

// The title, description and share card are the site defaults in app/layout.tsx.
export const metadata = { alternates: { canonical: '/', types: FEED } };

// Social proof is optional. Keep the public site available during a stats outage.
async function getHomepageStats() {
  const fallback = { resumeCount: 0, memberCount: 0 };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return fallback;
  try {
    const sb = createSupabaseService();
    const [resumes, members] = await Promise.all([
      sb.from('resume_analyses').select('id', { count: 'exact', head: true }).abortSignal(AbortSignal.timeout(4000)),
      sb.from('profiles').select('id', { count: 'exact', head: true }).abortSignal(AbortSignal.timeout(4000)),
    ]);
    return { resumeCount: resumes.count ?? 0, memberCount: members.count ?? 0 };
  } catch {
    console.warn('Homepage statistics unavailable');
    return fallback;
  }
}

export default async function HomePage() {
  return <HomepageHero {...await getHomepageStats()} />;
}

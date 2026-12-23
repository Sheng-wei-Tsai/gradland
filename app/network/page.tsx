import { Metadata } from 'next';
import { createSupabaseService, createSupabaseServer } from '@/lib/auth-server';
import NetworkPageClient from './NetworkPageClient';

export const metadata: Metadata = {
  title: 'Career help network — Gradland',
  description:
    'Ask alumni or peers about a live IT role, share a voluntary hiring story, and keep applying while you wait for a reply.',
};

export const dynamic = 'force-dynamic';

const JOB_ID_RE = /^[a-zA-Z0-9._:-]{1,80}$/;

export default async function NetworkPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const sb = await createSupabaseServer();
  const resolved = await searchParams;
  const jobId = typeof resolved.job === 'string' && JOB_ID_RE.test(resolved.job) ? resolved.job : null;

  const [{ data: { user } }, profilesRes, referrersRes, storiesRes, jobRes] = await Promise.all([
    sb.auth.getUser(),
    sb
      .from('anonymous_profiles')
      .select('id, role_title, visa_type:public_visa_type, skills, city, created_at, show_visa, help_intent, willing_answer, willing_review_work, willing_help_job')
      .order('updated_at', { ascending: false })
      .limit(200),
    sb
      .from('anonymous_profiles')
      .select('id, hired_company, hired_skills, hired_message, city, visa_type:public_visa_type, created_at, show_visa, willing_answer, willing_review_work, willing_help_job')
      .eq('is_hired', true)
      .order('updated_at', { ascending: false })
      .limit(100),
    sb
      .from('network_success_stories')
      .select('id, role_title, city, channel, practical_steps, created_at')
      .eq('consent_publish', true)
      .order('updated_at', { ascending: false })
      .limit(50),
    jobId
      ? sb
          .from('scraped_jobs')
          .select('id, title, company, location, url, posted_at')
          .eq('id', jobId)
          .gt('expires_at', new Date().toISOString())
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  let profiles = profilesRes.data ?? [];
  let referrers = referrersRes.data ?? [];
  if (profilesRes.error) {
    const fallback = await sb
      .from('anonymous_profiles')
      .select('id, role_title, skills, city, created_at')
      .order('updated_at', { ascending: false })
      .limit(200);
    profiles = (fallback.data ?? []).map(row => ({ ...row, visa_type: null, show_visa: false, help_intent: "open", willing_answer: false, willing_review_work: false, willing_help_job: false }));
  }
  if (referrersRes.error) {
    const fallback = await sb
      .from('anonymous_profiles')
      .select('id, hired_company, hired_skills, hired_message, city, created_at')
      .eq('is_hired', true)
      .order('updated_at', { ascending: false })
      .limit(100);
    referrers = (fallback.data ?? []).map(row => ({ ...row, visa_type: null, show_visa: false, willing_answer: false, willing_review_work: false, willing_help_job: false }));
  }
  const stories = storiesRes.error ? [] : (storiesRes.data ?? []);
  const job = jobRes && 'data' in jobRes ? jobRes.data : null;

  let hasProfile      = false;
  let currentProfileId: string | null = null;
  let currentProfile: { skills: string[]; visa_type: string; role_title: string } | null = null;
  let unreadCount     = 0;
  let myStories: Array<{
    id: string; role_title: string; city: string; channel: string; practical_steps: string; consent_publish: boolean;
  }> = [];

  if (user) {
    const { data } = await createSupabaseService()
      .from('anonymous_profiles')
      .select('id, skills, visa_type, role_title')
      .eq('user_id', user.id)
      .maybeSingle();
    hasProfile       = !!data;
    currentProfileId = data?.id ?? null;
    currentProfile   = data ? { skills: data.skills, visa_type: data.visa_type, role_title: data.role_title } : null;

    if (currentProfileId) {
      const { data: unreadRows } = await sb
        .from('dm_messages')
        .select('id, recipient_profile_id, read_at, deleted_by_recipient')
        .eq('recipient_profile_id', currentProfileId)
        .is('read_at', null)
        .eq('deleted_by_recipient', false)
        .limit(200);
      unreadCount = unreadRows?.length ?? 0;
    }

    const ownStories = await createSupabaseService()
      .from('network_success_stories')
      .select('id, role_title, city, channel, practical_steps, consent_publish')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(10);
    myStories = ownStories.error ? [] : (ownStories.data ?? []);
  }

  return (
    <>
    {(profilesRes.error || referrersRes.error) && profiles.length === 0 && referrers.length === 0 && (
      <p role="alert">Some community information could not load. Refresh to try again.</p>
    )}
    <NetworkPageClient
      initialProfiles={profiles}
      initialReferrers={referrers}
      initialStories={stories}
      myStories={myStories}
      jobContext={job ? {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        url: job.url,
        posted_at: job.posted_at,
      } : null}
      jobMissing={Boolean(jobId && !job)}
      isLoggedIn={!!user}
      hasProfile={hasProfile}
      currentProfile={currentProfile}
      currentProfileId={currentProfileId}
      unreadCount={unreadCount}
    />
    </>
  );
}

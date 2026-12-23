import { NextResponse } from 'next/server';
import { createSupabaseServer, createSupabaseService } from '@/lib/auth-server';
import { APPLICATION_SELECT_FULL, APPLICATION_SELECT_LEGACY, applicationStats, normaliseApplication, type ApplicationRow } from '@/lib/jobs/applications';

export interface DashboardSummary {
  onboardingCompleted:     boolean;
  onboardingRole:          string | null;
  onboardingVisaStatus:    string | null;
  onboardingJobStage:      string | null;
  onboardingAnzsco:        string | null;
  onboardingExperienceYrs: number | null;
  visaStep:                { step: number; status: string; startedAt: string | null } | null;
  reviewDue:               { skillId: string; pathId: string } | null;
  resumeStaleDays:         number | null;  // null = never analysed
  applicationCount:        number;
  interviewCount:          number;
  confirmedApplicationCount: number;
  unconfirmedApplicationCount: number;
  everInterviewCount:      number;
  offerCount:              number;
  acceptedCount:           number;
  startedCount:            number;
}

export async function GET() {
  const authSb = await createSupabaseServer();
  const { data: { user } } = await authSb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const uid = user.id;
  const sb = createSupabaseService();

  const [profile, visaRow, reviewRow, resumeRow, appCount, interviewCount, appRows] = await Promise.all([
    sb.from('profiles')
      .select('onboarding_completed, onboarding_role, onboarding_visa_status, onboarding_job_stage, onboarding_anzsco, onboarding_experience_years')
      .eq('id', uid)
      .maybeSingle(),

    sb.from('visa_tracker')
      .select('steps, started_at')
      .eq('user_id', uid)
      .maybeSingle(),

    sb.from('skill_progress')
      .select('skill_id, path_id')
      .eq('user_id', uid)
      .lte('next_review_at', new Date().toISOString())
      .limit(1)
      .maybeSingle(),

    sb.from('resume_analyses')
      .select('analysed_at')
      .eq('user_id', uid)
      .order('analysed_at', { ascending: false })
      .limit(1)
      .maybeSingle(),

    sb.from('job_applications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid),

    sb.from('job_applications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', uid)
      .eq('status', 'interview'),

    sb.from('job_applications')
      .select(APPLICATION_SELECT_FULL)
      .eq('user_id', uid)
      .limit(1000),
  ]);

  let rows = (appRows.data ?? []) as ApplicationRow[];
  if (appRows.error) {
    const legacy = await sb.from('job_applications')
      .select(APPLICATION_SELECT_LEGACY)
      .eq('user_id', uid)
      .limit(1000);
    rows = (legacy.data ?? []) as ApplicationRow[];
  }
  const stats = applicationStats(rows.map(normaliseApplication));

  let visaStep: DashboardSummary['visaStep'] = null;
  if (visaRow.data?.steps) {
    const steps = visaRow.data.steps as Record<string, { status: string }>;
    const inProgressKey = Object.keys(steps).find(k => steps[k]?.status === 'in_progress');
    if (inProgressKey) {
      visaStep = {
        step:      parseInt(inProgressKey, 10),
        status:    'in_progress',
        startedAt: visaRow.data.started_at ?? null,
      };
    }
  }

  const resumeStaleDays = resumeRow.data
    ? Math.floor((Date.now() - new Date(resumeRow.data.analysed_at).getTime()) / 86_400_000)
    : null;

  const summary: DashboardSummary = {
    onboardingCompleted:     profile.data?.onboarding_completed ?? false,
    onboardingRole:          profile.data?.onboarding_role ?? null,
    onboardingVisaStatus:    profile.data?.onboarding_visa_status ?? null,
    onboardingJobStage:      profile.data?.onboarding_job_stage ?? null,
    onboardingAnzsco:        profile.data?.onboarding_anzsco ?? null,
    onboardingExperienceYrs: profile.data?.onboarding_experience_years ?? null,
    visaStep,
    reviewDue:           reviewRow.data
      ? { skillId: reviewRow.data.skill_id, pathId: reviewRow.data.path_id }
      : null,
    resumeStaleDays,
    applicationCount:    appCount.count ?? stats.total,
    interviewCount:      interviewCount.count ?? stats.currentInterview,
    confirmedApplicationCount: stats.confirmed,
    unconfirmedApplicationCount: stats.unconfirmed || Math.max(0, (appCount.count ?? 0) - stats.confirmed),
    everInterviewCount:  stats.everInterviewed || (interviewCount.count ?? 0),
    offerCount:          stats.everOffered,
    acceptedCount:       stats.everAccepted,
    startedCount:        stats.everStarted,
  };

  return NextResponse.json(summary);
}

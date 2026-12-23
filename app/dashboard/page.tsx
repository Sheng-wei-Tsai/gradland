'use client';
import { Postcard } from '@/components/SectionIntro';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import EIcon from '@/components/icons/EIcon';
import { ReadinessPanel, useReadiness } from '@/components/ReadinessScore';
import GettingStartedChecklist from '@/components/GettingStartedChecklist';
import type { User } from '@supabase/supabase-js';
import { supabase, type SavedJob, type JobApplication } from '@/lib/supabase';

interface JobAlert {
  id: string;
  keywords: string;
  location: string;
  full_time: boolean;
  frequency: string;
  created_at: string;
}

// Maps onboarding_role → interview prep path slug
const ROLE_TO_PREP: Record<string, string> = {
  'frontend':      'junior-frontend',
  'fullstack':     'junior-fullstack',
  'backend':       'junior-backend',
  'data-engineer': 'data-engineer',
  'devops':        'devops-cloud',
  'mobile':        'react-native',
  'qa':            'qa-engineer',
};

// Maps job title keywords → nearest interview prep role
function inferPrepRole(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('devops') || t.includes('cloud') || t.includes('infrastructure')) return 'devops-cloud';
  if (t.includes('data') && (t.includes('engineer') || t.includes('analyst')))    return 'data-engineer';
  if (t.includes('mobile') || t.includes('ios') || t.includes('android'))         return 'react-native';
  if (t.includes('qa') || t.includes('test') || t.includes('quality'))            return 'qa-engineer';
  if (t.includes('front') || t.includes('react') || t.includes('vue') || t.includes('angular')) return 'junior-frontend';
  if (t.includes('back') || t.includes('node') || t.includes('python') || t.includes('java')) return 'junior-backend';
  return 'junior-fullstack';
}

const STATUS_COLORS: Record<string, string> = {
  applied:   'var(--terracotta)',
  interview: 'var(--gold)',
  offer:     'var(--jade)',
  rejected:  'var(--vermilion)',
  withdrawn: 'var(--text-muted)',
};
const STATUS_LABELS: Record<string, string> = {
  applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Rejected', withdrawn: 'Withdrawn',
};

export default function DashboardPage() {
  const { user, loading, reopenOnboarding } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  if (loading || !user) return null;
  return <Overview key={user.id} user={user} reopenOnboarding={reopenOnboarding} />;
}

function Overview({ user, reopenOnboarding }: { user: User; reopenOnboarding: () => void }) {
  const readiness = useReadiness();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [savedJobs, setSavedJobs]         = useState<SavedJob[]>([]);
  const [applications, setApplications]   = useState<JobApplication[]>([]);
  const [alerts, setAlerts]               = useState<JobAlert[]>([]);
  const [activeTab, setActiveTab]         = useState<'saved' | 'applications' | 'alerts'>('saved');
  const [dataLoading, setDataLoading]     = useState(true);
  const [actionError, setActionError]     = useState<string | null>(null);
  const [onboardingRole, setOnboardingRole]     = useState<string | null>(null);
  const [onboardingDone, setOnboardingDone]     = useState(false);
  const [hasResume, setHasResume]               = useState(false);
  const [hasSkills, setHasSkills]               = useState(false);

  useEffect(() => {
    let current = true;
    Promise.all([
      supabase.from('saved_jobs').select('id,job_id,title,company,location,salary,url').eq('user_id', user.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('job_applications').select('id,job_id,title,company,url,status,applied_at').eq('user_id', user.id).order('applied_at', { ascending: false }).limit(200),
      supabase.from('job_alerts').select('id,keywords,location,full_time,frequency,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50),
      supabase.from('profiles').select('onboarding_role, onboarding_completed').eq('id', user.id).maybeSingle(),
      supabase.from('resume_analyses').select('id').eq('user_id', user.id).limit(1).maybeSingle(),
      supabase.from('skill_progress').select('id').eq('user_id', user.id).limit(1).maybeSingle(),
    ]).then(results => {
      if (!current) return;
      if (results.some(result => result.error)) throw new Error();
      const [saved, apps, alts, profile, resume, skills] = results;
      setSavedJobs((saved.data ?? []) as unknown as SavedJob[]);
      setApplications((apps.data ?? []) as unknown as JobApplication[]);
      setAlerts(alts.data ?? []);
      setOnboardingRole(profile.data?.onboarding_role ?? null);
      setOnboardingDone(profile.data?.onboarding_completed ?? false);
      setHasResume(!!resume.data);
      setHasSkills(!!skills.data);
    }).catch(() => { if (current) setFailed(true); })
      .finally(() => { if (current) setDataLoading(false); });
    return () => { current = false; };
  }, [user.id, attempt]);

  const unsaveJob = async (jobId: string) => {
    setActionError(null);
    const { error } = await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', jobId);
    if (error) { setActionError('Could not remove saved job. Please try again.'); return; }
    setSavedJobs(prev => prev.filter(j => j.job_id !== jobId));
  };

  const addToTracker = async (job: SavedJob) => {
    const alreadyTracked = applications.some(a => a.job_id === job.job_id);
    if (alreadyTracked) return;
    setActionError(null);
    const { data, error } = await supabase.from('job_applications').insert({
      user_id: user.id, job_id: job.job_id,
      title: job.title, company: job.company, url: job.url, status: 'applied',
    }).select('id,job_id,title,company,url,status,applied_at').maybeSingle();
    if (error || !data) { setActionError('Could not add job to tracker. Please try again.'); return; }
    setApplications(prev => [data as unknown as JobApplication, ...prev]);
  };

  const updateStatus = async (appId: string, status: JobApplication['status']) => {
    setActionError(null);
    const { error } = await supabase.from('job_applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', appId)
      .eq('user_id', user.id);
    if (error) { setActionError('Could not update application status. Please try again.'); return; }
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
  };

  const hasJob = applications.length > 0 || savedJobs.length > 0;
  // Interview sessions aren't tracked, so they don't gate completion.
  const showChecklist = !(onboardingDone && hasResume && hasSkills && hasJob);
  const boost = readiness.data?.boostAction;
  const inChecklist = showChecklist && (boost?.href === '/interview-prep' ||
    (!hasResume && boost?.href === '/dashboard/resume-analyser') ||
    (!hasSkills && !!boost?.href.startsWith('/learn')));

  return (
    <div className="dashboard-overview">
      <div className="overview-heading">
        {user.user_metadata?.avatar_url && (
          <Image src={user.user_metadata.avatar_url} alt="avatar" width={48} height={48} priority style={{ borderRadius: '50%' }} />
        )}
        <div>
          <h1>Welcome back</h1>
          <p>{user.user_metadata?.full_name ?? user.email}</p>
          <button onClick={reopenOnboarding}>Edit preferences</button>
        </div>
        <Postcard scene="hills" />
      </div>

      {dataLoading ? (
        <div className="overview-loading" role="status">Loading dashboard…</div>
      ) : failed ? (
        <div role="alert">Couldn’t load your dashboard. <button onClick={() => {
          setDataLoading(true);
          setFailed(false);
          setAttempt(n => n + 1);
        }}>Try again</button></div>
      ) : (
        <>
          {showChecklist && (
            <GettingStartedChecklist hasResume={hasResume} hasSkills={hasSkills}
              hasInterview={false} hasJob={hasJob} onboardingDone={onboardingDone}
              boost={boost} onSetup={reopenOnboarding} />
          )}

          <div className="overview-line">
            <h2>Job search progress</h2>
            <Link href="/dashboard/profile">View full profile →</Link>
          </div>
          <dl className="overview-stats">
            {[
              { label: 'Saved Jobs', value: savedJobs.length },
              { label: 'Applications', value: applications.length },
              { label: 'Interviews', value: applications.filter(a => a.status === 'interview').length },
              { label: 'Offers', value: applications.filter(a => a.status === 'offer').length },
            ].map(stat => (
              <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
            ))}
          </dl>
          <ReadinessPanel {...readiness} overview hideBoost={inChecklist} />

          <section className="overview-tools">
            <h2>Career tools</h2>
            <div className="career-tools-grid">
              {([
                ['resume', 'Resume Analyser', 'AI feedback for the AU IT job market', '/dashboard/resume-analyser'],
                ['target', 'Interview Prep', 'Practise with Alex, your AI mentor', `/interview-prep/${ROLE_TO_PREP[onboardingRole ?? ''] ?? 'junior-fullstack'}`],
                ['map', 'AU IT Insights', 'Salaries, visas, skill map & more', '/au-insights'],
                ['passport', 'Visa Journey Tracker', 'Track your 482 / Skills in Demand visa', '/dashboard/visa-tracker'],
              ] as const).map(([icon, title, description, href]) => (
                <Link key={href} href={href} className="career-tool-card">
                  <EIcon name={icon} size={26} />
                  <span><strong>{title}</strong><small>{description}</small></span>
                </Link>
              ))}
            </div>
          </section>

          <div className="dashboard-tabs" role="group" aria-label="Job tracker">
            {([
              ['saved', 'Saved', savedJobs.length],
              ['applications', 'Applications', applications.length],
              ['alerts', 'Alerts', alerts.length],
            ] as const).map(([tab, label, count]) => (
              <button key={tab} aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)}>
                {label} ({count})
              </button>
            ))}
          </div>

          {actionError && (
            <div role="alert" style={{ padding: '0.7rem 1rem', marginBottom: '0.85rem', borderRadius: '10px', border: '1px solid var(--vermilion)', background: 'rgba(192,40,28,0.08)', color: 'var(--vermilion)', fontSize: '0.85rem' }}>
              {actionError}
            </div>
          )}

          {/* Saved Jobs Tab */}
          {activeTab === 'saved' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', paddingBottom: '4rem' }}>
              {savedJobs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '16px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}><EIcon name="heart" size={36} /></div>
                  <p style={{ fontFamily: 'var(--font-lora), serif', fontWeight: 600, color: 'var(--brown-dark)', fontSize: '1rem', marginBottom: '0.4rem' }}>Nothing saved yet</p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '36ch', margin: '0 auto 1.2rem' }}>
                    Hit the heart on any job listing to save it here for later.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left', maxWidth: '280px', margin: '0 auto 1.25rem' }}>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.3rem' }}>Popular searches</p>
                    {[
                      { role: 'Junior Full Stack', loc: 'Sydney', keywords: 'junior+full+stack' },
                      { role: 'DevOps Engineer', loc: 'Melbourne', keywords: 'devops+engineer' },
                      { role: 'Data Engineer', loc: 'Brisbane', keywords: 'data+engineer' },
                    ].map(s => (
                      <Link className="overview-search" key={s.role} href={`/jobs?keywords=${s.keywords}`}
                        style={{ fontSize: '0.85rem', color: 'var(--jade)', textDecoration: 'none', padding: '0.4rem 0.6rem', border: '1px solid var(--parchment)', borderRadius: '8px', background: 'var(--cream)' }}>
                        <span aria-hidden="true">→</span><span>{s.role} · {s.loc}</span>
                      </Link>
                    ))}
                  </div>
                  <Link href="/jobs" style={{ padding: '0.55rem 1.3rem', borderRadius: '99px', background: 'var(--ink)', color: 'var(--cream)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none' }}>
                    Browse all jobs →
                  </Link>
                </div>
              ) : savedJobs.map(job => (
                <div key={job.id} style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.2rem 1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-lora), serif', fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '0.25rem' }}>
                        {job.title}
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        {job.company} · {job.location} {job.salary ? `· ${job.salary}` : ''}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {(() => {
                        const alreadyTracked = applications.some(a => a.job_id === job.job_id);
                        return (
                          <button
                            type="button"
                            disabled={alreadyTracked}
                            onClick={() => addToTracker(job)}
                            style={{
                              padding: '0.35rem 0.8rem', borderRadius: '99px',
                              border: '1px solid var(--parchment)',
                              background: alreadyTracked ? 'var(--cream)' : 'var(--warm-white)',
                              fontSize: '0.8rem',
                              cursor: alreadyTracked ? 'default' : 'pointer',
                              color: alreadyTracked ? 'var(--jade)' : 'var(--text-secondary)',
                              fontWeight: alreadyTracked ? 600 : 400,
                            }}
                          >
                            {alreadyTracked ? 'Tracked ✓' : '+ Track'}
                          </button>
                        );
                      })()}
                      <a href={job.url} target="_blank" rel="noopener noreferrer" style={{
                        padding: '0.35rem 0.8rem', borderRadius: '99px',
                        background: 'var(--ink)', color: 'var(--cream)',
                        fontSize: '0.8rem', textDecoration: 'none',
                      }}>Apply →</a>
                      <button onClick={() => unsaveJob(job.job_id)} style={{
                        padding: '0.35rem 0.8rem', borderRadius: '99px',
                        border: 'var(--panel-border)', background: 'var(--cream)',
                        fontSize: '0.8rem', cursor: 'pointer', color: 'var(--vermilion)',
                      }}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Alerts Tab */}
          {activeTab === 'alerts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', paddingBottom: '4rem' }}>
              {alerts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '16px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}><EIcon name="bell" size={36} /></div>
                  <p style={{ fontFamily: 'var(--font-lora), serif', fontWeight: 600, color: 'var(--brown-dark)', fontSize: '1rem', marginBottom: '0.4rem' }}>No saved searches yet</p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '38ch', margin: '0 auto 1.2rem' }}>
                    Search for jobs and click <strong>"Save this search"</strong> to get notified about new listings that match.
                  </p>
                  <Link href="/jobs" style={{ padding: '0.55rem 1.3rem', borderRadius: '99px', background: 'var(--ink)', color: 'var(--cream)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none' }}>
                    Go to job search →
                  </Link>
                </div>
              ) : alerts.map(alert => (
                <div key={alert.id} style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.2rem 1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-lora), serif', fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '0.25rem' }}>
                        {alert.keywords}
                      </h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {alert.location}{alert.full_time ? ' · Full-time' : ''} · {alert.frequency}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/jobs?keywords=${encodeURIComponent(alert.keywords)}&location=${encodeURIComponent(alert.location)}`}
                        style={{ padding: '0.35rem 0.8rem', borderRadius: '99px', background: 'var(--parchment)', color: 'var(--text-secondary)', fontSize: '0.8rem', textDecoration: 'none' }}>
                        Search
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setActionError(null);
                          try {
                            const res = await fetch(`/api/alerts?id=${encodeURIComponent(alert.id)}`, { method: 'DELETE' });
                            if (!res.ok) throw new Error();
                            setAlerts(prev => prev.filter(a => a.id !== alert.id));
                          } catch {
                            setActionError('Could not delete alert. Please try again.');
                          }
                        }}
                        style={{ padding: '0.35rem 0.8rem', borderRadius: '99px', border: 'var(--panel-border)', background: 'var(--cream)', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--vermilion)' }}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Applications Tab */}
          {activeTab === 'applications' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', paddingBottom: '4rem' }}>
              {applications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '16px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}><EIcon name="briefcase" size={36} /></div>
                  <p style={{ fontFamily: 'var(--font-lora), serif', fontWeight: 600, color: 'var(--brown-dark)', fontSize: '1rem', marginBottom: '0.4rem' }}>No applications yet</p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '40ch', margin: '0 auto 1.2rem' }}>
                    Save a job from the listings, then click <strong>"+ Track"</strong> to move it here and track your application status.
                  </p>
                  <Link href="/jobs" style={{ padding: '0.55rem 1.3rem', borderRadius: '99px', background: 'var(--ink)', color: 'var(--cream)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none' }}>
                    Find jobs to apply →
                  </Link>
                </div>
              ) : applications.map(app => (
                <div key={app.id} style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.2rem 1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-lora), serif', fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '0.2rem' }}>
                        {app.title}
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        {app.company} · Applied {new Date(app.applied_at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <select value={app.status} onChange={e => updateStatus(app.id, e.target.value as JobApplication['status'])} aria-label={`Status for ${app.title} at ${app.company}`} style={{
                        padding: '0.3rem 0.7rem', borderRadius: '99px',
                        border: `1.5px solid ${STATUS_COLORS[app.status]}`,
                        color: STATUS_COLORS[app.status], fontWeight: 600,
                        fontSize: '0.82rem', background: 'var(--warm-white)', cursor: 'pointer',
                      }}>
                        {Object.entries(STATUS_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>{label}</option>
                        ))}
                      </select>
                      {app.status === 'interview' && (
                        <Link href={`/interview-prep/${inferPrepRole(app.title)}`}
                          style={{ padding: '0.3rem 0.8rem', borderRadius: '99px', background: 'var(--tint)', color: 'var(--jade)', border: '1px solid var(--parchment)', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>
                          <EIcon name="target" /> Prep for interview
                        </Link>
                      )}
                      <a href={app.url} target="_blank" rel="noopener noreferrer" style={{
                        padding: '0.3rem 0.7rem', borderRadius: '99px',
                        background: 'var(--parchment)', color: 'var(--text-secondary)',
                        fontSize: '0.8rem', textDecoration: 'none',
                      }}>View</a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

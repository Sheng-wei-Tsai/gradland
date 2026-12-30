'use client';
import { Postcard } from '@/components/SectionIntro';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import EIcon from '@/components/icons/EIcon';
import { ReadinessPanel, useReadiness } from '@/components/ReadinessScore';
import GettingStartedChecklist from '@/components/GettingStartedChecklist';
import type { User } from '@supabase/supabase-js';
import { supabase, type SavedJob } from '@/lib/supabase';
import {
  APPLICATION_SELECT_FULL,
  APPLICATION_SELECT_LEGACY,
  APPLICATION_STATUSES,
  NETWORK_RESULTS,
  FIT_LABELS,
  ROLE_FITS,
  STATUS_LABELS,
  applicationStats,
  networkHrefForJob,
  normaliseApplication,
  type ApplicationRow,
  type ApplicationStatus,
  type RoleFit,
  type TrackedApplication,
} from '@/lib/jobs/applications';
import { inferPrepRole, nextJobStep, sortForTracker } from '@/lib/jobs/next-step';
import { describeSavedSearch, savedSearchHref, type SavedSearchRecord } from '@/lib/jobs/saved-search';

interface JobAlert extends SavedSearchRecord {
  id: string;
  keywords: string;
  location: string;
  full_time: boolean;
  frequency: string;
  created_at: string;
}

type Tab = 'applications' | 'saved' | 'alerts';

/** Cards shown before "Show all", so a long list doesn't bury the rest of the page. */
const PREVIEW = 8;

const ROLE_TO_PREP: Record<string, string> = {
  'frontend':      'junior-frontend',
  'fullstack':     'junior-fullstack',
  'backend':       'junior-backend',
  'data-engineer': 'data-engineer',
  'devops':        'devops-cloud',
  'mobile':        'react-native',
  'qa':            'qa-engineer',
};

const STATUS_COLORS: Record<string, string> = {
  applied:   'var(--terracotta)',
  interview: 'var(--gold)',
  offer:     'var(--jade)',
  accepted:  'var(--jade)',
  started:   'var(--jade)',
  rejected:  'var(--vermilion)',
  withdrawn: 'var(--text-muted)',
};

function formatDay(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
}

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
  const [applications, setApplications]   = useState<TrackedApplication[]>([]);
  const [alerts, setAlerts]               = useState<JobAlert[]>([]);
  const [activeTab, setActiveTab]         = useState<Tab>('applications');
  const [showAll, setShowAll]             = useState(false);
  const tabChosen = useRef(false);
  const [dataLoading, setDataLoading]     = useState(true);
  const [actionError, setActionError]     = useState<string | null>(null);
  const [onboardingRole, setOnboardingRole]     = useState<string | null>(null);
  const [onboardingDone, setOnboardingDone]     = useState(false);
  const [hasResume, setHasResume]               = useState(false);
  const [hasSkills, setHasSkills]               = useState(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('tab');
    if (requested === 'applications' || requested === 'saved' || requested === 'alerts') {
      tabChosen.current = true;
      setActiveTab(requested);
    }
    let current = true;
    const loadApps = async () => {
      const full = await supabase.from('job_applications').select(APPLICATION_SELECT_FULL).eq('user_id', user.id).order('applied_at', { ascending: false }).limit(200);
      if (!full.error) return full;
      return supabase.from('job_applications').select(APPLICATION_SELECT_LEGACY).eq('user_id', user.id).order('applied_at', { ascending: false }).limit(200);
    };
    const loadAlerts = async () => {
      const full = await supabase.from('job_alerts').select('id,keywords,location,full_time,frequency,created_at,filters,entry,rights,employment_type,remote,posted_days,salary_min,sort').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
      if (!full.error) return full;
      return supabase.from('job_alerts').select('id,keywords,location,full_time,frequency,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
    };

    Promise.all([
      supabase.from('saved_jobs').select('id,job_id,title,company,location,salary,url').eq('user_id', user.id).order('created_at', { ascending: false }).limit(200),
      loadApps(),
      loadAlerts(),
      supabase.from('profiles').select('onboarding_role, onboarding_completed').eq('id', user.id).maybeSingle(),
      supabase.from('resume_analyses').select('id').eq('user_id', user.id).limit(1).maybeSingle(),
      supabase.from('skill_progress').select('id').eq('user_id', user.id).limit(1).maybeSingle(),
    ]).then(results => {
      if (!current) return;
      if (results.some(result => result.error)) throw new Error();
      const [saved, apps, alts, profile, resume, skills] = results;
      setSavedJobs((saved.data ?? []) as unknown as SavedJob[]);
      setApplications(sortForTracker(((apps.data ?? []) as ApplicationRow[]).map(normaliseApplication)));
      if (!tabChosen.current && !apps.data?.length && saved.data?.length) setActiveTab('saved');
      setAlerts((alts.data ?? []) as JobAlert[]);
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

  const confirmSaved = async (job: SavedJob) => {
    const alreadyTracked = applications.some(a => a.jobId === job.job_id && a.confirmed);
    if (alreadyTracked) return;
    setActionError(null);
    try {
      const res = await fetch('/api/dashboard/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirm: true, job_id: job.job_id, title: job.title, company: job.company, url: job.url, source: null,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.application) throw new Error();
      setApplications(prev => {
        const next = prev.filter(a => a.jobId !== job.job_id);
        return [body.application as TrackedApplication, ...next];
      });
    } catch {
      setActionError('Could not confirm the application. Please try again.');
    }
  };

  const patchApplication = async (id: string, payload: Record<string, unknown>) => {
    setActionError(null);
    try {
      const res = await fetch('/api/dashboard/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.application) throw new Error();
      setApplications(prev => prev.map(a => a.id === id ? body.application as TrackedApplication : a));
    } catch {
      setActionError('Could not update application. Please try again.');
    }
  };

  const openTab = (tab: Tab) => {
    tabChosen.current = true;
    setActiveTab(tab);
    setShowAll(false);
  };

  const stats = applicationStats(applications);
  const step = nextJobStep(applications, savedJobs.map(j => j.job_id));
  const shown = activeTab === 'applications' ? applications.length : activeTab === 'saved' ? savedJobs.length : 0;
  const hasJob = applications.length > 0 || savedJobs.length > 0;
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
          <button onClick={reopenOnboarding}>Edit preferences</button>{' · '}
          <Link href="/dashboard/profile">Full profile</Link>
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
          <section className="overview-next" aria-labelledby="next-step">
            <div>
              <small>Your next step</small>
              <h2 id="next-step">{step.title}</h2>
              <p>{step.body}</p>
            </div>
            {step.href
              ? <Link href={step.href}>{step.cta} →</Link>
              : <a href="#job-tracker" onClick={() => openTab(step.tab!)}>{step.cta} ↓</a>}
          </section>

          <div className="overview-line" id="job-tracker">
            <h2>Your applications</h2>
            <Link href="/jobs">See new jobs →</Link>
          </div>
          <dl className="overview-stats">
            {[
              { label: 'Confirmed', value: stats.confirmed },
              { label: 'Interviewed', value: stats.everInterviewed },
              { label: 'Offers', value: stats.everOffered },
              { label: 'Started', value: stats.everStarted },
            ].map(stat => (
              <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
            ))}
          </dl>

          <div className="dashboard-tabs" role="group" aria-label="Job tracker">
            {([
              ['applications', 'Applications', applications.length],
              ['saved', 'Saved', savedJobs.length],
              ['alerts', 'Saved searches', alerts.length],
            ] as const).map(([tab, label, count]) => (
              <button key={tab} aria-pressed={activeTab === tab} onClick={() => openTab(tab)}>
                {label} ({count})
              </button>
            ))}
          </div>

          {actionError && (
            <div role="alert" style={{ padding: '0.7rem 1rem', marginBottom: '0.85rem', borderRadius: '10px', border: '1px solid var(--vermilion)', background: 'rgba(192,40,28,0.08)', color: 'var(--vermilion)', fontSize: '0.85rem' }}>
              {actionError}
            </div>
          )}

          {activeTab === 'saved' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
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
              ) : (showAll ? savedJobs : savedJobs.slice(0, PREVIEW)).map(job => (
                <div key={job.id} className="job-track-card">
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
                        const alreadyTracked = applications.some(a => a.jobId === job.job_id && a.confirmed);
                        return (
                          <button
                            type="button"
                            disabled={alreadyTracked}
                            onClick={() => confirmSaved(job)}
                            className="job-util-btn"
                          >
                            {alreadyTracked ? 'Confirmed ✓' : 'Confirm submitted'}
                          </button>
                        );
                      })()}
                      <a href={job.url} target="_blank" rel="noopener noreferrer" className="job-apply-link">Apply →</a>
                      <Link href={networkHrefForJob(job.job_id)} className="job-util-btn">Ask about this role</Link>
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

          {activeTab === 'alerts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {alerts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '16px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}><EIcon name="bell" size={36} /></div>
                  <p style={{ fontFamily: 'var(--font-lora), serif', fontWeight: 600, color: 'var(--brown-dark)', fontSize: '1rem', marginBottom: '0.4rem' }}>No saved searches yet</p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '38ch', margin: '0 auto 1.2rem' }}>
                    Search for jobs and click <strong>"Save this search"</strong> to keep the same filters for later. This stores the search; it does not send email.
                  </p>
                  <Link href="/jobs" style={{ padding: '0.55rem 1.3rem', borderRadius: '99px', background: 'var(--ink)', color: 'var(--cream)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none' }}>
                    Go to job search →
                  </Link>
                </div>
              ) : alerts.map(alert => (
                <div key={alert.id} className="job-track-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-lora), serif', fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '0.25rem' }}>
                        {alert.keywords}
                      </h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {describeSavedSearch(alert)}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={savedSearchHref(alert)}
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

          {activeTab === 'applications' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {stats.unconfirmed > 0 && (
                <p className="job-legacy-note">
                  {stats.unconfirmed} unconfirmed. Rows saved before confirmation was required are marked unconfirmed. Confirm only if you submitted the application. Interview is kept after a later offer or rejection, and is never inferred from a later stage.
                </p>
              )}
              {applications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1.5rem', background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '16px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}><EIcon name="briefcase" size={36} /></div>
                  <p style={{ fontFamily: 'var(--font-lora), serif', fontWeight: 600, color: 'var(--brown-dark)', fontSize: '1rem', marginBottom: '0.4rem' }}>No applications yet</p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '40ch', margin: '0 auto 1.2rem' }}>
                    Open a listing, submit on the employer page, then confirm here. Later stages stay on the same record.
                  </p>
                  <Link href="/jobs" style={{ padding: '0.55rem 1.3rem', borderRadius: '99px', background: 'var(--ink)', color: 'var(--cream)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none' }}>
                    Find jobs to apply →
                  </Link>
                </div>
              ) : (showAll ? applications : applications.slice(0, PREVIEW)).map(app => (
                <article key={app.id} className="job-track-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-lora), serif', fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '0.2rem' }}>
                        {app.title}
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        {app.company}
                        {app.source ? ` · ${app.source}` : ''}
                        {` · ${FIT_LABELS[app.roleFit]}`}
                      </p>
                      <p className="job-stage-history">
                        {app.legacyUnconfirmed ? 'Unconfirmed legacy record' : 'Confirmed submission'}
                        {app.confirmed && formatDay(app.appliedAt) ? ` · applied ${formatDay(app.appliedAt)}` : ''}
                        {app.interviewRecorded ? ` · interviewed${formatDay(app.interviewAt) ? ` ${formatDay(app.interviewAt)}` : ''}` : ' · interview not recorded'}
                        {app.everOffered ? ` · offer${formatDay(app.offerAt) ? ` ${formatDay(app.offerAt)}` : ''}` : ''}
                        {app.everAccepted ? ` · accepted${formatDay(app.acceptedAt) ? ` ${formatDay(app.acceptedAt)}` : ''}` : ''}
                        {app.everStarted ? ` · started${formatDay(app.startedAt) ? ` ${formatDay(app.startedAt)}` : ''}` : ''}
                      </p>
                    </div>
                    <div className="job-track-controls">
                      {app.legacyUnconfirmed && (
                        <button type="button" className="job-util-btn" onClick={() => patchApplication(app.id, { confirm: true })}>
                          Confirm submitted
                        </button>
                      )}
                      <label className="visually-hidden" htmlFor={`status-${app.id}`}>Status for {app.title} at {app.company}</label>
                      <select id={`status-${app.id}`} value={app.status} onChange={e => patchApplication(app.id, { status: e.target.value as ApplicationStatus })} aria-label={`Status for ${app.title} at ${app.company}`} style={{
                        padding: '0.3rem 0.7rem', borderRadius: '99px',
                        border: `1.5px solid ${STATUS_COLORS[app.status]}`,
                        color: STATUS_COLORS[app.status], fontWeight: 600,
                        fontSize: '0.82rem', background: 'var(--warm-white)', cursor: 'pointer',
                      }}>
                        {APPLICATION_STATUSES.map(val => (
                          <option key={val} value={val}>{STATUS_LABELS[val]}</option>
                        ))}
                      </select>
                      <label>Networking outcome
                        <select value={app.networkResult} onChange={e => patchApplication(app.id, { networking_result: e.target.value })}>
                          {Object.entries(NETWORK_RESULTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                      </label>
                      <label>How you found it
                        <input key={app.source ?? ''} defaultValue={app.source ?? ''} maxLength={80}
                          placeholder="e.g. alumni, job board" onBlur={e => {
                            const source = e.target.value.trim();
                            if (source !== (app.source ?? '')) void patchApplication(app.id, { source });
                          }} />
                      </label>
                      <label className="visually-hidden" htmlFor={`fit-${app.id}`}>Role fit for {app.title}</label>
                      <select id={`fit-${app.id}`} value={app.roleFit} onChange={e => patchApplication(app.id, { role_fit: e.target.value as RoleFit })} aria-label={`Role fit for ${app.title}`}>
                        {ROLE_FITS.map(fit => <option key={fit} value={fit}>{FIT_LABELS[fit]}</option>)}
                      </select>
                      {app.status === 'interview' && (
                        <Link href={`/interview-prep/${inferPrepRole(app.title)}`}
                          style={{ padding: '0.3rem 0.8rem', borderRadius: '99px', background: 'var(--tint)', color: 'var(--jade)', border: '1px solid var(--parchment)', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>
                          <EIcon name="target" /> Prep for interview
                        </Link>
                      )}
                      {(app.status === 'rejected' || app.status === 'withdrawn') && (
                        <button type="button" className="job-util-btn" onClick={() => patchApplication(app.id, { status: 'applied' })}>
                          Recover to applied
                        </button>
                      )}
                      <Link href={networkHrefForJob(app.jobId)} className="job-util-btn">Ask about this role</Link>
                      <a href={app.url} target="_blank" rel="noopener noreferrer" style={{
                        padding: '0.3rem 0.7rem', borderRadius: '99px',
                        background: 'var(--parchment)', color: 'var(--text-secondary)',
                        fontSize: '0.8rem', textDecoration: 'none',
                      }}>View</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!showAll && shown > PREVIEW && (
            <button type="button" className="job-util-btn overview-more" onClick={() => setShowAll(true)}>
              Show all {shown}
            </button>
          )}

          {showChecklist && (
            <GettingStartedChecklist hasResume={hasResume} hasSkills={hasSkills}
              hasInterview={false} hasJob={hasJob} onboardingDone={onboardingDone}
              boost={boost} onSetup={reopenOnboarding} />
          )}

          <section className="overview-tools">
            <h2>Career tools</h2>
            <div className="career-tools-grid">
              {([
                ['resume', 'Resume Analyser', 'AI feedback for the AU IT job market', '/dashboard/resume-analyser'],
                ['target', 'Interview Prep', 'Practise with Alex, your AI mentor', `/interview-prep/${ROLE_TO_PREP[onboardingRole ?? ''] ?? 'junior-fullstack'}`],
                ['chart', 'Australian IT market', 'Job ads, work rights and salaries', '/au-insights'],
                ['passport', 'Visa Journey Tracker', 'Track your 482 / Skills in Demand visa', '/dashboard/visa-tracker'],
              ] as const).map(([icon, title, description, href]) => (
                <Link key={href} href={href} className="career-tool-card">
                  <EIcon name={icon} size={26} />
                  <span><strong>{title}</strong><small>{description}</small></span>
                </Link>
              ))}
            </div>
          </section>

          <ReadinessPanel {...readiness} overview hideBoost={inChecklist} />

        </>
      )}
    </div>
  );
}

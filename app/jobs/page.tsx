'use client';
import SectionIntro from '@/components/SectionIntro';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import BackToTop from '@/components/BackToTop';
import type { FeaturedListing } from '../api/jobs/listings/route';
import type { JobListing, JobsResponse } from '@/lib/jobs/query';
import { JobCard, JobDetailModal } from './components/JobCard';
import FeaturedJobCard from './components/FeaturedJobCard';
import JobFilters from './components/JobFilters';
import { DEFAULT_FILTERS, LOCATION_OPTIONS, filtersFromSearchParams, buildJobsParams, postedGroup, updatedLabel, type JobFilters as Filters } from './jobs-ui';
import { alertInsertPayload } from '@/lib/jobs/saved-search';
import { newSinceLabel, readNewSince, recordJobsVisit, type NewSince } from '@/lib/jobs/last-visit';

const PREFS_KEY = 'jobs-filters-v2';

function loadPrefs(): Filters {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_FILTERS, ...JSON.parse(raw) } : DEFAULT_FILTERS;
  } catch { return DEFAULT_FILTERS; }
}

function savePrefs(f: Filters) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(f)); } catch { /* storage unavailable */ }
}

function SkeletonCard() {
  const bar = (w: string, h = '0.9rem') => (
    <div style={{
      width: w, height: h, borderRadius: '6px', marginBottom: '0.6rem',
      background: 'linear-gradient(90deg, var(--parchment) 25%, var(--warm-white) 50%, var(--parchment) 75%)',
      backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite linear',
    }} />
  );
  return <div className="job-card" aria-hidden="true">{bar('60%', '1.1rem')}{bar('40%')}{bar('85%')}{bar('30%', '2rem')}</div>;
}

export default function JobsPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [filters, setFilters]   = useState<Filters | null>(null);   // null until prefs load (avoids hydration mismatch)
  const [jobs, setJobs]         = useState<JobListing[]>([]);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [hasMore, setHasMore]   = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [status, setStatus]     = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError]       = useState('');
  const [featured, setFeatured] = useState<FeaturedListing[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<JobListing | null>(null);
  const [toast, setToast]       = useState<string | null>(null);
  const [alertSaved, setAlertSaved] = useState(false);
  const [pendingApply, setPendingApply] = useState<JobListing | null>(null);
  const [confirmJob, setConfirmJob] = useState<JobListing | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [newSince, setNewSince] = useState<NewSince | null>(null);
  const [newCount, setNewCount] = useState<number | null>(null);
  const [onlyNew, setOnlyNew]   = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters(filtersFromSearchParams(loadPrefs(), params));
    setNewSince(readNewSince());
  }, []);

  const load = useCallback(async (f: Filters, p: number, since: string | null) => {
    const id = ++requestId.current;
    if (p === 1) setStatus('loading'); else setLoadingMore(true);
    setError('');
    try {
      const res = await fetch(`/api/jobs?${buildJobsParams(f, p, since)}`);
      const data = await res.json() as JobsResponse & { error?: string };
      if (id !== requestId.current) return;                      // a newer search superseded this one
      if (!res.ok) throw new Error(data.error || 'Could not load jobs. Please try again.');
      setJobs(prev => p === 1 ? data.jobs : [...prev, ...data.jobs.filter(j => !prev.some(x => x.id === j.id))]);
      setTotal(data.total);
      setPage(data.page);
      setHasMore(data.hasMore);
      setLastUpdated(data.lastUpdated);
      setStatus('ready');
      recordJobsVisit();
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e instanceof Error ? e.message : 'Could not load jobs.');
      if (p === 1) setStatus('error');
    } finally {
      if (id === requestId.current) setLoadingMore(false);
    }
  }, []);

  const sinceFilter = onlyNew && newSince ? newSince.since : null;

  useEffect(() => {
    if (!filters) return;
    savePrefs(filters);
    setAlertSaved(false);
    load(filters, 1, sinceFilter);
  }, [filters, load, sinceFilter]);

  useEffect(() => {
    if (!filters || !newSince) return;
    let current = true;
    setNewCount(null);
    fetch(`/api/jobs?${buildJobsParams(filters, 1, newSince.since)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then((d: JobsResponse) => { if (current && d.since) setNewCount(d.total); })
      .catch(() => { /* a hint beside the results, which report their own errors */ });
    return () => { current = false; };
  }, [filters, newSince]);

  useEffect(() => {
    fetch('/api/jobs/listings')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => setFeatured(d.listings ?? []))
      .catch(() => setFeatured([]));                            // featured section is optional
  }, []);

  useEffect(() => {
    if (!user) { setSavedIds(new Set()); return; }
    supabase.from('saved_jobs').select('job_id').eq('user_id', user.id).limit(500)
      .then(({ data }) => { if (data) setSavedIds(new Set(data.map(r => r.job_id))); });
  }, [user]);

  const onSaveToggle = useCallback(async (job: JobListing) => {
    if (!user) { router.push('/login'); return; }
    if (savedIds.has(job.id)) {
      setSavedIds(prev => { const s = new Set(prev); s.delete(job.id); return s; });
      const { error: e } = await supabase.from('saved_jobs').delete().eq('user_id', user.id).eq('job_id', job.id);
      if (e) { setSavedIds(prev => new Set(prev).add(job.id)); setToast('Could not remove — try again.'); }
    } else {
      setSavedIds(prev => new Set(prev).add(job.id));
      const { error: e } = await supabase.from('saved_jobs').insert({
        user_id: user.id, job_id: job.id, title: job.title, company: job.company, location: job.location,
        salary: job.salary, url: job.url, description: job.description.slice(0, 4000),
        category: 'IT', contract_type: job.employment_type,
      });
      if (e) { setSavedIds(prev => { const s = new Set(prev); s.delete(job.id); return s; }); setToast('Could not save — try again.'); }
    }
  }, [user, savedIds, router]);

  const onOpenApply = useCallback((job: JobListing) => {
    setSelected(null);
    setPendingApply(job);
    setConfirmError(null);
  }, []);

  useEffect(() => {
    const maybeConfirm = () => {
      if (!pendingApply || document.hidden) return;
      setConfirmJob(pendingApply);
    };
    window.addEventListener('focus', maybeConfirm);
    document.addEventListener('visibilitychange', maybeConfirm);
    return () => {
      window.removeEventListener('focus', maybeConfirm);
      document.removeEventListener('visibilitychange', maybeConfirm);
    };
  }, [pendingApply]);

  const confirmSubmitted = useCallback(async () => {
    if (!confirmJob) return;
    if (!user) { router.push('/login'); return; }
    setConfirming(true);
    setConfirmError(null);
    try {
      const res = await fetch('/api/dashboard/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirm: true,
          job_id: confirmJob.id,
          title: confirmJob.title,
          company: confirmJob.company,
          url: confirmJob.url,
          source: confirmJob.primary_source || confirmJob.sources[0]?.label || null,
        }),
      });
      if (!res.ok) throw new Error();
      setToast(`Confirmed application to ${confirmJob.company}`);
      setConfirmJob(null);
      setPendingApply(null);
    } catch {
      setConfirmError('Could not save the confirmation. Try again.');
    } finally {
      setConfirming(false);
    }
  }, [confirmJob, user, router]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const onSaveSearch = async () => {
    if (!user) { router.push('/login'); return; }
    if (!filters) return;
    const locationLabel = LOCATION_OPTIONS.find(o => o.value === filters.location)?.label ?? 'All Australia';
    const payload = alertInsertPayload(user.id, filters, locationLabel);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: payload.keywords,
          location: payload.location,
          full_time: payload.full_time,
          frequency: 'saved',
          filters,
          entry: filters.entry,
          rights: filters.rights,
          type: filters.type,
          remote: filters.remote,
        }),
      });
      if (!res.ok) throw new Error();
      setAlertSaved(true);
    } catch {
      setToast('Could not save this search — try again.');
    }
  };

  const closeDetail = useCallback(() => setSelected(null), []);
  const actionsFor = (job: JobListing) => ({ isSaved: savedIds.has(job.id), isLoggedIn: !!user, onSaveToggle, onOpenApply });
  const showGroups = filters?.sort !== 'salary';
  const updated = updatedLabel(lastUpdated);
  const hasAdzuna = jobs.some(j => j.sources.some(s => s.name === 'adzuna'));

  let lastGroup = '';

  return (
    <div className="guide-page">
      <SectionIntro title="IT jobs in Australia" scene="sail">
        Start with a place you’d like to call home. Check each role’s work rights before you apply.
        {' '}{user ? <Link href="/dashboard">Saved jobs →</Link> : <Link href="/login">Sign in to save your shortlist.</Link>}
      </SectionIntro>

      {filters && <JobFilters filters={filters} onChange={setFilters} busy={status === 'loading'} />}

      <div role="status" aria-live="polite" className="visually-hidden">
        {status === 'loading' ? 'Loading jobs…' : status === 'ready' ? `${total} jobs found` : ''}
      </div>

      {status === 'ready' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            <strong style={{ color: 'var(--text-primary)' }}>{total.toLocaleString('en-AU')}</strong> jobs
            {updated && <> · updated {updated}</>}
            <p className="jobs-new">
              {newSince && newCount !== null && newSinceLabel(newCount, newSince)}
              {(onlyNew || !!newCount) && (
                <button type="button" onClick={() => setOnlyNew(!onlyNew)}>{onlyNew ? 'Show all jobs' : 'Show only these'}</button>
              )}
            </p>
          </div>
          {alertSaved
            ? <span style={{ fontSize: '0.82rem', color: 'var(--jade)' }}>✓ Search saved</span>
            : <button type="button" onClick={onSaveSearch} className="job-util-btn">
                Save this search
              </button>}
        </div>
      )}

      {featured.length > 0 && page === 1 && (
        <section aria-label="Featured roles" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.25rem' }}>
          {featured.map(l => <FeaturedJobCard key={l.id} listing={l} />)}
          <Link href="/post-a-role" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'right' }}>Hiring? Post a role →</Link>
        </section>
      )}

      {status === 'loading' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      )}

      {status === 'error' && (
        <div role="alert" style={{ border: '1px solid var(--vermilion)', borderRadius: '10px', padding: '1rem', color: 'var(--vermilion)', fontSize: '0.9rem' }}>
          {error}{' '}
          <button type="button" onClick={() => filters && load(filters, 1, sinceFilter)} style={{ background: 'none', border: 'none', color: 'var(--terracotta)', fontWeight: 600, cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      )}

      {status === 'ready' && jobs.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>No jobs match these filters.</p>
          <button type="button" className="source-chip" onClick={() => { setOnlyNew(false); setFilters(DEFAULT_FILTERS); }}>Clear filters</button>
        </div>
      )}

      {status === 'ready' && jobs.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {jobs.map(job => {
            const group = showGroups ? postedGroup(job.posted_at) : '';
            const heading = group && group !== lastGroup ? group : null;
            lastGroup = group;
            return (
              <div key={job.id}>
                {heading && (
                  <h2 style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '0.9rem 0 0.6rem' }}>
                    {heading}
                  </h2>
                )}
                <JobCard job={job} actions={actionsFor(job)} onOpenDetail={setSelected} />
              </div>
            );
          })}
        </div>
      )}

      {status === 'ready' && hasMore && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '1.5rem 0' }}>
          <button type="button" disabled={loadingMore} onClick={() => filters && load(filters, page + 1, sinceFilter)} className="job-pagination-btn">
            {loadingMore ? 'Loading…' : `Load older jobs (${(total - jobs.length).toLocaleString('en-AU')} more)`}
          </button>
        </div>
      )}
      {error && status === 'ready' && <p role="alert" style={{ textAlign: 'center', color: 'var(--vermilion)', fontSize: '0.85rem' }}>{error}</p>}

      <footer style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.6, padding: '1.5rem 0 4rem', borderTop: '1px solid var(--parchment)', marginTop: '1.5rem' }}>
        Jobs are collected twice a day from employer career sites (Greenhouse, Lever, Ashby, SmartRecruiters, Workable and others), ACS TechCareers,
        {hasAdzuna ? <> <a href="https://www.adzuna.com.au" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>Jobs by Adzuna</a>,</> : ' Adzuna,'}
        {' '}Google for Jobs (via JSearch), Remotive and Jobicy. Work-rights labels are read from the ad text, so always confirm with the employer. <Link href="/au-insights?tab=visa" style={{ color: 'var(--jade)' }}>See what each label means</Link>.
      </footer>

      {toast && (
        <div role="status" style={{
          position: 'fixed', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', zIndex: 999,
          background: 'var(--brown-dark)', color: 'var(--warm-white)', padding: '0.75rem 1.2rem', borderRadius: '12px',
          fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: 'var(--panel-shadow)', maxWidth: 'calc(100vw - 2rem)',
        }}>
          {toast}
          {toast.startsWith('Confirmed') && <Link href="/dashboard?tab=applications" style={{ color: 'var(--gold)', fontWeight: 600 }}>Track it →</Link>}
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss"
            style={{ background: 'none', border: 'none', color: 'inherit', opacity: 0.7, cursor: 'pointer', minHeight: '44px', minWidth: '44px' }}>✕</button>
        </div>
      )}

      {selected && <JobDetailModal job={selected} actions={actionsFor(selected)} onClose={closeDetail} />}

      {pendingApply && !confirmJob && (
        <div className="job-confirm-banner" role="status">
          Opened {pendingApply.company}. Opening the page is not an application.
          <button type="button" className="job-util-btn" onClick={() => setConfirmJob(pendingApply)}>
            I submitted this application
          </button>
          <button type="button" className="job-util-btn" onClick={() => setPendingApply(null)}>
            Not yet
          </button>
        </div>
      )}

      {confirmJob && (
        <div className="job-confirm-sheet" role="dialog" aria-labelledby="job-confirm-title" onKeyDown={e => {
          if (e.key === 'Escape' && !confirming) { setConfirmJob(null); setPendingApply(null); }
        }}>
          <h2 id="job-confirm-title">Did you submit this application?</h2>
          <p>
            Confirm only if you submitted your application for {confirmJob.title} at {confirmJob.company}.
            You can update your progress privately in the dashboard.
          </p>
          {confirmError && <p role="alert">{confirmError}</p>}
          <div className="job-confirm-actions">
            <button type="button" className="job-apply-link" autoFocus disabled={confirming} onClick={confirmSubmitted}>
              {confirming ? 'Saving…' : 'Yes, I submitted'}
            </button>
            <button type="button" className="job-util-btn" onClick={() => { setConfirmJob(null); setPendingApply(null); setConfirmError(null); }}>
              Not yet
            </button>
            {confirmError && (
              <button type="button" className="job-util-btn" onClick={confirmSubmitted}>Retry</button>
            )}
          </div>
        </div>
      )}
      <BackToTop />
    </div>
  );
}

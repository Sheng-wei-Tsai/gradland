'use client';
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
import { DEFAULT_FILTERS, LOCATION_OPTIONS, buildJobsParams, postedGroup, updatedLabel, type JobFilters as Filters } from './jobs-ui';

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
  const requestId = useRef(0);

  useEffect(() => { setFilters(loadPrefs()); }, []);

  const load = useCallback(async (f: Filters, p: number) => {
    const id = ++requestId.current;
    if (p === 1) setStatus('loading'); else setLoadingMore(true);
    setError('');
    try {
      const res = await fetch(`/api/jobs?${buildJobsParams(f, p)}`);
      const data = await res.json() as JobsResponse & { error?: string };
      if (id !== requestId.current) return;                      // a newer search superseded this one
      if (!res.ok) throw new Error(data.error || 'Could not load jobs. Please try again.');
      setJobs(prev => p === 1 ? data.jobs : [...prev, ...data.jobs.filter(j => !prev.some(x => x.id === j.id))]);
      setTotal(data.total);
      setPage(data.page);
      setHasMore(data.hasMore);
      setLastUpdated(data.lastUpdated);
      setStatus('ready');
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e instanceof Error ? e.message : 'Could not load jobs.');
      if (p === 1) setStatus('error');
    } finally {
      if (id === requestId.current) setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (!filters) return;
    savePrefs(filters);
    setAlertSaved(false);
    load(filters, 1);
  }, [filters, load]);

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

  const onApply = useCallback(async (job: JobListing) => {
    setToast(`Applied to ${job.company}?`);
    if (!user) return;
    await supabase.from('job_applications').upsert({
      user_id: user.id, job_id: job.id, title: job.title, company: job.company, url: job.url, status: 'applied',
    }, { onConflict: 'user_id,job_id' });
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const onSaveSearch = async () => {
    if (!user) { router.push('/login'); return; }
    if (!filters) return;
    const { error: e } = await supabase.from('job_alerts').insert({
      user_id: user.id, keywords: filters.q || 'IT', location: LOCATION_OPTIONS.find(o => o.value === filters.location)?.label ?? 'All Australia', full_time: filters.type === 'full-time', frequency: 'weekly',
    });
    if (e) setToast('Could not save the alert — try again.'); else setAlertSaved(true);
  };

  const closeDetail = useCallback(() => setSelected(null), []);
  const actionsFor = (job: JobListing) => ({ isSaved: savedIds.has(job.id), isLoggedIn: !!user, onSaveToggle, onApply });
  const showGroups = filters?.sort !== 'salary';
  const updated = updatedLabel(lastUpdated);
  const hasAdzuna = jobs.some(j => j.sources.some(s => s.name === 'adzuna'));

  let lastGroup = '';

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: '0 1rem' }}>
      <header style={{ paddingTop: '3rem', paddingBottom: '1.5rem' }}>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 'clamp(1.8rem, 5vw, 2.4rem)', fontWeight: 700, color: 'var(--brown-dark)', marginBottom: '0.5rem' }}>
          IT jobs in Australia
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 }}>
          Newest first, from employer career sites, ACS and the major job boards — with each role&apos;s visa and work-rights conditions flagged.
          {' '}{user ? <Link href="/dashboard" style={{ color: 'var(--terracotta)' }}>Saved jobs →</Link> : 'Sign in to save jobs and track applications.'}
        </p>
      </header>

      {filters && <JobFilters filters={filters} onChange={setFilters} busy={status === 'loading'} />}

      <div role="status" aria-live="polite" className="visually-hidden">
        {status === 'loading' ? 'Loading jobs…' : status === 'ready' ? `${total} jobs found` : ''}
      </div>

      {status === 'ready' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
            <strong style={{ color: 'var(--text-primary)' }}>{total.toLocaleString('en-AU')}</strong> jobs
            {updated && <> · updated {updated}</>}
          </p>
          {alertSaved
            ? <span style={{ fontSize: '0.82rem', color: 'var(--jade)' }}>✓ Weekly alert saved</span>
            : <button type="button" onClick={onSaveSearch} className="job-util-btn"
                style={{ background: 'none', border: '1px solid var(--parchment)', borderRadius: '99px', padding: '0.3rem 0.9rem', fontSize: '0.82rem', cursor: 'pointer', color: 'var(--text-secondary)', minHeight: '44px' }}>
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
          <button type="button" onClick={() => filters && load(filters, 1)} style={{ background: 'none', border: 'none', color: 'var(--terracotta)', fontWeight: 600, cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      )}

      {status === 'ready' && jobs.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>No jobs match these filters.</p>
          <button type="button" className="source-chip" onClick={() => setFilters(DEFAULT_FILTERS)}>Show all jobs</button>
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
          <button type="button" disabled={loadingMore} onClick={() => filters && load(filters, page + 1)} className="job-pagination-btn"
            style={{ padding: '0.6rem 1.6rem', borderRadius: '99px', border: '1px solid var(--parchment)', background: 'var(--warm-white)', cursor: loadingMore ? 'wait' : 'pointer', color: 'var(--brown-dark)', fontSize: '0.9rem', minHeight: '44px' }}>
            {loadingMore ? 'Loading…' : `Load older jobs (${(total - jobs.length).toLocaleString('en-AU')} more)`}
          </button>
        </div>
      )}
      {error && status === 'ready' && <p role="alert" style={{ textAlign: 'center', color: 'var(--vermilion)', fontSize: '0.85rem' }}>{error}</p>}

      <footer style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.6, padding: '1.5rem 0 4rem', borderTop: '1px solid var(--parchment)', marginTop: '1.5rem' }}>
        Jobs are collected twice a day from employer career sites (Greenhouse, Lever, Ashby, SmartRecruiters, Workable and others), ACS TechCareers,
        {hasAdzuna ? <> <a href="https://www.adzuna.com.au" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>Jobs by Adzuna</a>,</> : ' Adzuna,'}
        {' '}Google for Jobs (via JSearch), Remotive and Jobicy. Work-rights labels are read from the ad text — always confirm with the employer.
      </footer>

      {toast && (
        <div role="status" style={{
          position: 'fixed', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', zIndex: 999,
          background: 'var(--brown-dark)', color: 'var(--warm-white)', padding: '0.75rem 1.2rem', borderRadius: '12px',
          fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: 'var(--panel-shadow)', maxWidth: 'calc(100vw - 2rem)',
        }}>
          {toast}
          {toast.startsWith('Applied') && <Link href="/dashboard" style={{ color: 'var(--gold)', fontWeight: 600 }}>Track it →</Link>}
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss"
            style={{ background: 'none', border: 'none', color: 'inherit', opacity: 0.7, cursor: 'pointer', minHeight: '44px', minWidth: '44px' }}>✕</button>
        </div>
      )}

      {selected && <JobDetailModal job={selected} actions={actionsFor(selected)} onClose={closeDetail} />}
      <BackToTop />
    </div>
  );
}

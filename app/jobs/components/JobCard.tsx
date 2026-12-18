'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import GapAnalysisPanel from '@/components/GapAnalysisPanel';
import SponsorBadge from '@/components/SponsorBadge';
import EIcon from '@/components/icons/EIcon';
import type { JobListing } from '@/lib/jobs/query';
import { WORK_RIGHTS_BADGE, SENIORITY_LABEL, postedLabel } from '../jobs-ui';

export interface JobActions {
  isSaved:      boolean;
  isLoggedIn:   boolean;
  onSaveToggle: (job: JobListing) => void;
  onApply:      (job: JobListing) => void;
}

const TONE_STYLE: Record<'good' | 'bad' | 'neutral', React.CSSProperties> = {
  good:    { color: 'var(--jade)',      borderColor: 'color-mix(in srgb, var(--jade) 40%, transparent)',      background: 'color-mix(in srgb, var(--jade) 8%, transparent)' },
  bad:     { color: 'var(--vermilion)', borderColor: 'color-mix(in srgb, var(--vermilion) 40%, transparent)', background: 'color-mix(in srgb, var(--vermilion) 7%, transparent)' },
  neutral: {},
};

function coverLetterHref(job: JobListing): string {
  const p = new URLSearchParams({ title: job.title, company: job.company, desc: job.description.slice(0, 1500) });
  return `/cover-letter?${p}`;
}

function locationText(job: JobListing): string {
  if (job.is_remote && !job.state) return job.location || 'Remote';
  return job.is_remote ? `${job.location} · Remote OK` : job.location;
}

export function JobBadges({ job }: { job: JobListing }) {
  const rights = WORK_RIGHTS_BADGE[job.work_rights];
  const level = job.seniority ? SENIORITY_LABEL[job.seniority] : undefined;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
      {level && <span className="tag" style={TONE_STYLE.good}>{level}</span>}
      {job.employment_type && <span className="tag" style={{ textTransform: 'capitalize' }}>{job.employment_type}</span>}
      {job.salary && (
        <span className="tag" style={{ color: 'var(--terracotta)', display: 'inline-flex', alignItems: 'center', gap: '0.25em' }}>
          <EIcon name="coin" size={12} />{job.salary}
        </span>
      )}
      {rights && <span className="tag" title={rights.title} style={TONE_STYLE[rights.tone]}>{rights.label}</span>}
      {job.work_rights !== 'sponsorship' && <SponsorBadge signal={job.sponsor_confirmed} />}
    </div>
  );
}

function SourceLinks({ job }: { job: JobListing }) {
  const [open, setOpen] = useState(false);
  const primary = job.sources[0];
  const extra = job.sources.length - 1;
  if (!primary) return null;
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="tag"
        onClick={() => extra > 0 && setOpen(v => !v)}
        aria-expanded={extra > 0 ? open : undefined}
        aria-haspopup={extra > 0 ? 'true' : undefined}
        style={{ cursor: extra > 0 ? 'pointer' : 'default', background: 'none' }}
      >
        via {primary.label}{extra > 0 ? ` + ${extra}` : ''}
      </button>
      {open && (
        <span role="menu" style={{
          position: 'absolute', top: '1.7rem', left: 0, zIndex: 50, display: 'flex', flexDirection: 'column',
          background: 'var(--warm-white)', border: 'var(--panel-border)', boxShadow: 'var(--panel-shadow)',
          borderRadius: '8px', padding: '0.35rem 0', minWidth: '190px',
        }}>
          {job.sources.map(s => (
            <a key={s.name + s.apply_url} role="menuitem" href={s.apply_url} target="_blank" rel="noopener noreferrer"
              style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem', color: 'var(--text-primary)', textDecoration: 'none' }}>
              {s.label} ↗
            </a>
          ))}
        </span>
      )}
    </span>
  );
}

function ActionRow({ job, actions, compact }: { job: JobListing; actions: JobActions; compact?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <button
        type="button"
        onClick={() => actions.onSaveToggle(job)}
        className="job-btn-save"
        aria-pressed={actions.isSaved}
        style={actions.isSaved ? { border: '1px solid var(--terracotta)', color: 'var(--terracotta)' } : undefined}
      >
        <EIcon name={actions.isSaved ? 'heart-filled' : 'heart'} size={13} style={{ marginRight: '0.3em' }} />
        {actions.isSaved ? 'Saved' : 'Save'}
      </button>
      <Link href={coverLetterHref(job)} className="job-btn-cover">
        <EIcon name="pencil-letter" size={13} style={{ marginRight: '0.3em' }} />Cover letter
      </Link>
      <a
        href={job.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => actions.onApply(job)}
        className="job-apply-link"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '44px',
          background: 'var(--terracotta)', color: 'white', padding: '0.4rem 1.1rem', borderRadius: '99px',
          fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none', flex: compact ? 2 : undefined,
        }}
      >
        Apply →
      </a>
    </div>
  );
}

export function JobCard({ job, actions, onOpenDetail }: {
  job: JobListing;
  actions: JobActions;
  onOpenDetail: (job: JobListing) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const age = postedLabel(job.posted_at);

  return (
    <article className="job-card" aria-labelledby={`job-${job.id}-title`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 id={`job-${job.id}-title`} className="job-card-title">{job.title}</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 0.5rem' }}>
            {job.company} · {locationText(job)}
          </p>
          <JobBadges job={job} />
        </div>
        <time dateTime={job.posted_at} title={new Date(job.posted_at).toLocaleString('en-AU')}
          style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', flexShrink: 0 }}>
          {age}
        </time>
      </div>

      {job.description && (
        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0.4rem 0' }}>
          <p style={expanded
            ? { whiteSpace: 'pre-line', margin: 0 }
            : { margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' } as React.CSSProperties}>
            {job.description}
          </p>
          <button type="button" onClick={() => setExpanded(v => !v)} className="job-read-more-btn"
            style={{ background: 'none', border: 'none', color: 'var(--terracotta)', cursor: 'pointer', fontSize: '0.82rem', padding: '0.2rem 0', minHeight: '44px' }}>
            {expanded ? 'Show less ↑' : 'Read more ↓'}
          </button>
          <button type="button" onClick={() => onOpenDetail(job)} className="job-view-details-btn" aria-label={`View full details for ${job.title}`}>
            <EIcon name="magnifier" size={13} /> View details
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.4rem' }}>
        <ActionRow job={job} actions={actions} />
        <SourceLinks job={job} />
      </div>

      <div style={{ marginTop: '0.6rem' }}>
        <GapAnalysisPanel jobId={job.id} jobTitle={job.title} company={job.company} description={job.description} isLoggedIn={actions.isLoggedIn} />
      </div>
    </article>
  );
}

/** Full-screen detail view — shown on mobile only (CSS hides it on desktop). */
export function JobDetailModal({ job, actions, onClose }: { job: JobListing; actions: JobActions; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { closeRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="job-detail-modal" role="dialog" aria-modal="true" aria-label={`${job.title} at ${job.company}`}>
      <div className="job-detail-modal-header">
        <button ref={closeRef} type="button" onClick={onClose} className="job-detail-modal-back" aria-label="Close job detail">← Back</button>
        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>{postedLabel(job.posted_at)}</span>
      </div>
      <div className="job-detail-modal-body">
        <h2 className="job-detail-modal-title">{job.title}</h2>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{job.company} · {locationText(job)}</p>
        <div style={{ marginBottom: '1rem' }}><JobBadges job={job} /></div>
        <div style={{ marginBottom: '1rem' }}>
          <GapAnalysisPanel jobId={job.id} jobTitle={job.title} company={job.company} description={job.description} isLoggedIn={actions.isLoggedIn} />
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.75, whiteSpace: 'pre-line' }}>{job.description}</p>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Source: {job.sources.map(s => s.label).join(', ')}</p>
      </div>
      <div className="job-detail-modal-actions">
        <ActionRow job={job} actions={actions} compact />
      </div>
    </div>
  );
}

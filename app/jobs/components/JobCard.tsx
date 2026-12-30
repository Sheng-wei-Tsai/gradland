'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import GapAnalysisPanel from '@/components/GapAnalysisPanel';
import EIcon from '@/components/icons/EIcon';
import { sanitizeSalaryDisplay } from '@/lib/jobs/classify';
import { networkHrefForJob } from '@/lib/jobs/applications';
import type { JobListing } from '@/lib/jobs/query';
import { WORK_RIGHTS_BADGE, SENIORITY_LABEL, postedLabel, workRightsCheckHint } from '../jobs-ui';

export interface JobActions {
  isSaved:      boolean;
  isLoggedIn:   boolean;
  onSaveToggle: (job: JobListing) => void;
  onOpenApply:  (job: JobListing) => void;
}

const TONE_CLASS: Record<'good' | 'bad' | 'neutral', string> = {
  good:    'tag tag-positive',
  bad:     'tag tag-caution',
  neutral: 'tag',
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
  const salary = sanitizeSalaryDisplay(job.salary, job.salary_min, job.salary_max);
  const showHistory = job.sponsor_confirmed && job.work_rights !== 'sponsorship';
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
      {level && <span className="tag tag-positive">{level}</span>}
      {job.employment_type && <span className="tag" style={{ textTransform: 'capitalize' }}>{job.employment_type}</span>}
      {salary && (
        <span className="tag tag-salary">
          <EIcon name="coin" size={12} />{salary}
        </span>
      )}
      {rights && <span className={TONE_CLASS[rights.tone]} title={rights.title}>{rights.label}</span>}
      {showHistory && (
        <span className="tag" title="This employer appears on a known-sponsor list. That is a historical signal, not a statement in this ad. Confirm with the employer.">
          Employer sponsored before
        </span>
      )}
    </div>
  );
}

function SourceLinks({ job }: { job: JobListing }) {
  const [open, setOpen] = useState(false);
  const primary = job.sources[0];
  const extra = job.sources.length - 1;
  if (!primary) return null;

  if (extra <= 0) {
    return <span className="job-source-meta">via {primary.label}</span>;
  }

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="tag tag-interactive"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        via {primary.label} +{extra}
      </button>
      {open && (
        <span role="menu" className="job-source-menu">
          {job.sources.map(s => (
            <a key={s.name + s.apply_url} role="menuitem" href={s.apply_url} target="_blank" rel="noopener noreferrer">
              {s.label} ↗
            </a>
          ))}
        </span>
      )}
    </span>
  );
}

function ActionRow({ job, actions, compact, children }: {
  job: JobListing;
  actions: JobActions;
  compact?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <>
      <a
        href={job.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => actions.onOpenApply(job)}
        className="job-apply-link"
        style={compact ? { flex: 2 } : undefined}
      >
        Apply →
      </a>
      <button
        type="button"
        onClick={() => actions.onSaveToggle(job)}
        className="job-btn-save"
        aria-pressed={actions.isSaved}
      >
        <EIcon name={actions.isSaved ? 'heart-filled' : 'heart'} size={13} />
        {actions.isSaved ? 'Saved' : 'Save'}
      </button>
      <Link href={coverLetterHref(job)} className="job-btn-cover">
        <EIcon name="pencil-letter" size={13} />Cover letter
      </Link>
      <Link href={networkHrefForJob(job.id)} className="job-btn-cover">
        Ask about this role
      </Link>
      {children}
    </>
  );
}

function WorkRightsNote({ job }: { job: JobListing }) {
  const hint = workRightsCheckHint(job.work_rights);
  if (!hint) return null;
  const excerpt = job.description.replace(/\s+/g, ' ').trim().slice(0, 180);
  return (
    <p className="job-rights-note">
      {hint}
      {excerpt ? <> Original listing: “{excerpt}{job.description.length > 180 ? '…' : ''}”</> : null}
    </p>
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
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 0.55rem' }}>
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
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.62, margin: '0.5rem 0 0.25rem' }}>
          <p style={expanded
            ? { whiteSpace: 'pre-line', margin: 0 }
            : { margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' } as React.CSSProperties}>
            {job.description}
          </p>
          <button type="button" onClick={() => setExpanded(v => !v)} className="job-read-more-btn">
            {expanded ? 'Show less ↑' : 'Read more ↓'}
          </button>
          <button type="button" onClick={() => onOpenDetail(job)} className="job-view-details-btn" aria-label={`View full details for ${job.title}`}>
            <EIcon name="magnifier" size={13} /> View details
          </button>
        </div>
      )}

      <WorkRightsNote job={job} />

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
        <ActionRow job={job} actions={actions}>
          <GapAnalysisPanel
            jobId={job.id}
            jobTitle={job.title}
            company={job.company}
            description={job.description}
            isLoggedIn={actions.isLoggedIn}
            inlineTrigger
            trailing={<span style={{ marginLeft: 'auto' }}><SourceLinks job={job} /></span>}
          />
        </ActionRow>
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
        <WorkRightsNote job={job} />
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

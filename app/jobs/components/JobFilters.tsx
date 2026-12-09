'use client';
import { useState, useEffect } from 'react';
import EIcon from '@/components/icons/EIcon';
import {
  LOCATION_OPTIONS, TYPE_OPTIONS, POSTED_OPTIONS, QUICK_SEARCHES, DEFAULT_FILTERS, activeFilterCount,
  type JobFilters as Filters,
} from '../jobs-ui';
import type { JobsLocation, JobsSort, JobsType } from '@/lib/jobs/query';

const SALARY_OPTIONS = [null, 70_000, 80_000, 90_000, 100_000, 120_000, 150_000];

function Toggle({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} title={title} className={on ? 'search-chip active' : 'search-chip'}>
      {on && <EIcon name="tick" size={12} />}{children}
    </button>
  );
}

export default function JobFilters({ filters, onChange, busy }: {
  filters: Filters;
  onChange: (next: Filters) => void;
  busy: boolean;
}) {
  const [q, setQ] = useState(filters.q);
  useEffect(() => { setQ(filters.q); }, [filters.q]);
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const extraActive = [filters.type !== 'any', filters.posted !== null, filters.salaryMin !== null, filters.sort !== 'newest'].filter(Boolean).length;

  return (
    <div className="search-panel" style={{ marginBottom: '1.25rem' }}>
      <form
        className="search-panel-hero"
        role="search"
        onSubmit={e => { e.preventDefault(); set({ q: q.trim() }); }}
      >
        <div style={{ flex: 2, minWidth: '200px', position: 'relative' }}>
          <label htmlFor="job-q" className="visually-hidden">Keywords</label>
          <div aria-hidden="true" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}>
            <EIcon name="magnifier" size={18} />
          </div>
          <input
            id="job-q" type="search" inputMode="search" enterKeyHint="search"
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Role, skill or company — e.g. graduate, React, Atlassian"
            className="search-input-hero" maxLength={100}
            style={{ width: '100%', boxSizing: 'border-box' }}
          />
        </div>
        <label htmlFor="job-location" className="visually-hidden">Location</label>
        <select id="job-location" value={filters.location} className="search-select"
          onChange={e => set({ location: e.target.value as JobsLocation })}>
          {LOCATION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button type="submit" disabled={busy} className="search-go-btn" style={{
          background: busy ? 'var(--parchment)' : 'var(--terracotta)', color: busy ? 'var(--text-muted)' : 'white',
          border: 'none', borderRadius: '10px', padding: '0.85rem 1.4rem', fontSize: '0.95rem', fontWeight: 700,
          cursor: busy ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.4em',
        }}>
          <EIcon name="magnifier" size={15} /> Search
        </button>
      </form>

      <div className="search-chip-row" style={{ flexWrap: 'wrap' }}>
        <Toggle on={filters.entry} onClick={() => set({ entry: !filters.entry })} title="Internships, graduate programs and junior roles">
          Graduate &amp; junior
        </Toggle>
        <Toggle on={filters.rights === 'visa'} onClick={() => set({ rights: filters.rights === 'visa' ? 'any' : 'visa' })}
          title="Hide roles restricted to citizens / PR or needing a security clearance — for 500 / 485 / 482 visa holders">
          Open to visa holders
        </Toggle>
        <Toggle on={filters.rights === 'sponsor'} onClick={() => set({ rights: filters.rights === 'sponsor' ? 'any' : 'sponsor' })}
          title="Likely sponsors: ads that offer sponsorship, or known sponsors whose ad does not rule it out. Confirm with the employer before applying.">
          Sponsorship
        </Toggle>
        {filters.location !== 'remote' && (
          <Toggle on={filters.remote} onClick={() => set({ remote: !filters.remote })} title="Include remote roles open to people in Australia">
            Remote OK
          </Toggle>
        )}
      </div>

      <details className="job-more-filters" open={extraActive > 0 ? true : undefined}>
        <summary style={{ cursor: 'pointer', fontSize: '0.84rem', color: 'var(--text-secondary)', minHeight: '44px', display: 'flex', alignItems: 'center', gap: '0.35em' }}>
          <EIcon name="sparkle" size={12} /> More filters{extraActive ? ` (${extraActive})` : ''}
        </summary>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', paddingTop: '0.5rem' }}>
          <label className="visually-hidden" htmlFor="job-type">Employment type</label>
          <select id="job-type" className="search-select" value={filters.type} onChange={e => set({ type: e.target.value as JobsType })}>
            {TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <label className="visually-hidden" htmlFor="job-posted">Posted within</label>
          <select id="job-posted" className="search-select" value={filters.posted ?? ''}
            onChange={e => set({ posted: e.target.value ? Number(e.target.value) : null })}>
            {POSTED_OPTIONS.map(o => <option key={o.label} value={o.value ?? ''}>{o.label}</option>)}
          </select>
          <label className="visually-hidden" htmlFor="job-salary">Minimum salary</label>
          <select id="job-salary" className="search-select" value={filters.salaryMin ?? ''}
            onChange={e => set({ salaryMin: e.target.value ? Number(e.target.value) : null })}>
            {SALARY_OPTIONS.map(v => <option key={v ?? 'any'} value={v ?? ''}>{v ? `$${v / 1000}k+ (listed salary)` : 'Any salary'}</option>)}
          </select>
          <label className="visually-hidden" htmlFor="job-sort">Sort by</label>
          <select id="job-sort" className="search-select" value={filters.sort} onChange={e => set({ sort: e.target.value as JobsSort })}>
            <option value="newest">Newest first</option>
            <option value="salary">Highest salary</option>
          </select>
        </div>
      </details>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
        {QUICK_SEARCHES.map(term => (
          <button key={term} type="button" className={filters.q === term ? 'source-chip source-chip-active' : 'source-chip'}
            onClick={() => set({ q: filters.q === term ? '' : term })}>
            {term}
          </button>
        ))}
        {(activeFilterCount(filters) > 0 || filters.q) && (
          <button type="button" className="source-chip" onClick={() => onChange(DEFAULT_FILTERS)}>Clear all ×</button>
        )}
      </div>
    </div>
  );
}

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { JobCard } from '@/app/jobs/components/JobCard';
import type { JobListing } from '@/lib/jobs/query';

function makeJob(overrides: Partial<JobListing> = {}): JobListing {
  return {
    id: 'job-1',
    title: 'Systems Engineer',
    company: 'PowerData Group Consulting',
    location: 'Barton, South Canberra',
    state: 'ACT',
    is_remote: false,
    description: 'Location: Canberra, ACT. Must have Baseline Security Clearance.',
    salary: 'From $0k',
    salary_min: 0,
    salary_max: null,
    url: 'https://example.com/apply',
    posted_at: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    employment_type: 'contract',
    seniority: null,
    work_rights: 'clearance',
    sponsor_signal: false,
    sponsor_confirmed: false,
    primary_source: 'adzuna',
    sources: [{ name: 'adzuna', label: 'Adzuna', apply_url: 'https://example.com/apply' }],
    publisher: null,
    ...overrides,
  };
}

const baseActions = {
  isSaved: false,
  isLoggedIn: false,
  onSaveToggle: vi.fn(),
  onOpenApply: vi.fn(),
};

describe('JobCard', () => {
  it('omits bogus "From $0k" salary badges completely', () => {
    render(<JobCard job={makeJob({ salary: 'From $0k', salary_min: 0, salary_max: null })} actions={baseActions} onOpenDetail={vi.fn()} />);
    expect(screen.queryByText(/\$0k/i)).toBeNull();
    expect(screen.getByText('contract')).toBeTruthy();
    expect(screen.getByText('Security clearance')).toBeTruthy();
  });

  it('renders valid salary badges with the restrained tag-salary class and no inline colour override', () => {
    render(
      <JobCard
        job={makeJob({ salary: '$130k – $180k', salary_min: 130_000, salary_max: 180_000 })}
        actions={baseActions}
        onOpenDetail={vi.fn()}
      />,
    );
    const badge = screen.getByText('$130k – $180k');
    expect(badge.className).toContain('tag-salary');
    expect(badge.getAttribute('style')).toBeNull();
  });

  it('renders single-source attribution as static text, not an interactive button', () => {
    render(<JobCard job={makeJob()} actions={baseActions} onOpenDetail={vi.fn()} />);
    const meta = screen.getByText('via Adzuna');
    expect(meta.tagName).toBe('SPAN');
    expect(meta.className).toBe('job-source-meta');
  });

  it('renders multi-source attribution as an interactive menu trigger', () => {
    render(
      <JobCard
        job={makeJob({
          sources: [
            { name: 'adzuna', label: 'Adzuna', apply_url: 'https://example.com/1' },
            { name: 'jsearch', label: 'Seek', apply_url: 'https://example.com/2' },
          ],
        })}
        actions={baseActions}
        onOpenDetail={vi.fn()}
      />,
    );
    const trigger = screen.getByRole('button', { name: /via Adzuna \+1/i });
    expect(trigger.className).toContain('tag-interactive');
    fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Seek/i })).toBeTruthy();
  });

  it('does not treat an apply-link click as a submitted application', () => {
    const onOpenApply = vi.fn();
    render(<JobCard job={makeJob()} actions={{ ...baseActions, onOpenApply }} onOpenDetail={vi.fn()} />);
    fireEvent.click(screen.getByRole('link', { name: 'Apply →' }));
    expect(onOpenApply).toHaveBeenCalledTimes(1);
  });

  it('labels unspecified work rights and keeps a historical sponsor signal separate', () => {
    render(
      <JobCard
        job={makeJob({
          work_rights: 'unspecified',
          sponsor_confirmed: true,
          description: 'Junior data engineer in Brisbane. SQL and pipeline work.',
        })}
        actions={baseActions}
        onOpenDetail={vi.fn()}
      />,
    );
    expect(screen.getByText('Work rights not stated')).toBeTruthy();
    expect(screen.getByText('Employer sponsored before')).toBeTruthy();
    expect(screen.getByText(/Read the original listing and ask the employer/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ask about this role' })).toHaveAttribute('href', '/network?job=job-1');
  });
});

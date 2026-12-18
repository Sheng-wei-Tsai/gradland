import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import BlogList from '@/components/BlogList';
import PublicHero from '@/components/PublicHero';
import { DEFAULT_FILTERS, initialJobsFilters } from '@/app/jobs/jobs-ui';
import type { Post } from '@/lib/posts';

vi.mock('@/components/LangProvider', () => ({ useLang: () => ({ locale: 'en' }) }));

describe('Coastal interface', () => {
  it('links to Claude Code articles and combines quick reads with journal search', () => {
    const post: Post = {
      title: 'First steps', slug: 'first', source: 'claude-code', date: '2026-10-12',
      excerpt: '', tags: [], readingTime: '5 min read', content: '',
    };
    render(<BlogList posts={[post, { ...post, slug: 'long', title: 'Long read', readingTime: '6 min read' }]} tags={[]} />);
    expect(screen.getByRole('link', { name: /First steps/ })).toHaveAttribute('href', '/claude-code/first');
    fireEvent.click(screen.getByRole('button', { name: /Coffee break/ }));
    expect(screen.queryByText('Long read')).toBeNull();
    fireEvent.change(screen.getByLabelText('Search the journal'), { target: { value: 'Long' } });
    expect(screen.getByText(/No reads here/)).toBeTruthy();
    fireEvent.click(screen.getByText(/Clear filters/));
    expect(screen.getByText('Long read')).toBeTruthy();
  });

  it('keeps a real route for each example without presenting missing statistics as zero', () => {
    render(<PublicHero memberCount={0} contentCount={60} resumeCount={0} />);
    expect(screen.queryByText(/resumes analysed/)).toBeNull();
    expect(screen.getByRole('link', { name: /Open Resume/ })).toHaveAttribute('href', '/dashboard/resume-analyser');
    fireEvent.click(screen.getByRole('button', { name: /Job search/ }));
    expect(screen.getByRole('link', { name: /Open Job/ })).toHaveAttribute('href', '/jobs');
    fireEvent.change(screen.getByLabelText('Job location'), { target: { value: 'QLD' } });
    expect(screen.getByRole('link', { name: /Open Job/ })).toHaveAttribute('href', '/jobs?location=QLD');
    fireEvent.click(screen.getByRole('button', { name: /Interview prep/ }));
    expect(screen.getByRole('link', { name: /Open Interview/ })).toHaveAttribute('href', '/interview-prep');
  });

  it('respects saved filters unless a supported location was chosen', () => {
    const saved = { ...DEFAULT_FILTERS, remote: true, q: 'developer' };
    expect(initialJobsFilters(saved, null)).toEqual(saved);
    expect(initialJobsFilters(saved, 'bad')).toEqual(saved);
    expect(initialJobsFilters(saved, 'QLD')).toEqual({ ...saved, location: 'QLD', remote: false });
  });
});

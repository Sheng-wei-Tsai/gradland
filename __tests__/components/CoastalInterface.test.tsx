import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import BlogList from '@/components/BlogList';
import PublicHero from '@/components/PublicHero';
import { DEFAULT_FILTERS, initialJobsFilters } from '@/app/jobs/jobs-ui';
import { NextIntlClientProvider } from 'next-intl';
import en from '@/messages/en.json';
import zh from '@/messages/zh-TW.json';
import type { Post } from '@/lib/posts';

const lang = vi.hoisted(() => ({ locale: 'en' }));
vi.mock('@/components/LangProvider', () => ({ useLang: () => lang }));

function renderHero(locale: 'en' | 'zh-TW' = 'en') {
  lang.locale = locale;
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'en' ? en : zh}>
      <PublicHero memberCount={0} resumeCount={0} />
    </NextIntlClientProvider>
  );
}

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

  it.each([
    ['en', /^Browse AU IT jobs/, /^Sign up free/],
    ['zh-TW', /^瀏覽澳洲 IT 職缺/, /^免費註冊/],
  ] as const)('offers jobs before sign-up in %s', (locale, jobs, signUp) => {
    renderHero(locale);
    const [primary, secondary] = screen.getAllByRole('link');
    expect(primary).toHaveAccessibleName(jobs);
    expect(primary).toHaveAttribute('href', '/jobs');
    expect(secondary).toHaveAccessibleName(signUp);
    expect(secondary).toHaveAttribute('href', '/login');
  });

  it('only offers topics the list has, career topics first', () => {
    const post = (slug: string, tags: string[]): Post => ({
      title: slug, slug, source: 'career-edge', date: '2026-12-01', excerpt: '', tags, readingTime: '4 min read', content: '',
    });
    render(<BlogList posts={[post('claude', ['Claude']), post('acs', ['ACS Assessment']), post('star', ['Interview Prep'])]} tags={[]} />);
    const chips = screen.getAllByRole('button').map(b => b.textContent).filter(t => /\d$/.test(t ?? ''));
    expect(chips).toEqual(['Visas and PR1', 'Interviews and screening1', 'AI Coding1']);
    expect(screen.queryByText(/All tags/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Visas and PR/ }));
    expect(screen.getByText('acs')).toBeTruthy();
    expect(screen.queryByText('star')).toBeNull();
  });

  it('keeps a real route for each example without presenting missing statistics as zero', () => {
    renderHero();
    expect(screen.queryByText(/resumes analysed/)).toBeNull();
    // Job search is the example people see first.
    expect(screen.getByRole('link', { name: /Open Job/ })).toHaveAttribute('href', '/jobs');
    fireEvent.change(screen.getByLabelText('Job location'), { target: { value: 'QLD' } });
    expect(screen.getByRole('link', { name: /Open Job/ })).toHaveAttribute('href', '/jobs?location=QLD');
    fireEvent.click(screen.getByRole('button', { name: /Resume analyser/ }));
    expect(screen.getByRole('link', { name: /Open Resume/ })).toHaveAttribute('href', '/dashboard/resume-analyser');
    expect(screen.getByText(/Built a booking app/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Interview prep/ }));
    expect(screen.getByRole('link', { name: /Open Interview/ })).toHaveAttribute('href', '/interview-prep');
  });

  it('leads to the market and work rights pages, not to the journal', () => {
    renderHero();
    const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'));
    expect(hrefs).toContain('/au-insights');
    expect(hrefs).toContain('/au-insights?tab=visa');
    expect(hrefs).not.toContain('/posts');
  });

  it('respects saved filters unless a supported location was chosen', () => {
    const saved = { ...DEFAULT_FILTERS, remote: true, q: 'developer' };
    expect(initialJobsFilters(saved, null)).toEqual(saved);
    expect(initialJobsFilters(saved, 'bad')).toEqual(saved);
    expect(initialJobsFilters(saved, 'QLD')).toEqual({ ...saved, location: 'QLD', remote: false });
  });
});

import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { Post } from '@/lib/posts';
import { getAllAINews, getAllCareerEdge, getAllVisaNews } from '@/lib/posts';
import PostsPage from '@/app/posts/page';
import PostsAllPage from '@/app/posts/all/page';
import PostsTabs from '@/components/PostsTabs';

vi.mock('next/navigation', () => ({ usePathname: () => '/posts' }));

const listed = (page: ReactElement) => (page as ReactElement<{ posts: Post[] }>).props.posts;

it('/posts opens on every career and visa article, newest first, and nothing else', () => {
  const posts = listed(PostsPage());
  expect(new Set(posts.map(p => p.source))).toEqual(new Set(['career-edge', 'visa-news']));
  expect(posts).toHaveLength(getAllCareerEdge().length + getAllVisaNews().length);
  const dates = posts.map(p => new Date(p.date).getTime());
  expect(dates).toEqual([...dates].sort((a, b) => b - a));
});

it('/posts/all still lists AI news and the rest', () => {
  const sources = listed(PostsAllPage()).map(p => p.source);
  expect(sources.filter(s => s === 'ai-news')).toHaveLength(getAllAINews().length);
  expect(new Set(sources).size).toBe(7);
});

it('puts career and visa tabs before AI and developer news', () => {
  render(<PostsTabs counts={{}} />);
  const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'));
  expect(hrefs.slice(0, 3)).toEqual(['/posts', '/posts/career-edge', '/posts/visa-news']);
  expect(hrefs).toEqual(expect.arrayContaining(['/posts/ai-news', '/posts/githot', '/posts/research', '/posts/all']));
  expect(screen.getByRole('link', { name: /Career and visas/ })).toHaveAttribute('aria-current', 'page');
});

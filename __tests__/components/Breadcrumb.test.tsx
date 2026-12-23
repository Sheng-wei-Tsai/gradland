import { globSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Breadcrumb from '@/components/Breadcrumb';

const nav = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));

const routes = globSync('app/**/page.tsx').map(f => f.replace(/^app/, '').replace(/\/page\.tsx$/, '') || '/');
const patterns = routes.map(r => new RegExp(`^${r.replace(/\[[^\]]+\]/g, '[^/]+')}$`));

function hrefs(pathname: string) {
  nav.pathname = pathname;
  const { container, unmount } = render(<Breadcrumb />);
  const links = [...container.querySelectorAll('a')].map(a => a.getAttribute('href')!);
  unmount();
  return links;
}

describe('Breadcrumb', () => {
  it('links a Career Edge article to the list that exists', () => {
    expect(hrefs('/career-edge/some-article')).toEqual(['/', '/posts/career-edge']);
  });

  it('shows plain text where there is no list page', () => {
    expect(hrefs('/companies/atlassian/research')).toEqual(['/', '/au-insights/companies/atlassian']);
    expect(hrefs('/au-insights/companies/atlassian')).toEqual(['/', '/au-insights']);
  });

  // Next prefetches every link on screen, so a dead parent is a 404 on each visit.
  it.each(routes)('only links to real pages from %s', route => {
    for (const href of hrefs(route.replace(/\[[^\]]+\]/g, 'sample'))) {
      expect(patterns.some(p => p.test(href)), href).toBe(true);
    }
  });
});

import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/components/ReadingTools', () => ({
  default: () => null,
}));

vi.mock('@/components/SectionIntro', () => ({
  Postcard: () => null,
}));

vi.mock('@/components/GeneratedMarkdown', () => ({
  default: ({
    source,
    components,
  }: {
    source: string;
    components?: {
      a?: (props: { href?: string; children?: React.ReactNode }) => React.ReactNode;
    };
  }) => {
    const links = [...source.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)];
    return (
      <div>
        {links.map(([, text, href], idx) => (
          <div key={idx}>
            {components?.a ? components.a({ href, children: text }) : <a href={href}>{text}</a>}
          </div>
        ))}
      </div>
    );
  },
}));

import GithotPostPage from '@/app/githot/[slug]/page';

describe('app/githot/[slug]/page.tsx video rendering', () => {
  it('embeds both 2026-12-25 recordings via controlled streaming URLs', async () => {
    const element = await GithotPostPage({ params: Promise.resolve({ slug: '2026-12-25' }) });
    const { container } = render(element);

    const videos = [...container.querySelectorAll('video')];
    expect(videos).toHaveLength(2);
    expect(videos.map((v) => v.getAttribute('src'))).toEqual([
      '/api/githot/videos/2026-12-25-rea',
      '/api/githot/videos/2026-12-25-planning-with-files',
    ]);

    const streamLinks = [...container.querySelectorAll('a[href^="/api/githot/videos/"]')];
    expect(streamLinks.map((a) => a.getAttribute('href'))).toEqual([
      '/api/githot/videos/2026-12-25-rea',
      '/api/githot/videos/2026-12-25-planning-with-files',
    ]);
  });

  it('preserves non-dated archive link /githot/invoice-lookup.mp4 without embedding a video tag', async () => {
    const element = await GithotPostPage({ params: Promise.resolve({ slug: '2026-12-18' }) });
    const { container } = render(element);

    expect(container.querySelectorAll('video')).toHaveLength(0);
    const archiveLink = container.querySelector('a[href="/githot/invoice-lookup.mp4"]');
    expect(archiveLink).not.toBeNull();
  });
});

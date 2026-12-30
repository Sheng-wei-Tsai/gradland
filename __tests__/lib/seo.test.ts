import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Metadata } from 'next';

vi.mock('@/components/tama/TamaSection', () => ({ default: () => null }));

const PAGES: [string, () => Promise<{ metadata: Metadata }>][] = [
  ['/jobs', () => import('@/app/jobs/layout')],
  ['/au-insights', () => import('@/app/au-insights/layout')],
  ['/au-insights/salary-checker', () => import('@/app/au-insights/salary-checker/layout')],
  ['/au-insights/grad-programs', () => import('@/app/au-insights/grad-programs/layout')],
  ['/about', () => import('@/app/about/page')],
];

describe.each(PAGES)('metadata for %s', (path, load) => {
  it('has its own title, canonical URL and share card, and leaves the brand to the layout', async () => {
    const { metadata } = await load();
    const title = metadata.openGraph?.title as string;
    expect(title).not.toMatch(/[—·|] Gradland$/);
    if (path === '/au-insights') expect(metadata.title).toEqual({ absolute: `${title} · Gradland`, template: '%s · Gradland' });
    else expect(metadata.title).toBe(title);
    expect(metadata.alternates?.canonical).toBe(path);
    expect(metadata.openGraph).toMatchObject({ description: metadata.description, url: path });
    expect((metadata.description as string).length).toBeLessThanOrEqual(170);
    expect(metadata.description).not.toMatch(/thousands|guarantee|best/i);
  });
});

it('points share cards at the image route that exists', async () => {
  const { SHARE_IMAGE } = await import('@/lib/seo');
  expect(SHARE_IMAGE.url).toBe('/opengraph-image');
  expect(existsSync('app/opengraph-image.tsx')).toBe(true);
});

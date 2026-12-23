import type { Metadata } from 'next';

/** The generated card in app/opengraph-image.tsx. */
export const SHARE_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'Gradland' };

/** Repeated wherever `alternates` is set, because Next replaces the parent's object instead of merging it. */
export const FEED = { 'application/rss+xml': [{ url: '/feed.xml', title: 'Gradland — RSS Feed' }] };

/**
 * Title for a layout whose child pages set their own title. A plain string there
 * would stop those pages from getting the "· Gradland" ending.
 */
export const layoutTitle = (title: string) => ({ absolute: `${title} · Gradland`, template: '%s · Gradland' });

/**
 * Title, description, canonical URL and share card for one page. A page that
 * sets only `title` keeps the home page's share card, so every shared link
 * looks the same. Use it in a layout only if no other page sits below it: child
 * pages would inherit the canonical URL and drop out of search. Leave "Gradland" out of `title`: the layout adds it.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: FEED },
    openGraph: { title, description, url: path, type: 'website', siteName: 'Gradland', images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE.url] },
  };
}

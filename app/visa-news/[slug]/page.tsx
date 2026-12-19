import { Postcard } from '@/components/SectionIntro';
import ReadingTools from '@/components/ReadingTools';
import { getAllVisaNews, getVisaNewsBySlug } from '@/lib/posts';
import { notFound } from 'next/navigation';
import GeneratedMarkdown from '@/components/GeneratedMarkdown';
import { format } from 'date-fns';
import Link from 'next/link';
import { Metadata } from 'next';
import type { ComponentProps } from 'react';
import rehypePrettyCode from 'rehype-pretty-code';

const rehypePlugins: ComponentProps<typeof GeneratedMarkdown>['rehypePlugins'] = [
  [rehypePrettyCode, {
    theme: { dark: 'github-dark-dimmed', light: 'github-light' },
    keepBackground: false,
    defaultLang: 'plaintext',
  }],
];

const SOURCE_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
  'home-affairs':        { label: 'Dept. of Home Affairs',  color: 'var(--jade)',      bg: 'rgba(30,122,82,0.10)',  border: 'rgba(30,122,82,0.25)' },
  'abf':                 { label: 'Australian Border Force', color: 'var(--jade)',      bg: 'rgba(30,122,82,0.08)',  border: 'rgba(30,122,82,0.20)' },
  'acs':                 { label: 'ACS',                     color: 'var(--jade)',      bg: 'rgba(30,122,82,0.10)',  border: 'rgba(30,122,82,0.25)' },
  'study-international': { label: 'Study International',     color: 'var(--gold)',      bg: 'rgba(200,138,20,0.10)', border: 'rgba(200,138,20,0.25)' },
  'migration-alliance':  { label: 'Migration Alliance',      color: 'var(--vermilion)', bg: 'rgba(192,40,28,0.10)',  border: 'rgba(192,40,28,0.25)' },
  'universities-au':     { label: 'Universities Australia',  color: 'var(--gold)',      bg: 'rgba(200,138,20,0.10)', border: 'rgba(200,138,20,0.25)' },
};

const VISA_CHIP_COLORS: Record<string, { bg: string; color: string }> = {
  '482':     { bg: 'rgba(200,138,20,0.12)', color: 'var(--gold)' },
  '189':     { bg: 'rgba(30,122,82,0.12)',  color: 'var(--jade)' },
  '190':     { bg: 'rgba(30,122,82,0.10)',  color: 'var(--jade)' },
  '485':     { bg: 'rgba(61,28,14,0.08)',   color: 'var(--text-secondary)' },
  '491':     { bg: 'rgba(200,138,20,0.10)', color: 'var(--gold)' },
  '500':     { bg: 'rgba(61,28,14,0.06)',   color: 'var(--text-muted)' },
  'PR':      { bg: 'rgba(30,122,82,0.14)',  color: 'var(--jade)' },
  '186':     { bg: 'rgba(200,138,20,0.12)', color: 'var(--gold)' },
  '187':     { bg: 'rgba(200,138,20,0.10)', color: 'var(--gold)' },
  'skilled': { bg: 'rgba(61,28,14,0.08)',   color: 'var(--text-secondary)' },
  'general': { bg: 'rgba(61,28,14,0.06)',   color: 'var(--text-muted)' },
};

export async function generateStaticParams() {
  return getAllVisaNews().map(p => ({ slug: p.slug }));
}

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://gradland.au';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getVisaNewsBySlug(slug);
  if (!post) return { title: 'Visa News' };
  const url = `${BASE_URL}/visa-news/${slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url,
      publishedTime: post.date,
      authors: ['Henry Tsai'],
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.excerpt },
    alternates: { canonical: url },
  };
}

export default async function VisaNewsPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getVisaNewsBySlug(slug);
  if (!post) notFound();

  const source = SOURCE_META[post.visaSource ?? ''] ?? SOURCE_META['home-affairs'];
  const visaTypes = post.visaTypes ?? [];

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || post.title,
    datePublished: post.date,
    author: { '@type': 'Person', name: 'Henry Tsai', url: `${BASE_URL}/about` },
    publisher: { '@type': 'Organization', name: 'Gradland', url: BASE_URL },
    url: `${BASE_URL}/visa-news/${post.slug}`,
  });

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 1.5rem' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div style={{ paddingTop: '1.5rem', paddingBottom: '1rem' }}>
        <Link href="/posts/visa-news" style={{
          fontSize: '0.88rem', color: 'var(--text-muted)', textDecoration: 'none',
          display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginBottom: '2rem',
        }}>
          ← Visa News
        </Link>

        {/* MARA disclaimer banner */}
        <div style={{
          background: 'rgba(30,122,82,0.08)', border: '1.5px solid rgba(30,122,82,0.25)',
          borderRadius: '8px', padding: '0.75rem 1rem',
          fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5,
          marginBottom: '1.5rem',
        }}>
          <strong>Not legal advice.</strong> This summary is for general information only.
          Always consult a{' '}
          <a href="https://www.mara.gov.au/consumer-information/find-a-registered-migration-agent/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--jade)', fontWeight: 600 }}>
            MARA-registered migration agent
          </a>{' '}
          for your specific situation.
        </div>

        {/* Source badge */}
        <div style={{ marginBottom: '1rem' }}>
          <span style={{
            fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: source.color, background: source.bg,
            border: `1px solid ${source.border}`,
            padding: '0.25em 0.75em', borderRadius: '5px',
          }}>
            {source.label}
          </span>
        </div>

        <div className="story-art"><Postcard scene="sail" /></div>

        <h1 className="animate-fade-up" style={{
          fontFamily: "'Lora', serif",
          fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
          fontWeight: 700, color: 'var(--brown-dark)',
          lineHeight: 1.2, marginBottom: '1rem',
        }}>
          {post.title}
        </h1>

        {/* Visa type chips */}
        {visaTypes.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
            {visaTypes.map(vt => {
              const chip = VISA_CHIP_COLORS[vt] ?? VISA_CHIP_COLORS.general;
              return (
                <span key={vt} style={{
                  fontSize: '0.72rem', fontWeight: 700,
                  background: chip.bg, color: chip.color,
                  padding: '0.2em 0.6em', borderRadius: '4px',
                }}>
                  {vt === 'PR' ? 'PR' : `Visa ${vt}`}
                </span>
              );
            })}
          </div>
        )}

        <div className="animate-fade-up delay-1" style={{
          display: 'flex', flexWrap: 'wrap', gap: '0.8rem',
          alignItems: 'center', marginBottom: '1.5rem',
          color: 'var(--text-muted)', fontSize: '0.85rem',
        }}>
          <span>{format(new Date(post.date), 'd MMMM yyyy')}</span>
          <span>·</span>
          <span>{post.readingTime}</span>
        </div>

        {/* Read original CTA */}
        {post.sourceUrl && (
          <a
            href={post.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="visa-source-cta"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.6rem 1.2rem', borderRadius: '8px',
              background: source.bg, border: `1.5px solid ${source.border}`,
              color: source.color, fontSize: '0.88rem', fontWeight: 600,
              textDecoration: 'none', marginBottom: '2rem',
              transition: 'opacity 0.15s ease',
            }}
          >
            Read original on {source.label} ↗
          </a>
        )}
      </div>

      <ReadingTools />
      <article className="prose animate-fade-up delay-2" style={{ paddingBottom: '5rem' }}>
        <GeneratedMarkdown source={post.content} rehypePlugins={rehypePlugins} />
      </article>

      <div style={{
        borderTop: '1px solid var(--parchment)', paddingTop: '2rem', paddingBottom: '2rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <Link href="/posts/visa-news" style={{ color: 'var(--terracotta)', textDecoration: 'none', fontSize: '0.9rem' }}>
          ← All Visa News
        </Link>
        <span style={{ fontFamily: "'Caveat', cursive", color: 'var(--brown-light)', fontSize: '1.1rem' }}>
          Good luck with your visa journey 🌿
        </span>
      </div>
    </div>
  );
}

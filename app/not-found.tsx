import type { Metadata } from 'next';
import Link from 'next/link';
import NotFoundWildlife from '@/components/NotFoundWildlife';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page has moved or no longer exists. Browse Australian IT jobs or head back to the Gradland homepage.',
};

const TRACKS = [
  { href: '/jobs', label: 'Job search', note: 'IT roles, with work rights listed' },
  { href: '/au-insights', label: 'AU market', note: 'Salaries, visas and who is hiring' },
  { href: '/resume-analyser', label: 'Resume analyser', note: 'Get feedback before you apply' },
  { href: '/posts', label: 'Journal', note: 'Guides from the Gradland blog' },
];

export default function NotFound() {
  return (
    <div className="not-found">
      <section className="coast-hero">
        <NotFoundWildlife />
        <div className="home-width">
          <div className="coast-copy">
            <p className="not-found-status">404 · Page not found</p>
            <h1>This page has <em>gone bush.</em></h1>
            <p>An old link or a closed job ad, most likely. The jobs board is this way.</p>
            <div className="coast-links">
              <Link href="/jobs">Browse jobs <span aria-hidden="true">→</span></Link>
              <Link href="/">Back to home</Link>
            </div>
          </div>
        </div>
      </section>
      <nav className="not-found-tracks home-width" aria-labelledby="not-found-tracks-title">
        <h2 id="not-found-tracks-title">Or pick another track</h2>
        <ul>
          {TRACKS.map(({ href, label, note }) => (
            <li key={href}>
              <Link href={href}>
                <strong>{label}</strong>
                <span>{note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

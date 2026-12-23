'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/posts',            label: 'All' },
  { href: '/posts/career-edge', label: 'Career edge' },
  { href: '/posts/visa-news',  label: 'Visa news' },
  { href: '/posts/blog',       label: 'Blog'  },
  { href: '/posts/diagram',    label: 'Diagrams' },
  { href: '/posts/research',   label: 'Research' },
  { href: '/posts/githot',     label: 'GitHub trending' },
  { href: '/posts/ai-news',    label: 'AI news' },
];

export default function PostsTabs({ counts }: { counts: Record<string, number> }) {
  const pathname = usePathname();

  return (
    <nav className="journal-nav" aria-label="Journal sections">
      {TABS.map(t => (
        <Link key={t.href} href={t.href} aria-current={pathname === t.href ? 'page' : undefined}>
          {t.label} <span>{counts[t.href] ?? 0}</span>
        </Link>
      ))}
    </nav>
  );
}

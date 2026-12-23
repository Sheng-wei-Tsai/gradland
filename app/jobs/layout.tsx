import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'IT Jobs in Australia, Filtered by Work Rights',
  description: 'Australian IT jobs collected twice a day. See which ads state sponsorship, need citizenship or PR, or don’t say. Filter by city and entry level, no account needed.',
  path: '/jobs',
});

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

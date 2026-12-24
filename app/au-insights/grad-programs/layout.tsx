import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Australian IT Graduate Programs',
  description: 'Employer pages for well-known Australian IT graduate programs, with application timing, work rights and source checks.',
  path: '/au-insights/grad-programs',
});

export default function GradProgramsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

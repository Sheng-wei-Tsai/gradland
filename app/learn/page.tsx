import { Metadata } from 'next';
import { SKILL_PATHS } from '@/lib/skill-paths';
import LearnPageClient from './LearnPageClient';

export const metadata: Metadata = {
  title: 'IT Learning Paths',
  description: 'Build a job tracker through frontend, full stack, backend, data, DevOps or AI engineering labs. Explore Australian hiring examples and practise technical interviews.',
};

export default function LearnPage() {
  return <LearnPageClient paths={SKILL_PATHS} />;
}

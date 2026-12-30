import type { Metadata } from 'next';
import ScamReportsAdminClient from './ScamReportsAdminClient';

export const metadata: Metadata = { title: 'Scam Reports — Admin' };

export default function AdminScamReportsPage() {
  return <ScamReportsAdminClient />;
}

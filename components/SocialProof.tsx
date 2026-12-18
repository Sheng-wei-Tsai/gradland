import Link from 'next/link';
import { useLang } from '@/components/LangProvider';

export type Stats = {
  resumeCount: number;
  memberCount: number;
  contentCount: number;
};

export default function SocialProof({ resumeCount, memberCount, contentCount }: Stats) {
  const zh = useLang().locale === 'zh-TW';
  const stats = [
    [6, zh ? '項求職工具' : 'career tools'],
    [resumeCount, zh ? '份已分析履歷' : 'resumes analysed'],
    [memberCount > 5 ? memberCount : 0, zh ? '位會員' : 'members'],
    [contentCount, zh ? '篇文章與資源' : 'published resources'],
  ] as const;
  return (
    <ul className="home-stats">
      {stats.map(([count, label]) => count > 0 && (
        <li key={label}><strong>{count.toLocaleString('en-AU')}</strong> {label}</li>
      ))}
      <li className="home-journal"><Link href="/posts">{zh ? '逛逛專欄' : 'Read the journal'} →</Link></li>
    </ul>
  );
}

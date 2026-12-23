import { useLang } from '@/components/LangProvider';

export type Stats = {
  resumeCount: number;
  memberCount: number;
};

export default function SocialProof({ resumeCount, memberCount }: Stats) {
  const zh = useLang().locale === 'zh-TW';
  const stats = ([
    [resumeCount, zh ? '份已分析履歷' : 'resumes analysed'],
    [memberCount > 5 ? memberCount : 0, zh ? '位會員' : 'members'],
  ] as const).filter(([count]) => count > 0);
  if (stats.length === 0) return null;
  return (
    <ul className="home-stats">
      {stats.map(([count, label]) => (
        <li key={label}><strong>{count.toLocaleString('en-AU')}</strong> {label}</li>
      ))}
    </ul>
  );
}

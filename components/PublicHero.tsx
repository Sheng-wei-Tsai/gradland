import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useLang } from '@/components/LangProvider';
import EIcon from '@/components/icons/EIcon';
import SocialProof, { type Stats } from '@/components/SocialProof';
import { LOCATION_OPTIONS } from '@/app/jobs/jobs-ui';
import Coast from '@/components/Coast';

const tools = [
  { href: '/jobs', icon: 'briefcase', en: 'Job search', zh: '搜尋職缺' },
  { href: '/dashboard/resume-analyser', icon: 'resume', en: 'Resume analyser', zh: '履歷分析' },
  { href: '/interview-prep', icon: 'target', en: 'Interview prep', zh: '面試練習' },
  { href: '/au-insights', icon: 'chart', en: 'The Australian IT market', zh: '澳洲 IT 市場' },
  { href: '/au-insights?tab=visa', icon: 'passport', en: 'Work rights and visas', zh: '工作權與簽證' },
  { href: '/learn', icon: 'books', en: 'Learning paths', zh: '學習路線' },
] as const;

const examples = {
  en: [
    ['Where would you like to work?', '', 'Check your work rights', 'Filter roles by work rights, then check the employer’s requirements before you apply.'],
    ['Project experience', '“Built a booking app for students.”', 'Show the impact', 'How many students used it? Add a real figure and name the technology you used.'],
    ['Behavioural interview', '“Tell me about a bug you found just before a release.”', 'Try the STAR method', 'Set the scene, explain your task and what you did, then share the result.'],
  ],
  zh: [
    ['想在哪裡工作？', '', '確認工作權限', '先依工作權限篩選職缺，應徵前再確認雇主的要求。'],
    ['專案經驗', '「為學生開發了預約系統。」', '把成果寫具體', '有多少學生使用？補上實際人數，以及你用來開發系統的技術。'],
    ['行為面試', '「能分享一次上線前才發現程式錯誤的經驗嗎？」', '試試 STAR 回答法', '交代當時的情境與你的任務，接著說明你採取的行動和最後的結果。'],
  ],
};

export default function PublicHero(stats: Stats) {
  const zh = useLang().locale === 'zh-TW';
  const lang = zh ? 'zh' : 'en';
  const cta = useTranslations('cta');
  const [location, setLocation] = useState('');
  const [selected, select] = useState(0);
  const [title, detail, hint, advice] = examples[lang][selected];
  const tool = tools[selected];
  const isJobs = tool.href === '/jobs';

  return (
    <div className="home-public" lang={zh ? 'zh-TW' : 'en'}>
      <section className="coast-hero">
        <Coast />
        <div className="home-width">
          <div className="coast-copy">
            <h1>{zh ? <>在澳洲展開<br /><em>科技職涯。</em></> : <>Land your first <br />tech job in<br /><em>Australia.</em></>}</h1>
            <p>{zh
              ? '為國際 IT 畢業生打造。找出符合工作權限的職缺、改善履歷，練習澳洲企業常見的面試題。'
              : 'New to the Australian job market? Find roles that fit your work rights, polish your resume and practise interviews with tools for international IT grads.'}</p>
            <div className="coast-links">
              <Link href="/jobs">{cta('browseAuJobs')} <span aria-hidden="true">→</span></Link>
              <Link href="/login">{cta('saveProgress')}</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="home-width">
        <SocialProof {...stats} />
        <section id="tools" className="home-tools">
          <div>
            <h2>{zh ? '想先從哪裡開始？' : 'Where would you like to start?'}</h2>
            <div className="sample-switch" role="group" aria-label={zh ? '選擇示範' : 'Choose an example'}>
              {tools.slice(0, 3).map((item, i) => (
                <button key={item.href} aria-pressed={i === selected} onClick={() => select(i)}>
                  <EIcon name={item.icon} size={22} aria-hidden />
                  {item[lang]}
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          </div>
          <div className="home-sample" aria-live="polite">
            <small>{zh ? '範例' : 'Example'} · {tool[lang]}</small>
            <h3>{title}</h3>
            {isJobs ? (
              <select aria-label={zh ? '工作地點' : 'Job location'} className="search-select"
                value={location} onChange={event => setLocation(event.target.value)}>
                <option value="">{zh ? '沿用搜尋偏好' : 'Use my search preferences'}</option>
                {LOCATION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <p>{detail}</p>
            )}
            <div>
              <strong>{hint}</strong>
              <p>{advice}</p>
            </div>
            <Link href={isJobs && location ? `/jobs?location=${location}` : tool.href}>{zh ? '開啟' : 'Open'} {tool[lang]} <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
        <nav className="home-more" aria-label={zh ? '更多工具' : 'More career tools'}>
          {tools.slice(3).map(item => (
            <Link key={item.href} href={item.href}>
              <EIcon name={item.icon} size={22} aria-hidden /> {item[lang]} <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

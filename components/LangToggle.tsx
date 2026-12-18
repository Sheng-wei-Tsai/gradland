'use client';
import { useLang } from '@/components/LangProvider';

export default function LangToggle() {
  const { locale, setLocale } = useLang();
  const isZh = locale === 'zh-TW';

  const toggle = () => setLocale(isZh ? 'en' : 'zh-TW');

  return (
    <button
      onClick={toggle}
      aria-label={isZh ? 'Switch to English' : '切換至繁體中文'}
      title={isZh ? 'Switch to English' : '切換至繁體中文'}
      className="header-control"
    >
      {isZh ? 'EN' : '繁'}
    </button>
  );
}

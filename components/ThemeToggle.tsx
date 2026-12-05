'use client';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [canTransition, setCanTransition] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initial = saved ?? 'light';
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
    requestAnimationFrame(() => requestAnimationFrame(() => setCanTransition(true)));
  }, []);

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Sunlit Sandstone (Day)' : 'Switch to Southern Cross (Night)'}
      style={{
        width: '38px',
        height: '38px',
        borderRadius: '10px',
        border: '1px solid var(--parchment)',
        background: 'var(--warm-white)',
        color: isDark ? '#eab308' : '#0f766e',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: canTransition ? 'border-color 0.2s ease, background 0.2s ease, transform 0.2s ease' : 'none',
        flexShrink: 0,
        padding: 0,
        boxShadow: 'var(--panel-shadow)',
      }}
    >
      {isDark ? (
        /* Australian sunlit day icon */
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        /* Minimalist Southern Cross & coastal night crescent */
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="9.5" r="0.7" fill="currentColor" stroke="none" />
        </svg>
      )}
    </button>
  );
}

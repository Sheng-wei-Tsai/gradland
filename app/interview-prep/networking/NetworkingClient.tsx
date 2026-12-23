'use client';
import React, { useState, useEffect } from 'react';
import {
  NETWORKING_PLAN_KEY,
  NETWORKING_WEEKS,
  networkingProgress,
  parseNetworkingChecklist,
} from '@/lib/networking-plan';

const PLAN_KEY = NETWORKING_PLAN_KEY;
const WEEKS = NETWORKING_WEEKS;

const weekPalette = [
  { color: 'var(--jade)',      bg: 'rgba(30,122,82,0.12)'  },
  { color: 'var(--vermilion)', bg: 'rgba(192,40,28,0.12)'  },
  { color: 'var(--gold)',      bg: 'rgba(200,138,20,0.12)' },
  { color: 'var(--jade)',      bg: 'rgba(30,122,82,0.12)'  },
];

export default function NetworkingClient() {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLAN_KEY);
      if (raw) setChecked(new Set(parseNetworkingChecklist(raw)));
    } catch { /* */ }
    setLoaded(true);
  }, []);

  function toggle(id: string) {
    setChecked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      try { localStorage.setItem(PLAN_KEY, JSON.stringify([...next])); } catch { /* */ }
      return next;
    });
  }

  const { completed, total: totalTasks, pct } = networkingProgress(checked);

  return (
    <details style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', overflow: 'hidden' }}>
      <summary style={{ padding: '1.1rem 1.4rem', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', userSelect: 'none', fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
        <span style={{ fontSize: '1.4rem' }}>🗓️</span>
        <span style={{ flex: 1 }}>30-Day Networking Action Plan</span>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--jade)', background: 'rgba(30,122,82,0.1)', padding: '0.2em 0.6em', borderRadius: '4px' }}>{pct}%</span>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>▾</span>
      </summary>

      <div style={{ padding: '0 1.4rem 1.4rem', borderTop: '1px solid var(--parchment)' }}>
        {/* Progress bar */}
        <div style={{ marginTop: '1.1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{completed} / {totalTasks} tasks complete</span>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--jade)' }}>{pct}%</span>
          </div>
          <div style={{ background: 'var(--parchment)', borderRadius: '99px', height: '6px', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: '99px', background: 'var(--jade)', width: `${loaded ? pct : 0}%`, transition: 'width 0.6s ease' }} />
          </div>
        </div>

        {/* Weeks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {WEEKS.map((week, wi) => {
            const weekDone = week.tasks.filter(t => checked.has(t.id)).length;
            return (
              <div key={week.week}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.65rem' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: weekPalette[wi].bg, border: `2px solid ${weekPalette[wi].color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, color: weekPalette[wi].color, flexShrink: 0 }}>
                    {week.week}
                  </div>
                  <div>
                    <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--brown-dark)', lineHeight: 1.2 }}>Week {week.week}: {week.title}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{weekDone}/{week.tasks.length} done</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', paddingLeft: '0.5rem' }}>
                  {week.tasks.map(task => (
                    <label key={task.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', padding: '0.5rem 0.7rem', borderRadius: '8px', background: checked.has(task.id) ? 'rgba(30,122,82,0.06)' : 'var(--cream)', cursor: 'pointer', transition: 'background 0.15s' }}>
                      <input
                        type="checkbox"
                        checked={checked.has(task.id)}
                        onChange={() => toggle(task.id)}
                        style={{ marginTop: '0.15rem', accentColor: weekPalette[wi].color, flexShrink: 0, width: '15px', height: '15px' }}
                      />
                      <span style={{ fontSize: '0.85rem', color: checked.has(task.id) ? 'var(--text-muted)' : 'var(--text-secondary)', lineHeight: 1.5, textDecoration: checked.has(task.id) ? 'line-through' : 'none' }}>
                        {task.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {completed === totalTasks && (
          <div style={{ marginTop: '1.25rem', background: 'rgba(30,122,82,0.08)', border: '1px solid rgba(30,122,82,0.3)', borderRadius: '10px', padding: '0.9rem 1rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--jade)' }}>🎉 30-day plan complete! Your network is now an asset.</p>
          </div>
        )}
      </div>
    </details>
  );
}

'use client';

import { useState } from 'react';

const marks = {
  message: 'M5 6h38v26H21L11 41v-9H5z M13 15h21M13 22h13',
  data: 'M6 11a18 7 0 1 0 36 0a18 7 0 1 0-36 0M6 11v25a18 7 0 0 0 36 0V11M6 23a18 7 0 0 0 36 0',
  search: 'M6 19a14 14 0 1 0 28 0a14 14 0 1 0-28 0M30 29l13 13M14 19h12M20 13v12',
  check: 'M24 4l17 6v12q0 14-17 22Q7 36 7 22V10zM16 23l6 6 11-12',
  warning: 'M24 5 45 41H3zM24 18v10M24 34v.5',
  screen: 'M4 6h40v29H4zM4 14h40M10 10h1m5 0h1M24 35v7M16 42h16M17 21l-4 4 4 4m14-8 4 4-4 4',
  filter: 'M4 7h40L29 25v12l-10 5V25z',
  letter: 'M4 10h40v28H4zM5 11l19 15 19-15M5 37l13-16M43 37 30 21',
  chart: 'M5 5v37h39M13 34V23h6v11M25 34V12h6v22M37 34V18h6v16',
  model: 'M16 7h16l9 9v16l-9 9H16l-9-9V16zM16 16h16v16H16zM20 2v5m8-5v5M2 20h5m-5 8h5m34-8h5m-5 8h5M20 41v5m8-5v5',
};
export type Icon = keyof typeof marks;
export type Stop = [Icon, string, string, string];

export function Glyph({ icon }: {icon: Icon}) {
  return <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={marks[icon]} />
  </svg>;
}

export function Flow({ steps, label, selected = 1 }: {steps: Stop[]; label: string; selected?: number}) {
  const [focus, setFocus] = useState(selected);
  return <div className="lesson-flow" role="group" aria-label={label}>
    <div className="lesson-track">
      {steps.map(([icon, name, value], i) => <button key={i} type="button" aria-pressed={i === focus}
        onClick={() => setFocus(i)} className={icon === 'warning' ? 'is-warning' : ''}>
        <Glyph icon={icon} /><span>{name}</span><strong>{value}</strong>
        {i < steps.length - 1 && <svg className="lesson-wire" viewBox="0 0 40 20" aria-hidden="true">
          <path d="M0 10h38m-8-7 8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <circle key={value} cx="6" cy="10" r="4" fill="currentColor" />
        </svg>}
      </button>)}
    </div>
    <p aria-live="polite"><b>{steps[focus][1]}</b> · {steps[focus][3]}</p>
  </div>;
}

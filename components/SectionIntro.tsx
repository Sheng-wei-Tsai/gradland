import type { ReactNode } from 'react';

type Scene = 'sail' | 'wattle' | 'hills';

export function Postcard({ scene }: { scene: Scene }) {
  return (
    <svg viewBox="0 0 250 156" className="postcard" aria-hidden="true" fill="none">
      {scene === 'wattle' ? <>
        <circle cx="124" cy="85" r="70" fill="var(--mist)" />
        <g stroke="var(--coast-ink)" strokeWidth="3" strokeLinecap="round">
          <path d="M57 142Q138 122 176 21M81 134Q124 78 91 29M128 95Q186 72 211 86M110 114Q171 103 187 135"/>
        </g>
        {[[116,105,68],[164,47,50],[150,68,25],[88,128,115],[103,77,150],[136,93,103],[135,112,74],[104,95,196]].map(([x,y,r],i) =>
          <path key={i} d="M0 0Q-15 29 4 69C0 42 21 14 0 0" transform={`translate(${x} ${y}) rotate(${r})`}
            fill={i%2 ? 'var(--bush)' : 'var(--coast-ink)'}/>)}
        {[[98,26],[80,42],[101,55],[172,21],[186,40],[156,39],[196,78],[210,94],[179,91],[178,123],[199,128],[186,143]].map(([x,y]) =>
          <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill="var(--sun)" stroke="var(--rock)"/>)}
      </> : <>
        <circle cx="149" cy="71" r="59" fill="var(--sun)"/>
        <path d="M42 48q12-2 17 7 3-11 13-12m2-16q9-2 12 5 2-8 10-9" stroke="var(--coast-ink)" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M22 108q72-13 106-34t97 13v34H22z" fill="var(--mist)" />
        <path d="M9 117q94-29 134-25t84-25l15 63H12z" fill="var(--bush)" />
        {scene === 'sail' ? <>
          <path d="m0 111 85-11 150-2 15 29-121 17L5 135z" fill="var(--sea)" />
          <path d="M78 113l33-68v68zm38-54 22 54h-22z" fill="var(--sail)"/>
          <path d="M70 116h73l-8 8H79z" fill="var(--coast-ink)" />
          <path d="M53 126h82m11-14h36m-77 19h54" stroke="var(--surf)" strokeWidth="2"/>
        </> : <>
          <path d="M0 129q46-79 95-66l58 47 51 9 43 21H0z" fill="var(--rock)"/>
          <path d="m5 140 75-64-20 38 29-17-13 26 55-21 19 38z" fill="var(--clay)" />
          <path d="M89 141q89-54 139-54l21 54z" fill="var(--coast-ink)"/>
        </>}
      </>}
    </svg>
  );
}

export default function SectionIntro({ title, scene, children }: {
  title: string;
  scene: Scene;
  children: ReactNode;
}) {
  return (
    <header className="section-intro">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <Postcard scene={scene} />
    </header>
  );
}

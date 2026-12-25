import type { ReactNode } from 'react';

// Decorative scenes, one per role. Colours come from the coastal palette, so the
// same drawing works by day and night.
const SCENES: Record<string, ReactNode> = {
  // Beach huts: the part everyone sees
  'junior-ai-engineer': <>
    <circle cx="122" cy="29" r="19" fill="var(--sun)" />
    <path d="M0 65q37-38 90-6l70-22v83H0z" fill="var(--distant)" />
    <path d="M0 76h160v44H0z" fill="var(--sea)" />
    <path d="M0 100l65-35 30 55H0zM113 120l47-38v38" fill="var(--coast-ink)" />
    <path d="M42 85l8-52h17l7 52z" fill="var(--sail)" />
    <path d="M47 51h23l2 14H45zM43 33l16-13 15 13z" fill="var(--clay)" />
    <path d="M51 35h15v8H51z" fill="var(--coast-ink)" />
    <path d="M66 36l86-19v35L66 42z" fill="var(--sun)" opacity=".65" />
    <path d="M96 91h21m-9 9h20" stroke="var(--surf)" strokeWidth="4" />
  </>,
  'junior-frontend': <>
    <circle cx="122" cy="30" r="17" fill="var(--sun)" />
    <path d="M0 68h160v24H0z" fill="var(--sea)" />
    <path d="M0 90q80-8 160 0v30H0z" fill="var(--sand)" />
    <path d="M18 62h34v38H18z" fill="var(--clay)" />
    <path d="M64 62h34v38H64z" fill="var(--sail)" />
    <path d="M110 62h34v38h-34z" fill="var(--bush)" />
    <path d="m13 62 22-21 22 21zm46 0 22-21 22 21zm46 0 22-21 22 21z" fill="var(--coast-ink)" />
    <path d="M28 74h14v26H28z" fill="var(--sun)" />
    <path d="M74 74h14v26H74z" fill="var(--clay)" />
    <path d="M120 74h14v26h-14z" fill="var(--sail)" />
  </>,
  // A bridge: both sides, and the way between them
  'junior-fullstack': <>
    <circle cx="80" cy="34" r="19" fill="var(--sun)" />
    <path d="M0 86h160v34H0z" fill="var(--sea)" />
    <path d="M0 60q24-8 40 3l12 57H0z" fill="var(--clay)" />
    <path d="M160 52q-28-3-40 11l-12 57h52z" fill="var(--bush)" />
    <path d="M44 92Q80 44 116 92M58 63v12m22-12v5m22-5v12" stroke="var(--coast-ink)" strokeWidth="3.5" />
    <path d="M32 62h96" stroke="var(--coast-ink)" strokeWidth="6" strokeLinecap="round" />
    <path d="M62 104h30m-18 8h26" stroke="var(--surf)" strokeWidth="2" strokeLinecap="round" />
  </>,
  // Windmill and tank: quietly keeping the place running
  'junior-backend': <>
    <circle cx="122" cy="32" r="17" fill="var(--sun)" />
    <path d="M0 82q46-24 88-8t72-8v54H0z" fill="var(--bush)" />
    <path d="M0 98q80-10 160 0v22H0z" fill="var(--rock)" />
    <path d="m42 102 10-56 10 56M45 84h14M48 67h8M62 95h38" stroke="var(--coast-ink)" strokeWidth="3" strokeLinecap="round" />
    <path d="M52 42h24l9-7v14l-9-7" fill="var(--clay)" stroke="var(--clay)" strokeWidth="3" strokeLinejoin="round" />
    <circle cx="52" cy="42" r="18" fill="var(--sail)" />
    <path d="M52 26v32M36 42h32M41 31l22 22m0-22L41 53" stroke="var(--coast-ink)" strokeWidth="2.5" />
    <circle cx="52" cy="42" r="4" fill="var(--clay)" />
    <path d="M98 72h40v32H98z" fill="var(--sea)" />
    <path d="M95 68h46v7H95z" fill="var(--coast-ink)" />
    <path d="M98 84h40m-40 10h40" stroke="var(--surf)" strokeWidth="2" />
  </>,
  // A river: gathered in the hills, delivered to the coast
  'junior-data-engineer': <>
    <circle cx="116" cy="30" r="17" fill="var(--sun)" />
    <path d="m0 60 34-32 26 22 20-12 32 22 22-14 26 16v58H0z" fill="var(--bush)" />
    <path d="M0 74q80-28 160 0v46H0z" fill="var(--distant)" />
    <path d="M76 48C50 62 104 70 84 84s-44 20-40 36h74c-8-18 10-26 0-40S92 62 84 48z" fill="var(--sea)" />
    <path d="M88 70q14 8 8 18t-18 24" stroke="var(--surf)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M20 104V88m0 0-8 6m8-6 8 6M140 104V88m0 0-8 6m8-6 8 6" stroke="var(--coast-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </>,
  // A container ship: packed, loaded and shipped
  'junior-devops': <>
    <circle cx="36" cy="30" r="17" fill="var(--sun)" />
    <path d="M0 86h160v34H0z" fill="var(--sea)" />
    <path d="M24 64h19v13H24zm42-15h19v13H66z" fill="var(--clay)" />
    <path d="M45 64h19v13H45zm42-15h19v13H87z" fill="var(--bush)" />
    <path d="M66 64h19v13H66zM87 34h19v13H87z" fill="var(--sun)" />
    <path d="M87 64h19v13H87zM45 49h19v13H45z" fill="var(--rock)" />
    <path d="M112 44h20v34h-20z" fill="var(--sail)" />
    <path d="M115 50h14v6h-14z" fill="var(--coast-ink)" />
    <path d="M10 77h138l-14 25H26z" fill="var(--coast-ink)" />
    <path d="M22 97h115l-3 5H26z" fill="var(--clay)" />
    <path d="M14 110h34m18 4h38m14-5h28" stroke="var(--surf)" strokeWidth="2" strokeLinecap="round" />
  </>,
};

export default function PathArt({ pathId }: { pathId: string }) {
  return (
    <svg viewBox="0 0 160 120" className="learn-path-art" aria-hidden="true" fill="none">
      <path d="M0 0h160v120H0z" fill="var(--mist)" />
      {SCENES[pathId]}
    </svg>
  );
}

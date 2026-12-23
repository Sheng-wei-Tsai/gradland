/**
 * AU IT Job Market data.
 *
 * Evidence window: published and observed from 2024-01-01 onward
 * (docs/audits/2026-12-21-job-outcomes.md). Vacancy-index rows that mixed
 * a January 2019 base note with a January 2020 series, pre-2024 history,
 * and estimated 2024–2025 values are not shown.
 *
 * Sources used here:
 *  [QILT] 2025 GOS international report, figure 20
 *         https://qilt.edu.au/docs/default-source/default-document-library/2025-gos-international-report.pdf
 *         Observed November 2024–May 2025.
 *
 * Salary guide figures below are retained only for the salary checker.
 * They are not hiring-outcome evidence. Recheck ACS / Think & Grow 2025
 * before quoting them as current market rates.
 */

export const IVI_BASE_NOTE =
  'No recomputable Internet Vacancy Index series is shown. Earlier rows mixed base years and included estimates.';

// Empty on purpose: the previous series was not a consistent, in-window table.
export const IVI_QUARTERLY: {
  quarter: string; ict: number; all: number; est: boolean;
}[] = [];

export const IVI_BY_STATE: { state: string; index: number; change: number }[] = [];

// ── ACS / Think&Grow salary data — salary checker only; not outcome evidence ──
export const SALARIES_BY_ROLE: {
  role: string; junior: number; mid: number; senior: number; growth: number; category: string;
}[] = [
  { role: 'Software Engineer',    junior: 75,  mid: 120, senior: 160, growth: 9.6,  category: 'Engineering' },
  { role: 'DevOps / Cloud',       junior: 85,  mid: 135, senior: 190, growth: 11.2, category: 'Infrastructure' },
  { role: 'Data / AI Engineer',   junior: 80,  mid: 130, senior: 170, growth: 14.8, category: 'Data & AI' },
  { role: 'ML Engineer',          junior: 90,  mid: 145, senior: 190, growth: 18.3, category: 'Data & AI' },
  { role: 'Cyber Security',       junior: 80,  mid: 125, senior: 175, growth: 12.5, category: 'Security' },
  { role: 'Solutions Architect',  junior: 95,  mid: 150, senior: 195, growth: 8.9,  category: 'Architecture' },
  { role: 'Frontend Engineer',    junior: 70,  mid: 115, senior: 172, growth: 7.4,  category: 'Engineering' },
  { role: 'Backend Engineer',     junior: 72,  mid: 118, senior: 178, growth: 8.2,  category: 'Engineering' },
  { role: 'QA / Test Engineer',   junior: 62,  mid: 95,  senior: 130, growth: 5.1,  category: 'Quality' },
  { role: 'Business Analyst',     junior: 65,  mid: 100, senior: 140, growth: 4.8,  category: 'Consulting' },
  { role: 'Product Manager',      junior: 80,  mid: 130, senior: 185, growth: 9.2,  category: 'Product' },
  { role: 'Scrum Master / Agile', junior: 75,  mid: 115, senior: 148, growth: 3.6,  category: 'Delivery' },
];

export const SALARY_BY_SECTOR: { sector: string; avg: number; vsNational: number }[] = [
  { sector: 'Consumer Software', avg: 160, vsNational: +5  },
  { sector: 'SaaS',              avg: 155, vsNational: 0   },
  { sector: 'Data & AI',         avg: 157, vsNational: +3  },
  { sector: 'Deep Tech / FinTech', avg: 145, vsNational: -5 },
  { sector: 'Government IT',     avg: 118, vsNational: -22 },
  { sector: 'Consulting',        avg: 105, vsNational: -31 },
  { sector: 'IT Services / Outsourcing', avg: 88, vsNational: -43 },
];

export const GENDER_GAP: { role: string; female_pct: number; pay_gap_pct: number }[] = [];

// QILT 2025 GOS international — Computing and information systems full-time rates.
// Denominator: graduates available for full-time work. Full-time includes other industries.
export const GRAD_EMPLOYMENT: {
  year: number; it_rate: number; all_rate: number; it_salary: number; all_salary: number; est: boolean;
}[] = [];

export const GRAD_BY_FIELD: { field: string; rate: number; salary: number; color: string }[] = [
  { field: 'Computing bachelor, international', rate: 42.2, salary: 0, color: 'var(--vermilion)' },
  { field: 'Computing bachelor, domestic',      rate: 65.3, salary: 0, color: 'var(--jade)' },
  { field: 'Computing coursework masters, international', rate: 44.4, salary: 0, color: 'var(--gold)' },
  { field: 'Computing coursework masters, domestic',      rate: 81.5, salary: 0, color: 'var(--text-muted)' },
];

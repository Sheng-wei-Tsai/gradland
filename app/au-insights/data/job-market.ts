/**
 * AU IT job market data.
 *
 * Evidence window: published and observed from 2024-01-01 onward
 * (docs/audits/2026-12-21-job-outcomes.md).
 *
 * [QILT] 2025 GOS international report, figure 20
 *        https://qilt.edu.au/docs/default-source/default-document-library/2025-gos-international-report.pdf
 *        Observed November 2024 to May 2025.
 */

/**
 * Rough salary bands, A$ thousands. Salary checker only.
 *
 * NOT TRACEABLE as a set. The page these were credited to (ACS Information
 * Age, 23 July 2025) reports the Hays FY25/26 guide. It supports software
 * engineers at about A$120k and seniors at about A$160k, and ML at about
 * A$190k, but gives no junior figures. Checked 23 December 2026. Do not cite a
 * publisher for these bands until each one is replaced from a guide we can
 * open (ticket T2 in docs/audits/2026-12-23-job-seeker-focus-plan.md).
 */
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

// QILT 2025 GOS international: computing and information systems full-time rates.
// Denominator: graduates available for full-time work. Includes jobs outside IT.
export const GRAD_BY_FIELD: { field: string; rate: number; color: string }[] = [
  { field: 'Computing bachelor, international', rate: 42.2, color: 'var(--vermilion)' },
  { field: 'Computing bachelor, domestic',      rate: 65.3, color: 'var(--jade)' },
  { field: 'Computing coursework masters, international', rate: 44.4, color: 'var(--gold)' },
  { field: 'Computing coursework masters, domestic',      rate: 81.5, color: 'var(--text-muted)' },
];

/**
 * Sourced Australian IT labour-market notes for career-help pages.
 * Only figures published and observed from 2024-01-01 onward, taken from
 * docs/audits/2026-12-21-job-outcomes.md and the cited IVI release.
 */

export const AU_TECH_LANDSCAPE_REVIEWED = '2026-12-21';

export const QILT_2025_GOS_INTERNATIONAL = {
  sourceLabel: 'QILT 2025 Graduate Outcomes Survey — international report',
  sourceUrl: 'https://qilt.edu.au/docs/default-source/default-document-library/2025-gos-international-report.pdf',
  observed: 'November 2024 to May 2025, about 4–6 months after graduation',
  published: '2025',
  computingBachelorInternationalFullTime: 42.2,
  computingBachelorDomesticFullTime: 65.3,
  computingCourseworkPostgradInternationalFullTime: 44.4,
  computingCourseworkPostgradDomesticFullTime: 81.5,
  denominator: 'graduates available for full-time work',
  limitation:
    'Full-time work includes jobs outside IT. These rates describe a graduate cohort, not Gradland users, and they do not isolate visa status as the cause of the gap.',
} as const;

export const QILT_2025_UNDERUTILISED = {
  sourceLabel: 'QILT 2025 GOS international report, table 3',
  sourceUrl: 'https://www.qilt.edu.au/docs/default-source/default-document-library/2025-gos-international-report.pdf#page=30',
  bachelorPermanentResidencyReason: 18.2,
  courseworkPermanentResidencyReason: 22.8,
  courseworkExperienceReason: 15.3,
  limitation:
    'Self-reported across all fields of study. This cannot be converted into the share of IT employers who reject a resume because of visa status.',
} as const;

export const JSA_REOS_2025 = {
  sourceLabel: 'Jobs and Skills Australia, Recruitment Experiences and Outlook Survey spotlight, 2025',
  sourceUrl: 'https://www.jobsandskills.gov.au/sites/default/files/2026-02/reos_spotlight_-_successful_recruitment_methods.pdf',
  published: '2026-02',
  recruitingOnlineAds: 58,
  recruitingWordOfMouthOrPoaching: 25,
  recruitingDirectApproach: 12,
  filledViaOnlineAds: 40,
  filledViaWordOfMouthOrPoaching: 24,
  filledViaDirectApproach: 16,
  limitation:
    'The two sets of percentages use different denominators, and employers can use more than one channel. Word of mouth includes several kinds of relationship, not only formal referrals. These are all-industry employer figures, not a personal success rate.',
} as const;

export const SCAMWATCH_2024_JOBS = {
  sourceLabel: 'Australian Scamwatch, 2024 job-scam reports',
  sourceUrl: 'https://www.scamwatch.gov.au/about-us/news-and-alerts/fusion-cell-disrupts-scam-job-networks-targeting-australians',
  reports: 'more than 3,000',
  losses: 'A$13.7 million',
  limitation:
    'Report counts cannot estimate how common scams are on any one platform, or how many losses a warning prevents.',
} as const;

// Use one release throughout. JSA revises earlier months with each release.
// ANZSCO2 States and Territories workbook, Seasonally Adjusted (not Index),
// row 13, AUST / 26. Retain the workbook precision and round only for display.
export const ICT_JOB_ADS = {
  name: 'Internet Vacancy Index · ICT Professionals (ANZSCO 26)',
  publisher: 'Jobs and Skills Australia',
  source: 'https://www.jobsandskills.gov.au/sites/default/files/2026-12/internet_vacancies_anzsco2_occupations_states_and_territories_-_november_2026.xlsx',
  releaseCalendar: 'https://www.jobsandskills.gov.au/data/internet-vacancy-index',
  published: '2026-12-16',
  verifiedAt: '2026-12-24',
  validUntil: '2027-01-27', // scheduled release of December data
  limitation: 'Seasonally adjusted national estimates, rounded to whole ads. They cover all experience levels and miss jobs advertised only on employer sites or filled without online ads. They cannot tell you how many roles accept graduates or a particular visa.',
  months: [
    { observed: '2024-01', onlineAds: 8177.452 },
    { observed: '2024-02', onlineAds: 8347.756 },
    { observed: '2024-03', onlineAds: 8153.805 },
    { observed: '2024-04', onlineAds: 8036.115 },
    { observed: '2024-05', onlineAds: 8155.085 },
    { observed: '2024-06', onlineAds: 7845.124 },
    { observed: '2024-07', onlineAds: 6659.992 },
    { observed: '2024-08', onlineAds: 7978.838 },
    { observed: '2024-09', onlineAds: 7703.309 },
    { observed: '2024-10', onlineAds: 7539.601 },
    { observed: '2024-11', onlineAds: 7462.184 },
    { observed: '2024-12', onlineAds: 7391.785 },
    { observed: '2025-01', onlineAds: 7367.302 },
    { observed: '2025-02', onlineAds: 7256.744 },
    { observed: '2025-03', onlineAds: 6811.333 },
    { observed: '2025-04', onlineAds: 7310.008 },
    { observed: '2025-05', onlineAds: 6926.095 },
    { observed: '2025-06', onlineAds: 6878.81 },
    { observed: '2025-07', onlineAds: 7003.187 },
    { observed: '2025-08', onlineAds: 6653.362 },
    { observed: '2025-09', onlineAds: 6729.008 },
    { observed: '2025-10', onlineAds: 6529.157 },
    { observed: '2025-11', onlineAds: 6305.05 },
    { observed: '2025-12', onlineAds: 6554.339 },
    { observed: '2026-01', onlineAds: 6580.398 },
    { observed: '2026-02', onlineAds: 6000.806 },
    { observed: '2026-03', onlineAds: 6580.469 },
    { observed: '2026-04', onlineAds: 6159.769 },
    { observed: '2026-05', onlineAds: 6160.435 },
    { observed: '2026-06', onlineAds: 5967.4 },
    { observed: '2026-07', onlineAds: 5885.106 },
    { observed: '2026-08', onlineAds: 5782.254 },
    { observed: '2026-09', onlineAds: 5891.409 },
    { observed: '2026-10', onlineAds: 5778.05 },
    { observed: '2026-11', onlineAds: 5958.68 },
  ],
} as const;

export const latestICTMonth = ICT_JOB_ADS.months[ICT_JOB_ADS.months.length - 1];

export function adMonthLabel(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-AU', {
    month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}

export function adCount(value: number) {
  return Math.round(value).toLocaleString('en-AU');
}

// Historical report only. Never append this earlier release to the revised series.
export const TECH_JOB_ADS_2026 = {
  sourceLabel: 'ACS Information Age, 19 November 2026, reporting the Jobs and Skills Australia Internet Vacancy Index',
  sourceUrl: 'https://ia.acs.org.au/article/2026/australian-tech-job-ads-hit-new-historic-low.html',
  observed: 'October 2026',
  onlineAds: 5_743,
  limitation:
    'The index counts ads on SEEK, CareerOne and Workforce Australia. It leaves out roles advertised only on employer websites or filled through people. It includes every experience level.',
} as const;

export const TECH_WORKFORCE_2025 = {
  sourceLabel: 'ACS Information Age, 11 August 2026, reporting Australia\u2019s Digital Pulse 2026',
  sourceUrl: 'https://ia.acs.org.au/article/2026/australia-s-tech-workforce-shrinks-for-first-time.html',
  observed: '2025',
  workers: 967_000,
  changePercent: -0.3,
} as const;

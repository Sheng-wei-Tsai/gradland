/**
 * Sourced Australian IT labour-market notes for career-help pages.
 * Only figures published and observed from 2024-01-01 onward, taken from
 * docs/audits/2026-12-21-job-outcomes.md. No estimated vacancy index.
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

/** Read on 23 December 2026 through ACS's news site; the JSA tables themselves refused automated access. */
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

/**
 * Jobs and Skills Australia — 2026 Occupation Shortage List (OSL), ICT occupations.
 *
 * GENERATED from the official JSA workbooks (do not hand-edit ratings):
 *   - "2026 Occupation Shortage List - 6 digit ANZSCO and OSCA.xlsx", sheet "2026 OSL (ANZSCO 2022)"
 *   - "2026 Unit Group Shortage List - 4 digit ANZSCO.xlsx"
 *   - "2026 OSL Key Findings Report — Downloadable Figures and Tables.xlsx" (Figures 1–2, Table 1, Appendix B1)
 * Published at https://www.jobsandskills.gov.au/data/occupation-shortage-list
 *
 * Ratings: S = Shortage (national), R = Regional shortage, M = Metropolitan shortage
 * (no occupation rated M in 2026), NS = No shortage.
 * Confidence labels (new in 2026): "Clear" = evidence strongly and consistently supports the
 * rating; "On-balance" = evidence points towards the rating, but is either close to the threshold
 * between shortage and no shortage, or the evidence is mixed or limited.
 *
 * The OSL is a labour-market assessment. It is NOT a visa occupation list — the Core Skills
 * Occupation List (CSOL) and the skilled-migration lists are separate (see lib/skilled-migration-data.ts).
 */

export type OslRating = 'S' | 'R' | 'M' | 'NS';
export type OslConfidence = 'Clear' | 'On-balance';

export interface OslOccupation {
  anzsco: string;        // 6-digit ANZSCO 2022 code
  title: string;         // ANZSCO 2022 title, exactly as JSA publishes it
  rating: OslRating;
  confidence: OslConfidence;
}

export const OSL_2026_META = {
  edition: '2026 Occupation Shortage List',
  publisher: 'Jobs and Skills Australia',
  url: 'https://www.jobsandskills.gov.au/data/occupation-shortage-list',
  classification: 'ANZSCO 2022',
  /** Latest input data named in the Key Findings workbook (SERA and REOS extracted 25/08/2026). */
  dataExtracted: '2026-08-25',
  /** Rows in the 6-digit ANZSCO sheet and their ratings. */
  sixDigitTotals: { occupations: 915, S: 239, R: 13, M: 0, NS: 663 },
} as const;

export const OSL_RATING_LABEL: Record<OslRating, string> = {
  S: 'Shortage',
  R: 'Regional shortage',
  M: 'Metro shortage',
  NS: 'No shortage',
};

/** All ICT-related 6-digit occupations (ANZSCO 1351, 224114/224115, 26xxxx, 3131) on the 2026 OSL. */
export const OSL_2026_ICT: OslOccupation[] = [
  { anzsco: '135111', title: 'Chief Information Officer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '135112', title: 'ICT Project Manager', rating: 'NS', confidence: 'Clear' },
  { anzsco: '135199', title: 'ICT Managers nec', rating: 'NS', confidence: 'Clear' },
  { anzsco: '224114', title: 'Data Analyst', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '224115', title: 'Data Scientist', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '261111', title: 'ICT Business Analyst', rating: 'NS', confidence: 'Clear' },
  { anzsco: '261112', title: 'Systems Analyst', rating: 'NS', confidence: 'Clear' },
  { anzsco: '261113', title: 'User Experience Designer (ICT)', rating: 'NS', confidence: 'Clear' },
  { anzsco: '261211', title: 'Multimedia Specialist', rating: 'NS', confidence: 'Clear' },
  { anzsco: '261212', title: 'Web Developer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '261311', title: 'Analyst Programmer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '261312', title: 'Developer Programmer', rating: 'S', confidence: 'On-balance' },
  { anzsco: '261313', title: 'Software Engineer', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '261314', title: 'Software Tester', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '261315', title: 'Cyber Security Engineer', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '261316', title: 'Devops Engineer', rating: 'S', confidence: 'On-balance' },
  { anzsco: '261317', title: 'Penetration Tester', rating: 'S', confidence: 'On-balance' },
  { anzsco: '261399', title: 'Software and Applications Programmers nec', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '262111', title: 'Database Administrator', rating: 'NS', confidence: 'Clear' },
  { anzsco: '262113', title: 'Systems Administrator', rating: 'NS', confidence: 'Clear' },
  { anzsco: '262114', title: 'Cyber Governance Risk and Compliance Specialist', rating: 'S', confidence: 'On-balance' },
  { anzsco: '262115', title: 'Cyber Security Advice and Assessment Specialist', rating: 'S', confidence: 'On-balance' },
  { anzsco: '262116', title: 'Cyber Security Analyst', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '262117', title: 'Cyber Security Architect', rating: 'S', confidence: 'On-balance' },
  { anzsco: '262118', title: 'Cyber Security Operations Coordinator', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '263111', title: 'Computer Network and Systems Engineer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263112', title: 'Network Administrator', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263113', title: 'Network Analyst', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263211', title: 'ICT Quality Assurance Engineer', rating: 'NS', confidence: 'On-balance' },
  { anzsco: '263212', title: 'ICT Support Engineer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263213', title: 'ICT Systems Test Engineer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263299', title: 'ICT Support and Test Engineers nec', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263311', title: 'Telecommunications Engineer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '263312', title: 'Telecommunications Network Engineer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '313111', title: 'Hardware Technician', rating: 'NS', confidence: 'Clear' },
  { anzsco: '313112', title: 'ICT Customer Support Officer', rating: 'NS', confidence: 'Clear' },
  { anzsco: '313113', title: 'Web Administrator', rating: 'NS', confidence: 'Clear' },
  { anzsco: '313199', title: 'ICT Support Technicians nec', rating: 'NS', confidence: 'Clear' },
];

/** 4-digit unit-group ratings (the unit-group list rates the group as a whole). */
export const OSL_2026_ICT_UNIT_GROUPS: { code: string; title: string; rating: OslRating }[] = [
  { code: '1351', title: 'ICT Managers', rating: 'NS' },
  { code: '2241', title: 'Mathematical Science Professionals', rating: 'NS' },
  { code: '2611', title: 'ICT Business and Systems Analysts', rating: 'NS' },
  { code: '2612', title: 'Multimedia Specialists and Web Developers', rating: 'NS' },
  { code: '2613', title: 'Software and Applications Programmers', rating: 'NS' },
  { code: '2621', title: 'Database and Systems Administrators, and ICT Security Specialists', rating: 'NS' },
  { code: '2631', title: 'Computer Network Professionals', rating: 'NS' },
  { code: '2632', title: 'ICT Support and Test Engineers', rating: 'NS' },
  { code: '2633', title: 'Telecommunications Engineering Professionals', rating: 'NS' },
  { code: '3131', title: 'ICT Support Technicians', rating: 'NS' },
];

/**
 * Share of occupations rated in shortage, 2022–2026 OSLs (Key Findings Figures 1 and 2).
 * "all" = all occupations; "professionals" = ANZSCO Major Group 2 (includes ICT Professionals).
 */
export const OSL_SHARE_IN_SHORTAGE: { year: number; all: number; professionals: number }[] = [
  { year: 2022, all: 31.2, professionals: 39.3 },
  { year: 2023, all: 36.2, professionals: 48.1 },
  { year: 2024, all: 32.6, professionals: 44.9 },
  { year: 2025, all: 28.7, professionals: 38.7 },
  { year: 2026, all: 27.3, professionals: 37.0 },
];

/** Key Findings Table 1: rating changes between the 2025 and 2026 OSLs (all occupations). */
export const OSL_2025_TO_2026_CHANGES = {
  stillInShortage: 251,
  movedIntoShortage: 28,
  movedOutOfShortage: 42,
  stillNoShortage: 700,
  total: 1021,
} as const;

/** Key Findings Appendix B Table B1: ICT Professionals in shortage on every OSL 2021–2026. */
export const OSL_ICT_PROFESSIONALS_PERSISTENT_2021_2026 = 4;

const BY_CODE = new Map(OSL_2026_ICT.map(o => [o.anzsco, o]));

/** Look up an ICT occupation's 2026 OSL rating. Returns undefined for codes outside the ICT set. */
export function getOsl2026(anzsco: string): OslOccupation | undefined {
  return BY_CODE.get(anzsco);
}

export function isInShortage(o: Pick<OslOccupation, 'rating'>): boolean {
  return o.rating !== 'NS';
}


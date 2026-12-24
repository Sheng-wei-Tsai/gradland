// Reviewed employer pages, not a feed of live vacancies. A 200 only establishes
// reachability. A blocked direct GET is distinct from a missing program.
export interface GradProgram {
  company: string;
  slug: string;
  program: string;
  sourceUrl: string;
  eligibilityUrl?: string;
  verifiedAt: string;
  httpStatus: 200 | 403;
  applicationWindow: {
    kind: 'published' | 'typical' | 'unknown';
    detail: string;
  };
  workRights: string | null;
}

const BANK_RIGHTS = 'Australian or New Zealand citizen, or Australian permanent resident at application.';
const NO_WINDOW = { kind: 'unknown', detail: 'No Australian application dates listed. Check individual jobs.' } as const;

export function applicationTiming({ applicationWindow: { kind, detail } }: GradProgram) {
  return kind === 'typical' ? `Estimated timing · ${detail}` : detail;
}

export function workRightsNote({ workRights }: GradProgram) {
  return workRights ?? 'Not publicly specified. Check the application page.';
}

export const GRAD_PROGRAMS: GradProgram[] = [
  {
    company: 'Atlassian', slug: 'atlassian', program: 'Graduate Program · Australia and New Zealand',
    sourceUrl: 'https://www.atlassian.com/company/careers/earlycareers',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'typical', detail: 'February to June recruitment. February and August are start months.' },
    workRights: null,
  },
  {
    company: 'Canva', slug: 'canva', program: 'Launchpad · early careers',
    sourceUrl: 'https://www.lifeatcanva.com/en/early-careers/',
    verifiedAt: '2026-12-24', httpStatus: 403,
    applicationWindow: { kind: 'unknown', detail: 'Expressions of interest only at review. The 2026–27 internship is separate.' },
    workRights: null,
  },
  {
    company: 'Google AU', slug: 'google-au', program: 'Students · global careers directory',
    sourceUrl: 'https://www.google.com/about/careers/applications/students/',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: NO_WINDOW, workRights: null,
  },
  {
    company: 'Amazon / AWS AU', slug: 'amazon-aws', program: 'Software Development Graduate · Sydney 2027',
    sourceUrl: 'https://atoz.amazon/en-us/jobs/job/10462014',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'published', detail: 'Posted 30 June 2026. No closing date listed for this role.' },
    workRights: null,
  },
  {
    company: 'Commonwealth Bank (CBA)', slug: 'cba', program: 'Graduate Program',
    sourceUrl: 'https://www.commbank.com.au/about-us/careers/graduate-intern-programs.html',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'typical', detail: 'Applications open in March and August. Check the stream for deadlines.' },
    workRights: BANK_RIGHTS + ' Excludes subclass 820 and bridging visas while awaiting PR.',
  },
  {
    company: 'Accenture AU', slug: 'accenture', program: 'Early careers · Technology',
    sourceUrl: 'https://www.accenture.com/au-en/careers/life-at-accenture/entry-level',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: NO_WINDOW, workRights: null,
  },
  {
    company: 'Deloitte Digital AU', slug: 'deloitte-digital', program: 'Deloitte Graduate Program · selected streams',
    sourceUrl: 'https://www.deloitte.com/au/en/careers/students/graduate-program-careers.html',
    eligibilityUrl: 'https://www.deloitte.com/au/en/careers/students/how-we-hire.html',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'published', detail: 'Main 2028 intake opens in February 2027. No closing date listed.' },
    workRights: 'Selected roles consider international students. Deloitte lists a self-arranged 485 or 189, with study and English requirements. Confirm the stream and office before applying.',
  },
  {
    company: 'IBM AU', slug: 'ibm-au', program: 'Entry-level opportunities · careers directory',
    sourceUrl: 'https://www.ibm.com/au-en/careers/career-opportunities',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: NO_WINDOW, workRights: null,
  },
  {
    company: 'Optiver', slug: 'optiver', program: 'Graduate Software Developer · Sydney 2027',
    sourceUrl: 'https://www.optiver.com/join-us/jobs/technology/sydney/expressions-of-interest-graduate-software-developer-2027',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'unknown', detail: 'Expression of interest only. No formal application dates listed.' },
    workRights: 'Australian or New Zealand citizen, Australian permanent resident or evidence of full working rights. Confirm your visa with the recruiter.',
  },
  {
    company: 'TCS AU', slug: 'tcs', program: 'Australia careers · no graduate intake confirmed',
    sourceUrl: 'https://www.tcs.com/careers/australia',
    verifiedAt: '2026-12-24', httpStatus: 403,
    applicationWindow: NO_WINDOW, workRights: null,
  },
  {
    company: 'Westpac', slug: 'westpac', program: 'Graduate Program · Technology',
    sourceUrl: 'https://www.westpac.com.au/about-westpac/careers/graduate-program/',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'typical', detail: 'July to August. Institutional Bank has a separate schedule.' },
    workRights: BANK_RIGHTS,
  },
  {
    company: 'ANZ Bank', slug: 'anz', program: 'Graduate Program · Technology in Australia',
    sourceUrl: 'https://www.anz.com.au/careers/career-programs/graduate-program/',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: NO_WINDOW, workRights: BANK_RIGHTS,
  },
  {
    company: 'NAB', slug: 'nab', program: 'Graduate Program · 2028 intake',
    sourceUrl: 'https://www.nab.com.au/about-us/careers/early-careers/graduate-careers',
    verifiedAt: '2026-12-24', httpStatus: 200,
    applicationWindow: { kind: 'published', detail: 'February to March 2027 in the recruitment timetable. Confirm dates before applying.' },
    workRights: BANK_RIGHTS + ' Temporary visa holders are ineligible.',
  },
];

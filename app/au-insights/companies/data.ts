import { GRAD_PROGRAMS, applicationTiming, workRightsNote } from '../data/grad-programs';

export interface CompanyData {
  slug: string;
  name: string;
  sourceLabel: string;
  sourceUrl: string;
  eligibilityUrl?: string;
  httpStatus: 200 | 403;
  verifiedAt: string;
  timing: string;
  workRights: string;
  practice: string;
}

// One evidence record per program. Dates and work rights apply only to the
// linked pathway. Practice prompts are editorial exercises, not employer questions.
function profile(slug: string, practice: string): CompanyData {
  const entry = GRAD_PROGRAMS.find(program => program.slug === slug);
  if (!entry) throw new Error(`Missing employer source for ${slug}`);
  return {
    slug, name: entry.company, practice,
    sourceLabel: entry.program, sourceUrl: entry.sourceUrl, eligibilityUrl: entry.eligibilityUrl,
    httpStatus: entry.httpStatus, verifiedAt: entry.verifiedAt,
    timing: applicationTiming(entry), workRights: workRightsNote(entry),
  };
}

export const COMPANIES: CompanyData[] = [
  profile('atlassian', 'Describe a change you made after a code review. How did you check it worked for the rest of the team?'),
  profile('canva', 'Pick a design tool you use. How would you test keyboard access to its editing controls?'),
  profile('google-au', 'Filter for Australian locations before choosing a role. Practise explaining the time and space costs of two ways to search a dataset.'),
  profile('amazon-aws', 'Walk through a service you built from requirements to monitoring. What would you do if it stopped responding?'),
  profile('optiver', 'Explain how you measured latency in a project. Which tests would you run before accepting a faster implementation?'),
  {
    slug: 'safetyCulture', name: 'SafetyCulture',
    sourceLabel: 'Mitti careers · Engineering, Product and Design',
    sourceUrl: 'https://mitti.com/careers', verifiedAt: '2026-12-24', httpStatus: 200,
    timing: 'The SafetyCulture careers link redirects to Mitti. Check Australian locations and experience requirements for each job.',
    workRights: 'Not publicly specified for a graduate intake. Check the application page.',
    practice: 'How would you save an inspection offline and handle conflicting edits when the device reconnects?',
  },
  profile('accenture', 'Describe a technical trade-off to a client who has a fixed deadline. What would you deliver first?'),
  profile('ibm-au', 'Choose an entry-level job in Australia. Match one requirement to a project and show how you debugged it.'),
  profile('tcs', 'Ask which Australian teams take recent graduates. Prepare an example of reproducing a customer issue and testing a fix.'),
  profile('cba', 'Check the academic cut-off for Engineering and Cyber Security. How would you investigate a failed transfer without logging personal data?'),
  profile('deloitte-digital', 'Check the specific practice area before applying. Explain how you would validate a client dataset before presenting a recommendation.'),
];

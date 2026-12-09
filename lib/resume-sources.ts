/**
 * Sources behind the resume analyser's checks and rubric, shown on the
 * methodology page and next to each check. `checked` says how the claim was
 * confirmed, so nothing reads as more certain than it is.
 */
export interface ResumeSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** What the analyser relies on from this source, in one sentence. */
  usedFor: string;
  /** Where the claim was confirmed and any caveat about the source. */
  checked: string;
}

export const RESUME_SOURCES: Record<string, ResumeSource> = {
  ladders: {
    id: 'ladders',
    title: 'Eye-Tracking Study (2018)',
    publisher: 'Ladders, Inc. (summarised by HR Dive)',
    url: 'https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-7-seconds/541582/',
    usedFor:
      'On a first skim, recruiters looked mostly at name, current and previous titles and employers, start and end dates, and education.',
    checked:
      'US study by a job-board company; it does not publish how many recruiters took part. We use it only for what recruiters look at, not for how many seconds they spend.',
  },
  seekFormat: {
    id: 'seekFormat',
    title: 'How to format your resumé',
    publisher: 'SEEK',
    url: 'https://www.seek.com.au/career-advice/article/this-is-what-a-great-resume-looks-like',
    usedFor: 'Length guidance for Australian resumes: one to two pages for most people, longer for senior or academic roles.',
    checked:
      "SEEK's own guides disagree on the upper limit (another SEEK page says two to four pages), so 3 pages is a warning, not a fail.",
  },
  seekPrivacy: {
    id: 'seekPrivacy',
    title: "The dos and don'ts of protecting your privacy while job hunting",
    publisher: 'SEEK',
    url: 'https://www.seek.com.au/career-advice/article/the-dos-and-donts-of-protecting-your-privacy-while-job-hunting',
    usedFor: 'Leave personal details an employer does not need, such as your full street address, off a resume you send widely.',
    checked: 'Confirmed through search results; the page could not be opened from our build environment.',
  },
  qhrcAge: {
    id: 'qhrcAge',
    title: 'Age discrimination',
    publisher: 'Queensland Human Rights Commission',
    url: 'https://www.qhrc.qld.gov.au/your-rights/discrimination-law/age',
    usedFor:
      'Employers should generally not ask for your age or date of birth on application forms or in interviews; it can be collected after you are hired.',
    checked: 'State commission guidance; the federal Age Discrimination Act 2004 applies nationally.',
  },
  ahrcRecruitment: {
    id: 'ahrcRecruitment',
    title: 'A step-by-step guide to preventing discrimination in recruitment',
    publisher: 'Australian Human Rights Commission',
    url: 'https://humanrights.gov.au/our-work/employers/step-step-guide-preventing-discrimination-recruitment',
    usedFor: 'Sex, marital status, religion and age are protected attributes that must not drive hiring decisions.',
    checked: 'Federal guidance for employers.',
  },
  seekRightToWork: {
    id: 'seekRightToWork',
    title: 'How does verified Right to Work help employers',
    publisher: 'SEEK Pass',
    url: 'https://help.seekpass.co/hc/en-au/articles/360000440275-How-does-verified-Right-to-Work-help-employers',
    usedFor:
      'Employers must make sure the people they hire are allowed to work in Australia, and job ads can ask applicants to confirm their right to work.',
    checked:
      'Advice on whether to state work rights on the resume itself differs between sources; we ask for one clear line because the question gets asked either way.',
  },
  styleManual: {
    id: 'styleManual',
    title: 'Spelling',
    publisher: 'Australian Government Style Manual',
    url: 'https://www.stylemanual.gov.au/grammar-punctuation-and-conventions/spelling',
    usedFor: 'Use an Australian dictionary (Macquarie or the Australian Concise Oxford), which give -ise and -our spellings.',
    checked: 'Government style guide; private employers are not bound by it, so US spelling is a warning only.',
  },
  ahriAi: {
    id: 'ahriAi',
    title: 'Quarterly Australian Work Outlook, December 2025',
    publisher: 'Australian HR Institute',
    url: 'https://www.ahri.com.au/resources/hr-research/ahri-quarterly-australian-work-outlook-december-2025',
    usedFor: 'Among employers that use AI in hiring, screening and shortlisting is the most common use.',
    checked:
      'Survey of 600+ HR decision-makers, confirmed through search results. Reported adoption figures vary widely between surveys, so we quote no single percentage.',
  },
  sheard: {
    id: 'sheard',
    title: 'Algorithm-facilitated discrimination (Journal of Law and Society, 2025)',
    publisher: 'Dr Natalie Sheard, Melbourne Law School',
    url: 'https://pursuit.unimelb.edu.au/articles/discrimination-by-recruitment-algorithms-is-a-real-problem',
    usedFor:
      'Interviews with Australian recruiters found AI screening tools can screen people out on things like employment gaps, and can repeat past hiring bias.',
    checked: 'Peer-reviewed socio-legal research based on interviews, not a measurement of any one product.',
  },
};

export type ResumeSourceId = keyof typeof RESUME_SOURCES;

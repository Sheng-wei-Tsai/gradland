import { describe, it, expect } from 'vitest';
import {
  isITTitle, detectState, isAustralianLocation, remoteOpenToAustralia, isRemoteText,
  classifyWorkRights, detectSeniority, detectEmploymentType, OPEN_TO_VISA_HOLDERS,
  parsePostedDate, parseSalary, formatSalaryRange, sanitizeSalaryDisplay, stripHtml, clusterKey,
} from '@/lib/jobs/classify';

describe('isITTitle', () => {
  it.each([
    'Software Engineer', 'Graduate Software Developer', 'Senior Data Engineer',
    'Cloud Engineer (AWS)', 'Junior Business Analyst', 'Cyber Security Analyst',
    'QA Tester', 'IT Support Officer', 'DevOps Engineer', 'Frontend Developer - React',
    'Machine Learning Engineer', '.NET Developer', 'Systems Administrator', 'ICT Graduate Program',
  ])('accepts %s', title => expect(isITTitle(title)).toBe(true));

  it.each([
    'Civil Engineer', 'Mechanical Engineer', 'Finance Analyst', 'Data Entry Clerk',
    'Registered Nurse', 'Electrical Engineer', 'Account Manager', 'Chef', 'Sales Executive',
  ])('rejects %s', title => expect(isITTitle(title)).toBe(false));
});

describe('detectState / isAustralianLocation', () => {
  it.each([
    ['Sydney NSW', 'NSW'], ['Melbourne, Victoria', 'VIC'], ['Brisbane City', 'QLD'],
    ['Perth WA 6000', 'WA'], ['Adelaide', 'SA'], ['Canberra', 'ACT'], ['Hobart', 'TAS'], ['Darwin', 'NT'],
    ['Perth, WA, Australia', 'WA'],
  ])('%s → %s', (loc, state) => expect(detectState(loc)).toBe(state));

  it('does not treat US "WA" / "Seattle, WA" as Western Australia', () => {
    expect(detectState('Seattle, WA')).toBeNull();
    expect(isAustralianLocation('Seattle, WA')).toBe(false);
  });

  it('accepts "Australia" without a state', () => {
    expect(isAustralianLocation('Remote - Australia')).toBe(true);
    expect(isAustralianLocation('London, UK')).toBe(false);
    expect(isAustralianLocation('')).toBe(false);
  });
});

describe('remote', () => {
  it('detects remote text', () => {
    expect(isRemoteText('Remote')).toBe(true);
    expect(isRemoteText('Sydney', 'Hybrid')).toBe(false);
  });

  it('keeps remote roles open to Australia and drops country-locked ones', () => {
    expect(remoteOpenToAustralia('Australia')).toBe(true);
    expect(remoteOpenToAustralia('APAC')).toBe(true);
    expect(remoteOpenToAustralia('Worldwide')).toBe(true);
    expect(remoteOpenToAustralia('USA Only')).toBe(false);
    expect(remoteOpenToAustralia('Worldwide (USA timezones)')).toBe(false);
    expect(remoteOpenToAustralia('Europe')).toBe(false);
  });
});

describe('classifyWorkRights', () => {
  it('flags security clearance first', () => {
    expect(classifyWorkRights('Must hold a current NV1 clearance. Australian citizens only.')).toBe('clearance');
    expect(classifyWorkRights('Baseline clearance required')).toBe('clearance');
  });

  it('flags citizen / PR-only roles', () => {
    expect(classifyWorkRights('This role is open to Australian citizens or permanent residents only.')).toBe('citizen_pr');
    expect(classifyWorkRights('Applicants must be an Australian citizen.')).toBe('citizen_pr');
  });

  it('flags roles needing existing work rights (485 holders qualify)', () => {
    expect(classifyWorkRights('You must have full working rights in Australia.')).toBe('work_rights');
    expect(classifyWorkRights('Unfortunately we are unable to offer visa sponsorship.')).toBe('work_rights');
  });

  it('flags sponsorship offered', () => {
    expect(classifyWorkRights('Visa sponsorship is available for the right candidate.')).toBe('sponsorship');
    expect(classifyWorkRights('We are happy to sponsor 482 visas.')).toBe('sponsorship');
  });

  it('lets "no sponsorship" win over a sponsorship mention', () => {
    expect(classifyWorkRights('No visa sponsorship available.')).toBe('work_rights');
  });

  it('returns unspecified when the ad is silent', () => {
    expect(classifyWorkRights('Build great APIs with TypeScript.')).toBe('unspecified');
    expect(classifyWorkRights(null, undefined)).toBe('unspecified');
  });

  it('does not treat unspecified ads as open to visa holders', () => {
    expect(OPEN_TO_VISA_HOLDERS).toEqual(['sponsorship', 'work_rights']);
    expect(OPEN_TO_VISA_HOLDERS).not.toContain('unspecified');
  });
});

// Sentences copied from Australian ads on public employer boards, 2026-12-24.
describe('classifyWorkRights — wording from full employer ads', () => {
  it.each([
    "Visa sponsorship: We do sponsor visas! However, we aren't able to successfully sponsor visas for every role and every candidate. But if we make you an offer, we will make every reasonable effort to get you a visa.",
    'We offer visa sponsorship and relocation support.',
    'We can consider 482 visa sponsorship for exceptional candidates.',
    "Don't have work rights yet?\nWe’re open to sponsoring visas for the right person.",
    'Benefits:\nVisa sponsorship and relocation assistance',
  ])('sponsorship: %s', text => expect(classifyWorkRights(text)).toBe('sponsorship'));

  it.each([
    'Please note that you will require current working rights to be considered for the role.',
    'Unfortunately, we are not in a position to offer visa sponsorship at this time.',
    'This remote position requires you to be located in Western Australia with unrestricted rights to work.',
    'Successful candidates must have full-time Australian working rights on an ongoing basis.',
    'For this role, only those candidates with the eligible right to work will be considered.',
    'Full working rights for Australia.',
    'You must be legally entitled to work in Australia.',
    "We don't provide visa sponsorship for this role.",
    'Open to Australian citizens, permanent residents or those with a valid working visa.',
    'We usually sponsor visas. For this role you must have full working rights in Australia.',
  ])('work_rights: %s', text => expect(classifyWorkRights(text)).toBe('work_rights'));

  it.each([
    'Ability to obtain and maintain an Australian Government Security Clearance',
    'Based in Canberra, with a current Security Clearance (NV1 or NV2)',
    'Active Security Clearance',
    'NV1 clearance is required; NV2 is desirable.',
  ])('clearance: %s', text => expect(classifyWorkRights(text)).toBe('clearance'));

  it.each([
    'Must be an Australian citizen or permanent resident with full working rights.',
    'You must be an Australian citizen and have full working rights.',
  ])('citizen_pr: %s', text => expect(classifyWorkRights(text)).toBe('citizen_pr'));

  it.each([
    'We do not discriminate on the basis of race, national origin, citizenship or visa status.',
    "You're able to obtain DSD security clearance (desired)",
    'You are the person an executive sponsor calls when a programme is not on track.',
    'Company-sponsored volunteering days to give back.',
    'We sponsor local tech events and can offer sponsorship for conferences.',
    'Do you require visa sponsorship?',
    'Applicants must have the right to work in the United Kingdom.',
    'We are unable to sponsor visas in the United States.',
    'Candidates requiring visa sponsorship will be asked about it at interview.',
  ])('unspecified: %s', text => expect(classifyWorkRights(text)).toBe('unspecified'));
});

describe('stripHtml entities', () => {
  it('decodes numeric and typographic entities without letting markup through', () => {
    expect(stripHtml('<p>We&rsquo;re hiring&#xa0;in&#160;Sydney &ndash; don&#8217;t wait</p>')).toBe('We’re hiring in Sydney – don’t wait');
    expect(stripHtml('&#60;script&#62;x&#x3c;/script&#x3e;')).not.toMatch(/[<>]/);
    expect(stripHtml('&#99999999;')).toBe('&#99999999;');
  });
});

describe('detectSeniority / detectEmploymentType', () => {
  it.each([
    ['2027 Graduate Software Engineer', 'graduate'], ['Software Engineering Intern', 'intern'],
    ['Junior Developer', 'junior'], ['Senior Backend Engineer', 'senior'],
    ['Lead Engineer', 'lead'], ['Engineering Manager', 'lead'], ['Software Engineer', 'mid'],
  ])('%s → %s', (title, level) => expect(detectSeniority(title)).toBe(level));

  it('detects employment type', () => {
    expect(detectEmploymentType('Contract', '6 month fixed-term')).toBe('contract');
    expect(detectEmploymentType('full_time permanent')).toBe('full-time');
    expect(detectEmploymentType('Part time')).toBe('part-time');
    expect(detectEmploymentType('')).toBeNull();
  });
});

describe('parsePostedDate', () => {
  const now = new Date('2026-12-08T00:00:00Z');

  it('parses ISO and epoch', () => {
    expect(parsePostedDate('2026-12-01T10:00:00Z', now)).toBe('2026-12-01T10:00:00.000Z');
    expect(parsePostedDate(Date.parse('2026-12-01T00:00:00Z'), now)).toBe('2026-12-01T00:00:00.000Z');
    expect(parsePostedDate(Date.parse('2026-12-01T00:00:00Z') / 1000, now)).toBe('2026-12-01T00:00:00.000Z');
  });

  it('parses Workday-style relative text', () => {
    expect(parsePostedDate('Posted Today', now)).toBe(now.toISOString());
    expect(parsePostedDate('Posted Yesterday', now)).toBe('2026-12-07T00:00:00.000Z');
    expect(parsePostedDate('Posted 3 Days Ago', now)).toBe('2026-12-05T00:00:00.000Z');
    expect(parsePostedDate('Posted 30+ Days Ago', now)).toBe('2026-11-08T00:00:00.000Z');
  });

  it('rejects garbage, future and very old dates', () => {
    expect(parsePostedDate('not a date', now)).toBeNull();
    expect(parsePostedDate('2027-06-01', now)).toBeNull();
    expect(parsePostedDate('2020-01-01', now)).toBeNull();
    expect(parsePostedDate(undefined, now)).toBeNull();
  });
});

describe('parseSalary', () => {
  it('parses annual ranges', () => {
    expect(parseSalary('$90,000 - $110,000 + super')).toMatchObject({ min: 90_000, max: 110_000 });
    expect(parseSalary('$95k–$120k')).toMatchObject({ min: 95_000, max: 120_000 });
  });

  it('annualises hourly and daily rates', () => {
    expect(parseSalary('$60 - $70 per hour')).toMatchObject({ min: 60 * 1976, max: 70 * 1976 });
    expect(parseSalary('$800 per day')).toMatchObject({ min: 800 * 230, max: null });
  });

  it('ignores non-salary numbers', () => {
    expect(parseSalary('Level 5').min).toBeNull();
    expect(parseSalary('Competitive').min).toBeNull();
    expect(parseSalary('').text).toBeNull();
  });

  it('formats ranges and drops implausible zero/sub-annual numbers', () => {
    expect(formatSalaryRange(90_000, 110_000)).toBe('$90k – $110k');
    expect(formatSalaryRange(90_000, null)).toBe('From $90k');
    expect(formatSalaryRange(null, null)).toBeNull();
    expect(formatSalaryRange(0, null)).toBeNull();
    expect(formatSalaryRange(120, null)).toBeNull();
    expect(formatSalaryRange(400, 499)).toBeNull();
  });

  it('sanitizes stored salary labels and omits zero-dollar placeholders', () => {
    expect(sanitizeSalaryDisplay('From $0k', 120, null)).toBeNull();
    expect(sanitizeSalaryDisplay('From $0k', null, null)).toBeNull();
    expect(sanitizeSalaryDisplay('Up to $0k', null, 0)).toBeNull();
    expect(sanitizeSalaryDisplay('$0k – $0k', 0, 0)).toBeNull();
    expect(sanitizeSalaryDisplay('$0', null, null)).toBeNull();
    expect(sanitizeSalaryDisplay('   ', null, null)).toBeNull();
    expect(sanitizeSalaryDisplay('$130k – $180k', 130_000, 180_000)).toBe('$130k – $180k');
    expect(sanitizeSalaryDisplay('$85/hr', null, null)).toBe('$85/hr');
  });
});

describe('stripHtml / clusterKey', () => {
  it('strips tags and decodes entities', () => {
    expect(stripHtml('<p>Hello&nbsp;<b>world</b> &amp; co</p><script>x()</script>')).toBe('Hello world & co');
  });

  it('collapses company suffixes and bracketed noise', () => {
    expect(clusterKey('Software Engineer (Remote)', 'Canva Pty Ltd', 'NSW'))
      .toBe(clusterKey('Software Engineer', 'Canva', 'NSW'));
    expect(clusterKey('Software Engineer', 'Canva', 'NSW'))
      .not.toBe(clusterKey('Software Engineer', 'Canva', 'VIC'));
  });
});

describe('HTML hardening (CodeQL regressions)', () => {
  it('decodes entities once — "&amp;lt;" stays text, never becomes a tag', () => {
    expect(stripHtml('a &amp;lt;script&amp;gt; b')).toBe('a &lt;script&gt; b');
  });

  it('removes nested tags that a single pass would leave behind', () => {
    const out = stripHtml('<scr<script>ipt>alert(1)</script>Hello<<b>i>');
    expect(out).not.toMatch(/[<>]/);
    expect(out).toContain('Hello');
  });

  it('drops angle brackets produced by decoding', () => {
    expect(stripHtml('&lt;img src=x onerror=alert(1)&gt;')).not.toMatch(/[<>]/);
  });
});

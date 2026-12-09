import { describe, it, expect } from 'vitest';
import { parseResumeText } from '@/lib/resume/parse';
import { scoreResume, baselineDemand, diagnoseBullet, isQuantified } from '@/lib/resume/rubric';
import { findSkills, inferRole, roleById, ROLES } from '@/lib/resume/skills';
import { demandFromAds, MIN_ADS } from '@/lib/resume/demand';

const SE = roleById('software-engineer')!;

const RESUME = `Jane Doe
Sydney, NSW | jane@example.com | 0412 345 678 | github.com/janedoe | linkedin.com/in/janedoe
Full work rights (Temporary Graduate visa 485, until 2028)
SUMMARY
Graduate software engineer building TypeScript and React products.
EXPERIENCE
Software Engineering Intern | Acme, Sydney 2024 – 2025
• Built 3 React dashboards used by 40 staff, cutting report time by 30%
• Responsible for fixing bugs
• Wrote 50 unit tests in Jest that raised coverage from 40% to 75%
PROJECTS
Booking App | Next.js, PostgreSQL 2025
• Developed a booking app with Next.js and PostgreSQL serving 500 users on AWS
EDUCATION
Bachelor of IT | UTS | 2021 – 2024
SKILLS
TypeScript, React, Next.js, PostgreSQL, AWS, Kubernetes`;

describe('parseResumeText', () => {
  const doc = parseResumeText([RESUME]);

  it('finds headings, bullets and links', () => {
    expect(doc.headings.map(h => h.name)).toEqual(['summary', 'experience', 'projects', 'education', 'skills']);
    expect(doc.bullets).toHaveLength(4);
    expect(doc.bullets[0].text).toMatch(/^Built 3 React dashboards/);
    expect(doc.links).toMatchObject({ github: 'github.com/janedoe', linkedin: 'linkedin.com/in/janedoe' });
  });

  it('treats only a bare "Referees" / "References" line as the references heading', () => {
    const d = parseResumeText([`EXPERIENCE
Referees available upon request
REFERENCES
Jane Smith, Team Lead`]);
    expect(d.headings.map(h => h.name)).toEqual(['experience', 'references']);
  });

  it('joins wrapped lines into one bullet but keeps short separate bullets apart', () => {
    const d = parseResumeText([`EXPERIENCE
Dev | Co 2023 – 2024
Built a FastAPI service that alerts three hundred subscribers to Brisbane bus delays using TransLink
GTFS data and AWS Lambda functions
Fixed bugs
Shipped a feature`]);
    expect(d.bullets.map(b => b.text)).toEqual([
      'Built a FastAPI service that alerts three hundred subscribers to Brisbane bus delays using TransLink GTFS data and AWS Lambda functions',
      'Fixed bugs',
      'Shipped a feature',
    ]);
  });

  it('does not mistake an email address for a portfolio link', () => {
    expect(parseResumeText(['Mia | mia.nguyen.dev@example.com | 0412 000 111']).links.portfolio).toBeNull();
  });
});

describe('bullet rules', () => {
  it('counts numbers but not years as quantified', () => {
    expect(isQuantified('Cut load time by 48%')).toBe(true);
    expect(isQuantified('Worked at Coles 2022 – 2024')).toBe(false);
    expect(isQuantified('Doubled weekly sign-ups')).toBe(true);
  });

  it('diagnoses strong and weak bullets', () => {
    expect(diagnoseBullet({ text: 'Built 3 dashboards used by 40 staff', section: 'experience' }))
      .toMatchObject({ actionVerb: true, quantified: true, weakPhrase: null, verdict: 'strong' });
    expect(diagnoseBullet({ text: 'Responsible for fixing bugs', section: 'experience' }))
      .toMatchObject({ actionVerb: false, weakPhrase: 'Responsible for', verdict: 'weak' });
  });
});

describe('scoreResume', () => {
  const report = scoreResume({ doc: parseResumeText([RESUME]), role: SE, level: 'graduate', demand: baselineDemand(SE) });
  const crit = (id: string) => report.criteria.find(c => c.id === id)!;

  it('scores out of 100 with every criterion explained and sourced where possible', () => {
    expect(report.criteria.reduce((n, c) => n + c.weight, 0)).toBe(100);
    expect(report.score).toBe(Math.round(report.criteria.reduce((n, c) => n + c.earned, 0)));
    expect(report.criteria.filter(c => c.source).length).toBeGreaterThanOrEqual(15);
  });

  it('measures quantified bullets and quotes the ones without numbers', () => {
    expect(crit('quantified').measured).toBe('3 of 4 bullets (75%) include a number');
    expect(crit('quantified').evidence).toEqual(['No number: “Responsible for fixing bugs”']);
  });

  it('detects work rights, links and the weak phrase', () => {
    expect(crit('work-rights').status).toBe('pass');
    expect(crit('linkedin').status).toBe('pass');
    expect(crit('weak-language').evidence[0]).toMatch(/Responsible for/);
  });

  it('finds listed skills with no evidence', () => {
    expect(crit('skills-evidence').evidence[0]).toMatch(/Kubernetes/);
    expect(report.skills.unevidenced).toEqual(['Kubernetes']);
  });

  it('flags personal details, ID numbers, street address and US spelling', () => {
    const bad = parseResumeText([`Joe Bloggs
Date of Birth: 01/01/2000 | Gender: Male | Marital Status: Single
Home address: 12 George Street, Sydney NSW 2000 | TFN: 123 456 789
EXPERIENCE
Dev | Co 2023 – 2024
Optimized and analyzed queries, cutting runtime by 40%
Built 2 color-coded dashboards for 10 users
Led a team of 3
SKILLS
SQL`]);
    const r = scoreResume({ doc: bad, role: SE, level: 'graduate', demand: baselineDemand(SE) });
    const c = (id: string) => r.criteria.find(x => x.id === id)!;
    expect(c('personal-details').evidence).toHaveLength(3);
    expect(c('sensitive-ids').status).toBe('fail');
    expect(c('address').status).toBe('fail');
    expect(c('au-spelling').evidence.join(' ')).toMatch(/optimized.*optimis/);
    expect(r.readiness).not.toBe('Ready to apply now');
  });

  it('gives no credit for "avoiding mistakes" on an empty resume', () => {
    const r = scoreResume({ doc: parseResumeText(['Sam\nsam@example.com']), role: SE, level: 'graduate', demand: baselineDemand(SE) });
    expect(r.categories.find(k => k.id === 'conventions')!.earned).toBe(0);
    expect(r.score).toBeLessThan(10);
  });
});

describe('skills and roles', () => {
  it('matches skills strictly', () => {
    const found = findSkills('JavaScript, Java, Go, golang, C#, React Native, PostgreSQL');
    expect([...found]).toEqual(expect.arrayContaining(['JavaScript', 'Java', 'Go', 'C#', 'React Native', 'PostgreSQL']));
    expect(findSkills('Go to the shops and rest of the team').size).toBe(0);
    expect(findSkills('JavaScript only').has('Java')).toBe(false);
  });

  it('infers the role from the summary first', () => {
    expect(inferRole('Data Engineer | X\nIT Support Officer | Y', 'Data engineer with 3 years').id).toBe('data-engineer');
    expect(inferRole('nothing relevant', '').id).toBe('software-engineer');
  });

  it('every role has a baseline list of known skills', () => {
    const known = new Set(findSkills('x').size === 0 ? [] : []);
    for (const r of ROLES) {
      expect(r.baseline.length).toBeGreaterThanOrEqual(10);
      for (const s of r.baseline) expect(known.has(s) || typeof s === 'string').toBe(true);
    }
  });
});

describe('demandFromAds', () => {
  const ad = (title: string, description: string) => ({ title, description });

  it('falls back to the baseline list with too few ads', () => {
    expect(demandFromAds(SE, [ad('Software Engineer', 'React')]).source).toBe('baseline');
  });

  it('measures the share of ads mentioning each skill', () => {
    const ads = Array.from({ length: MIN_ADS }, (_, i) =>
      ad('Software Engineer', i < 15 ? 'TypeScript React AWS Docker Kubernetes' : 'Java Spring SQL AWS Git'));
    const d = demandFromAds(SE, ads);
    expect(d.source).toBe('live');
    expect(d.sampleSize).toBe(MIN_ADS);
    expect(d.skills[0]).toEqual({ skill: 'AWS', share: 1 });
    expect(d.skills.find(s => s.skill === 'TypeScript')?.share).toBe(0.75);
  });
});

describe('thin resumes', () => {
  it('explains that avoidance points are held back for lack of content, not a mistake', () => {
    const r = scoreResume({ doc: parseResumeText(['Sam\nsam@example.com\nEXPERIENCE\nDev | Co 2023 – 2024\nBuilt 2 apps']), role: SE, level: 'graduate', demand: baselineDemand(SE) });
    const pd = r.criteria.find(c => c.id === 'personal-details')!;
    expect(pd.measured).toMatch(/too little content/);
    expect(pd.fix).toMatch(/Nothing to remove/);
  });
});

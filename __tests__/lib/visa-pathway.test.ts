import { describe, it, expect } from 'vitest';
import {
  calculatePoints, analysePathways,
  australianExperiencePoints, overseasExperiencePoints,
  POINTS_MINIMUM, ICT_189_COMPETITIVE,
} from '@/lib/visa-pathway';
import type { PathwayInput } from '@/lib/visa-pathway';
import { CSIT, SSIT } from '@/lib/visa-rules';

// Typical 485 graduate: ICT Systems Analyst (MLTSSL, no occupation-specific
// round data), 3 yr skilled work all in Australia, single.
// Points: age 30 + English 10 + education 15 + AU employment 10 + single 10 = 75
const BASE: PathwayInput = {
  currentVisa:     'graduate',
  anzsco:          '261112',
  ageBracket:      '25-32',
  experienceYears: 3,
  australianExperienceYears: 3,
  englishLevel:    'proficient',
  educationLevel:  'bachelor-or-master',
  salary:          CSIT + 10_000,
  state:           'NSW',
  partner:         'single',
};

const pathway = (input: PathwayInput, visa: string) =>
  analysePathways(input).pathways.find(p => p.visa === visa)!;

// ── Points test ──────────────────────────────────────────────────────────────

describe('calculatePoints', () => {
  it('scores the baseline profile', () => {
    const pts = calculatePoints(BASE);
    expect(pts.base).toBe(75);
    expect(pts.withState).toBe(80);
    expect(pts.withRegional).toBe(90);
  });

  it('never awards points for salary (not a points-test category)', () => {
    const low  = calculatePoints({ ...BASE, salary: 50_000 }).base;
    const high = calculatePoints({ ...BASE, salary: SSIT + 50_000 }).base;
    expect(high).toBe(low);
    expect(calculatePoints(BASE).breakdown.some(b => /salary/i.test(b.category))).toBe(false);
  });

  it.each([
    ['u25', 70], ['25-32', 75], ['33-39', 70], ['40-44', 60], ['45+', 45],
  ] as const)('age %s → base %i', (ageBracket, expected) => {
    expect(calculatePoints({ ...BASE, ageBracket }).base).toBe(expected);
  });

  it.each([
    ['competent', 65], ['proficient', 75], ['superior', 85],
  ] as const)('English %s → base %i', (englishLevel, expected) => {
    expect(calculatePoints({ ...BASE, englishLevel }).base).toBe(expected);
  });

  it.each([
    ['doctorate', 80], ['bachelor-or-master', 75], ['diploma', 70], ['aqf-recognised', 70], ['other', 60],
  ] as const)('education %s → base %i', (educationLevel, expected) => {
    expect(calculatePoints({ ...BASE, educationLevel }).base).toBe(expected);
  });

  it.each([
    ['single', 75], ['partner-skilled', 75], ['partner-english', 70], ['partner-other', 65],
  ] as const)('partner %s → base %i', (partner, expected) => {
    expect(calculatePoints({ ...BASE, partner }).base).toBe(expected);
  });

  it('defaults to single (10 points) when partner is omitted', () => {
    const { partner: _omit, ...noPartner } = BASE;
    expect(calculatePoints(noPartner).base).toBe(75);
  });

  it('adds each bonus category', () => {
    const pts = calculatePoints({
      ...BASE,
      australianStudy: true, specialistEducation: true, professionalYear: true,
      communityLanguage: true, regionalStudy: true,
    });
    expect(pts.base).toBe(75 + 5 + 10 + 5 + 5 + 5);
  });

  describe('employment', () => {
    it('uses the Australian ladder (1/3/5/8 → 5/10/15/20)', () => {
      expect([0, 1, 3, 5, 8].map(australianExperiencePoints)).toEqual([0, 5, 10, 15, 20]);
    });

    it('uses the overseas ladder (3/5/8 → 5/10/15)', () => {
      expect([0, 2, 3, 5, 8].map(overseasExperiencePoints)).toEqual([0, 0, 5, 10, 15]);
    });

    it('treats experience as overseas when no Australian years are given', () => {
      // 3 yr overseas = 5 points (not 10 as it would be in Australia)
      expect(calculatePoints({ ...BASE, australianExperienceYears: 0 }).base).toBe(70);
    });

    it('caps combined employment points at 20', () => {
      // 8 AU (20) + 8 overseas (15) → capped at 20
      const pts = calculatePoints({ ...BASE, experienceYears: 16, australianExperienceYears: 8 });
      const emp = pts.breakdown.find(b => b.category.startsWith('Skilled employment'))!;
      expect(emp.points).toBe(20);
    });

    it('never counts more Australian years than total years', () => {
      const pts = calculatePoints({ ...BASE, experienceYears: 1, australianExperienceYears: 9 });
      const emp = pts.breakdown.find(b => b.category.startsWith('Skilled employment'))!;
      expect(emp.points).toBe(5);
    });
  });
});

// ── Pathways ─────────────────────────────────────────────────────────────────

describe('analysePathways', () => {
  it('returns all five subclasses with a points breakdown and rules date', () => {
    const r = analysePathways(BASE);
    expect(r.pathways.map(p => p.visa)).toEqual(['189', '190', '491', '482', '186']);
    expect(r.points.base).toBe(75);
    expect(r.rulesAsAt).toMatch(/2026/);
    expect(Date.parse(r.computedAt)).not.toBeNaN();
  });

  describe('189 — Skilled Independent', () => {
    it('uses 65 as the legal minimum', () => {
      expect(POINTS_MINIMUM).toBe(65);
      expect(pathway(BASE, '189').pointsRequired).toBe(65);
    });

    it('is a long shot when above 65 but below recent ICT invitation levels', () => {
      const p = pathway(BASE, '189');
      expect(p.verdict).toBe('long-shot');
      expect(p.missing.join(' ')).toContain(String(ICT_189_COMPETITIVE));
    });

    it('is eligible once the score reaches recent ICT invitation levels', () => {
      const strong = { ...BASE, englishLevel: 'superior' as const, professionalYear: true, communityLanguage: true };
      expect(calculatePoints(strong).base).toBeGreaterThanOrEqual(ICT_189_COMPETITIVE);
      expect(pathway(strong, '189').verdict).toBe('eligible');
    });

    it('is a long shot for Software Engineer even at 100+ points (no 2025–26 invitations)', () => {
      const p = pathway({
        ...BASE, anzsco: '261313', englishLevel: 'superior', educationLevel: 'doctorate',
        professionalYear: true, communityLanguage: true,
      }, '189');
      expect(p.pointsScore!).toBeGreaterThanOrEqual(100);
      expect(p.verdict).toBe('long-shot');
      expect(p.missing.join(' ')).toMatch(/No 189 invitations/);
    });

    it('uses the occupation-specific cut-off for ICT Security Specialist (100)', () => {
      const at95 = { ...BASE, anzsco: '262112', englishLevel: 'superior' as const, professionalYear: true, communityLanguage: true };
      expect(calculatePoints(at95).base).toBe(95);
      expect(pathway(at95, '189').verdict).toBe('long-shot');
      expect(pathway({ ...at95, australianStudy: true }, '189').verdict).toBe('eligible');
    });

    it('is close when 55–64 points', () => {
      const p = pathway({ ...BASE, englishLevel: 'competent', partner: 'partner-other' }, '189'); // 55
      expect(p.pointsScore).toBe(55);
      expect(p.verdict).toBe('close');
    });

    it('is blocked at 45+ regardless of points', () => {
      const p = pathway({ ...BASE, ageBracket: '45+', englishLevel: 'superior', professionalYear: true }, '189');
      expect(p.verdict).toBe('blocked');
      expect(p.missing.join(' ')).toMatch(/under 45/);
    });

    it('is blocked for STSOL occupations (e.g. Web Developer)', () => {
      const p = pathway({ ...BASE, anzsco: '261212' }, '189');
      expect(p.verdict).toBe('blocked');
      expect(p.missing.join(' ')).toMatch(/STSOL/);
    });

    it('is blocked for occupations not on any list', () => {
      expect(pathway({ ...BASE, anzsco: '999999' }, '189').verdict).toBe('blocked');
    });

    it('never claims eligibility for occupations with unverified list status', () => {
      const strong = { ...BASE, anzsco: '262111', englishLevel: 'superior' as const, educationLevel: 'doctorate' as const, professionalYear: true, communityLanguage: true };
      const p = pathway(strong, '189');
      expect(p.verdict).toBe('long-shot');
      expect(p.missing.join(' ')).toMatch(/confirm/);
    });
  });

  describe('190 — State Nominated', () => {
    it('is eligible with nomination when nominated score ≥ 65 and the state lists the occupation', () => {
      expect(pathway(BASE, '190').verdict).toBe('eligible-with-nomination');
    });

    it('accepts STSOL occupations', () => {
      expect(pathway({ ...BASE, anzsco: '261212' }, '190').verdict).toBe('eligible-with-nomination');
    });

    it('is blocked when the chosen state does not nominate the occupation family', () => {
      const p = pathway({ ...BASE, anzsco: '263213', state: 'WA' }, '190');
      expect(p.verdict).toBe('blocked');
      expect(p.missing.some(m => m.includes('WA'))).toBe(true);
    });

    it('is blocked at 45+', () => {
      expect(pathway({ ...BASE, ageBracket: '45+' }, '190').verdict).toBe('blocked');
    });
  });

  describe('491 — Skilled Work Regional', () => {
    it('is eligible with nomination and mentions the 191 PR step', () => {
      const p = pathway(BASE, '491');
      expect(p.verdict).toBe('eligible-with-nomination');
      expect(p.timeToEligibility).toContain('191');
    });

    it('is blocked at 45+', () => {
      expect(pathway({ ...BASE, ageBracket: '45+' }, '491').verdict).toBe('blocked');
    });
  });

  describe('482 — Skills in Demand', () => {
    it('is eligible with CSOL occupation, salary ≥ CSIT and 1+ yr experience', () => {
      expect(pathway(BASE, '482').verdict).toBe('eligible');
    });

    it('is blocked below CSIT and quotes the current threshold', () => {
      const p = pathway({ ...BASE, salary: CSIT - 1 }, '482');
      expect(p.verdict).toBe('blocked');
      expect(p.missing.join(' ')).toContain(CSIT.toLocaleString());
    });

    it('treats the 2025–26 threshold (A$76,515) as below CSIT now', () => {
      expect(pathway({ ...BASE, salary: 76_515 }, '482').verdict).toBe('blocked');
    });

    it('is close when salary is within 5% above CSIT', () => {
      expect(pathway({ ...BASE, salary: CSIT + 1_000 }, '482').verdict).toBe('close');
    });

    it('labels the Specialist Skills stream at SSIT', () => {
      expect(pathway({ ...BASE, salary: SSIT }, '482').visaName).toContain('Specialist Skills');
      expect(pathway(BASE, '482').visaName).toContain('Core Skills');
    });

    it('is blocked with no experience', () => {
      expect(pathway({ ...BASE, experienceYears: 0, australianExperienceYears: 0 }, '482').verdict).toBe('blocked');
    });
  });

  describe('186 — Employer Nomination Scheme', () => {
    it('is eligible via TRT for a 482 holder with 2+ years', () => {
      const p = pathway({ ...BASE, currentVisa: 'working', experienceYears: 2, australianExperienceYears: 2 }, '186');
      expect(p.verdict).toBe('eligible');
      expect(p.next).toContain('TRT');
    });

    it('is eligible via Direct Entry with 3+ yr, CSOL and salary ≥ CSIT', () => {
      expect(pathway(BASE, '186').verdict).toBe('eligible');
    });

    it('is not plainly eligible at 45+ (needs an exemption)', () => {
      const p = pathway({ ...BASE, ageBracket: '45+' }, '186');
      expect(p.verdict).toBe('close');
      expect(p.missing.join(' ')).toMatch(/exemption/);
    });

    it('is blocked with no experience and salary well below CSIT', () => {
      expect(pathway({ ...BASE, experienceYears: 0, australianExperienceYears: 0, salary: CSIT - 10_000 }, '186').verdict).toBe('blocked');
    });
  });

  describe('topPick and summary', () => {
    it('prefers an eligible pathway over a long-shot 189', () => {
      const r = analysePathways(BASE);
      expect(r.topPick.verdict).toBe('eligible');
      expect(r.topPick.visa).not.toBe('189');
    });

    it('says so when every pathway is blocked', () => {
      const r = analysePathways({
        currentVisa: 'student', anzsco: '999999', ageBracket: '45+',
        experienceYears: 0, englishLevel: 'competent', educationLevel: 'other',
        salary: 50_000, state: 'WA',
      });
      expect(r.summary).toContain('No subclass is open');
    });
  });
});

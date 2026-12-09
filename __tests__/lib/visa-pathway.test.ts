import { describe, it, expect } from 'vitest';
import { calculatePoints, analysePathways } from '@/lib/visa-pathway';
import type { PathwayInput } from '@/lib/visa-pathway';
import { CSIT_AMOUNT, SSIT_AMOUNT } from '@/lib/visa-rules';

// Points come from the Home Affairs points table (subclass 189/190/491).
// Typical 485 graduate: Software Engineer, 3 yr experience all in Australia,
// single, bachelor, Proficient English.
// age 25-32 (30) + Proficient (10) + bachelor (15) + 3 yr AU work (10)
// + single (10) = 75
const BASE: PathwayInput = {
  currentVisa:       'graduate',
  anzsco:            '261313', // Software Engineer: MLTSSL + CSOL
  ageBracket:        '25-32',
  experienceYears:   3,
  auExperienceYears: 3,
  englishLevel:      'proficient',
  educationLevel:    'bachelor-or-master',
  salary:            CSIT_AMOUNT + 5_000,
  state:             'NSW',
  partner:           'single-or-au-partner',
};

const find = (input: PathwayInput, visa: string) =>
  analysePathways(input).pathways.find(p => p.visa === visa)!;

// ── calculatePoints ──────────────────────────────────────────────────────────

describe('calculatePoints', () => {
  it('scores the baseline graduate at 75, plus 5 for 190 and 15 for 491', () => {
    const pts = calculatePoints(BASE);
    expect(pts.base).toBe(75);
    expect(pts.withState).toBe(80);
    expect(pts.withRegional).toBe(90);
  });

  it('salary is not a points-test category', () => {
    expect(calculatePoints({ ...BASE, salary: SSIT_AMOUNT }).base).toBe(75);
    expect(calculatePoints({ ...BASE, salary: 40_000 }).base).toBe(75);
    expect(calculatePoints({ ...BASE, salary: SSIT_AMOUNT }).breakdown.some(b => /salary/i.test(b.category))).toBe(false);
  });

  it('breakdown uses plain-English labels, not internal codes', () => {
    const cats = calculatePoints(BASE).breakdown.map(b => b.category).join(' | ');
    expect(cats).toContain('Education (Bachelor or Masters degree)');
    expect(cats).toContain('English (Proficient)');
    expect(cats).not.toMatch(/bachelor-or-master|proficient\)/);
  });

  it('breakdown lists only categories that score, and sums to base', () => {
    const { base, breakdown } = calculatePoints(BASE);
    expect(breakdown.reduce((s, b) => s + b.points, 0)).toBe(base);
    const cats = breakdown.map(b => b.category).join(' | ');
    expect(cats).toMatch(/Age/);
    expect(cats).toMatch(/English/);
    expect(cats).toMatch(/Education/);
    expect(cats).toMatch(/Australian employment/);
    expect(cats).toMatch(/Partner/);
  });

  describe('age', () => {
    it.each([
      ['u25',   70],
      ['33-39', 70],
      ['40-44', 60],
    ] as const)('%s scores %i', (ageBracket, total) => {
      expect(calculatePoints({ ...BASE, ageBracket }).base).toBe(total);
    });

    it('45 or older is not eligible for the points test at all', () => {
      const pts = calculatePoints({ ...BASE, ageBracket: '45+' });
      expect(pts.ageEligible).toBe(false);
    });
  });

  describe('English', () => {
    it('Competent scores 0 and Superior scores 20', () => {
      expect(calculatePoints({ ...BASE, englishLevel: 'competent' }).base).toBe(65);
      expect(calculatePoints({ ...BASE, englishLevel: 'superior' }).base).toBe(85);
    });

    it('below Competent scores 0', () => {
      expect(calculatePoints({ ...BASE, englishLevel: 'below-competent' }).base).toBe(65);
    });
  });

  describe('education', () => {
    it.each([
      ['doctorate',      80],
      ['diploma',        70],
      ['aqf-recognised', 70],
      ['other',          60],
    ] as const)('%s gives total %i', (educationLevel, total) => {
      expect(calculatePoints({ ...BASE, educationLevel }).base).toBe(total);
    });
  });

  describe('employment: Australian and overseas ladders are different', () => {
    const noWork = { ...BASE, experienceYears: 0, auExperienceYears: 0 };
    it.each([
      // [total, in AU, employment points]
      [1, 1, 5],
      [3, 3, 10],
      [5, 5, 15],
      [8, 8, 20],
      [2, 0, 0],   // 2 yr overseas scores nothing
      [3, 0, 5],
      [5, 0, 10],
      [8, 0, 15],
    ])('%i yr total with %i in Australia scores %i', (experienceYears, auExperienceYears, pts) => {
      const base = calculatePoints(noWork).base;
      expect(calculatePoints({ ...BASE, experienceYears, auExperienceYears }).base - base).toBe(pts);
    });

    it('combined employment points are capped at 20', () => {
      // 5 yr AU (15) + 8 yr overseas (15) would be 30 → capped at 20
      const base = calculatePoints(noWork).base;
      expect(calculatePoints({ ...BASE, experienceYears: 13, auExperienceYears: 5 }).base - base).toBe(20);
    });

    it('treats missing auExperienceYears as all overseas', () => {
      const pts = calculatePoints({ ...BASE, auExperienceYears: undefined });
      // 3 yr overseas = 5 instead of 3 yr AU = 10
      expect(pts.base).toBe(70);
    });
  });

  describe('partner', () => {
    it.each([
      ['single-or-au-partner',     75],
      ['partner-skilled',          75],
      ['partner-competent-english', 70],
      ['partner-no-points',        65],
    ] as const)('%s gives total %i', (partner, total) => {
      expect(calculatePoints({ ...BASE, partner }).base).toBe(total);
    });

    it('claims no partner points when partner is not given', () => {
      expect(calculatePoints({ ...BASE, partner: undefined }).base).toBe(65);
    });
  });

  describe('other categories', () => {
    it.each([
      ['australianStudy',     5],
      ['professionalYear',    5],
      ['communityLanguage',   5],
      ['regionalStudy',       5],
      ['specialistEducation', 10],
    ] as const)('%s adds %i', (flag, extra) => {
      expect(calculatePoints({ ...BASE, [flag]: true }).base).toBe(75 + extra);
    });
  });
});

// ── analysePathways ──────────────────────────────────────────────────────────

describe('analysePathways', () => {
  it('returns all five visa subclasses and the points breakdown', () => {
    const result = analysePathways(BASE);
    expect(result.pathways.map(p => p.visa)).toEqual(['189', '190', '491', '482', '186']);
    expect(result.points.base).toBe(75);
  });

  it('includes a computedAt ISO timestamp', () => {
    expect(Date.parse(analysePathways(BASE).computedAt)).not.toBeNaN();
  });

  it('names the dated sources the analysis relies on', () => {
    const notes = analysePathways(BASE).dataNotes.join(' ');
    expect(notes).toMatch(/15 October 2026/);
    expect(notes).toMatch(/30 September 2026/);
  });

  describe('subclass 189 — Skilled Independent', () => {
    it('Software Engineer above 65 can lodge an EOI but was not invited in the latest round', () => {
      const visa = find(BASE, '189');
      expect(visa.verdict).toBe('eoi-only');
      expect(visa.missing.join(' ')).toMatch(/no 189 invitations/i);
      expect(visa.missing.join(' ')).toMatch(/15 October 2026/);
    });

    it('eligible when the score meets the latest cutoff for an invited occupation', () => {
      // Telecommunications Network Engineer was invited from 85 points
      const visa = find({ ...BASE, anzsco: '263312', englishLevel: 'superior' }, '189');
      expect(visa.verdict).toBe('eligible');
      expect(visa.pointsRequired).toBe(85);
    });

    it('close when within 10 points of the latest cutoff', () => {
      // ICT Security Specialist cutoff 100; 75 + 10 (superior over proficient)
      // + 5 (Professional Year) + 5 (Australian study) = 95
      const visa = find({ ...BASE, anzsco: '262112', englishLevel: 'superior', professionalYear: true, australianStudy: true }, '189');
      expect(visa.verdict).toBe('close');
      expect(visa.missing.join(' ')).toMatch(/5 more points/);
    });

    it('below the 65-point pass mark cannot lodge an EOI', () => {
      const visa = find({ ...BASE, partner: 'partner-no-points', englishLevel: 'competent' }, '189');
      // 30 + 0 + 15 + 10 = 55
      expect(visa.verdict).toBe('close');
      expect(visa.missing.join(' ')).toMatch(/10 more points to reach the 65-point pass mark/);
    });

    it('blocked for an STSOL occupation such as Web Developer', () => {
      const visa = find({ ...BASE, anzsco: '261212' }, '189');
      expect(visa.verdict).toBe('blocked');
      expect(visa.missing.join(' ')).toMatch(/MLTSSL/);
    });

    it('blocked at 45 or older', () => {
      const visa = find({ ...BASE, ageBracket: '45+' }, '189');
      expect(visa.verdict).toBe('blocked');
      expect(visa.missing.join(' ')).toMatch(/under 45/);
    });

    it('blocked below Competent English', () => {
      const visa = find({ ...BASE, englishLevel: 'below-competent' }, '189');
      expect(visa.verdict).toBe('blocked');
      expect(visa.missing.join(' ')).toMatch(/Competent English/);
    });
  });

  describe('subclass 190 — Skilled Nominated', () => {
    it('eligible-with-nomination for a listed occupation in a state that is nominating', () => {
      const visa = find(BASE, '190');
      expect(visa.verdict).toBe('eligible-with-nomination');
      expect(visa.pointsScore).toBe(80);
      // honest about the competition, without inventing a state occupation list
      expect(visa.next).toMatch(/NSW/);
      expect(visa.next).toMatch(/11/);
    });

    it('allows STSOL occupations such as Web Developer', () => {
      expect(find({ ...BASE, anzsco: '261212' }, '190').verdict).toBe('eligible-with-nomination');
    });

    it('flags a state that issued no 190 nominations this program year', () => {
      const visa = find({ ...BASE, state: 'VIC' }, '190');
      expect(visa.verdict).toBe('eoi-only');
      expect(visa.missing.join(' ')).toMatch(/VIC issued no subclass 190 nominations/);
    });

    it('treats fewer than 5 nominations in a state as effectively closed', () => {
      // QLD nominated "<5" 491 EOIs, 1 July – 30 September 2026
      const visa = find({ ...BASE, state: 'QLD' }, '491');
      expect(visa.verdict).toBe('eoi-only');
      expect(visa.missing.join(' ')).toMatch(/QLD nominated fewer than 5 subclass 491/);
    });

    it('blocked for a CSOL-only occupation', () => {
      // 261315 Cyber Security Engineer is on CSOL only (482/186)
      expect(find({ ...BASE, anzsco: '261315' }, '190').verdict).toBe('blocked');
    });

    it('blocked at 45 or older', () => {
      expect(find({ ...BASE, ageBracket: '45+' }, '190').verdict).toBe('blocked');
    });
  });

  describe('subclass 491 — Skilled Work Regional', () => {
    it('eligible-with-nomination with the 15-point nomination bonus', () => {
      const visa = find({ ...BASE, state: 'WA' }, '491');
      expect(visa.verdict).toBe('eligible-with-nomination');
      expect(visa.pointsScore).toBe(90);
    });

    it('flags a state that issued no 491 nominations this program year', () => {
      expect(find(BASE, '491').verdict).toBe('eoi-only'); // NSW: 0
    });

    it('timeline mentions 191 PR', () => {
      expect(find(BASE, '491').timeToEligibility).toMatch(/191/);
    });
  });

  describe('subclass 482 — Skills in Demand', () => {
    it('Core Skills eligible when on CSOL, salary >= CSIT and 1+ yr experience', () => {
      const visa = find(BASE, '482');
      expect(visa.verdict).toBe('eligible');
      expect(visa.visaName).toContain('Core Skills');
    });

    it('blocked when salary < CSIT', () => {
      const visa = find({ ...BASE, salary: CSIT_AMOUNT - 1 }, '482');
      expect(visa.verdict).toBe('blocked');
      expect(visa.missing.some(m => m.includes('CSIT'))).toBe(true);
    });

    it('blocked for an MLTSSL-only occupation below SSIT (262112 is not on CSOL)', () => {
      const visa = find({ ...BASE, anzsco: '262112' }, '482');
      expect(visa.verdict).toBe('blocked');
      expect(visa.missing.join(' ')).toMatch(/CSOL/);
    });

    it('Specialist Skills does not need CSOL when salary >= SSIT', () => {
      const visa = find({ ...BASE, anzsco: '262112', salary: SSIT_AMOUNT }, '482');
      expect(visa.verdict).toBe('eligible');
      expect(visa.visaName).toContain('Specialist Skills');
    });

    it('blocked for an unknown occupation code', () => {
      expect(find({ ...BASE, anzsco: '999999' }, '482').verdict).toBe('blocked');
    });

    it('does not promise a 1-year path to 186', () => {
      const visa = find({ ...BASE, salary: SSIT_AMOUNT }, '482');
      expect(visa.timeToEligibility).not.toMatch(/1 yr/);
      expect(visa.timeToEligibility).toMatch(/2 years/);
    });
  });

  describe('subclass 186 — Employer Nomination Scheme', () => {
    it('eligible via TRT after 2 yr on a 482 with an approved sponsor', () => {
      const visa = find({ ...BASE, currentVisa: 'working', sponsoredYears: 2 }, '186');
      expect(visa.verdict).toBe('eligible');
      expect(visa.next).toContain('TRT');
    });

    it('TRT does not count general experience as time on a 482', () => {
      const visa = find({ ...BASE, currentVisa: 'working', experienceYears: 5, auExperienceYears: 5, sponsoredYears: 1, anzsco: '262112' }, '186');
      expect(visa.verdict).not.toBe('eligible');
    });

    it('eligible via Direct Entry with 3 yr experience, CSOL occupation and salary >= CSIT', () => {
      expect(find(BASE, '186').verdict).toBe('eligible');
    });

    it('blocked at 45 or older', () => {
      const visa = find({ ...BASE, ageBracket: '45+' }, '186');
      expect(visa.verdict).toBe('blocked');
      expect(visa.missing.join(' ')).toMatch(/under 45/);
    });

    it('blocked below Competent English', () => {
      expect(find({ ...BASE, englishLevel: 'below-competent' }, '186').verdict).toBe('blocked');
    });

    it('blocked when experience < 1yr and salary < CSIT', () => {
      expect(find({ ...BASE, experienceYears: 0, auExperienceYears: 0, salary: CSIT_AMOUNT - 10_000 }, '186').verdict).toBe('blocked');
    });
  });

  describe('topPick and summary', () => {
    it('prefers 186 (permanent) over 482 when both are eligible', () => {
      const result = analysePathways({ ...BASE, currentVisa: 'working', sponsoredYears: 2 });
      expect(result.topPick.visa).toBe('186');
    });

    it('keeps state codes upper-case in the summary', () => {
      const summary = analysePathways({ ...BASE, anzsco: '261212', state: 'VIC', salary: 70_000 }).summary;
      expect(summary).toContain('VIC issued no subclass 190 nominations');
    });

    it('prefers an eligible pathway over an EOI that is unlikely to be invited', () => {
      const result = analysePathways(BASE);
      expect(result.topPick.verdict).toBe('eligible');
      expect(result.topPick.visa).not.toBe('189');
    });

    it('summary contains "No subclass open" when every pathway is blocked', () => {
      const allBlocked: PathwayInput = {
        currentVisa:     'student',
        anzsco:          '999999',
        ageBracket:      '45+',
        experienceYears: 0,
        englishLevel:    'competent',
        educationLevel:  'other',
        salary:          50_000,
        state:           'WA',
      };
      expect(analysePathways(allBlocked).summary).toContain('No subclass open');
    });
  });
});

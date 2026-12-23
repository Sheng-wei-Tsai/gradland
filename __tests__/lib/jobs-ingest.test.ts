import { describe, it, expect } from 'vitest';
import { normaliseJob, mergeDuplicates, markKnownSponsor, jobId, type RawJob } from '@/lib/jobs/ingest';

const NOW = new Date('2026-12-08T00:00:00Z');

const RAW: RawJob = {
  source:      'greenhouse',
  externalId:  'canva:1',
  title:       'Graduate Software Engineer',
  company:     'Canva',
  location:    'Sydney, NSW',
  url:         'https://boards.greenhouse.io/canva/jobs/1',
  description: '<p>Join us. You must have full working rights in Australia.</p>',
  created:     '2026-12-05T00:00:00Z',
};

describe('normaliseJob', () => {
  it('normalises an Australian IT role', () => {
    const row = normaliseJob(RAW, NOW)!;
    expect(row).toMatchObject({
      title: 'Graduate Software Engineer', company: 'Canva', state: 'NSW', is_remote: false,
      seniority: 'graduate', work_rights: 'work_rights', sponsor_signal: false,
      created: '2026-12-05T00:00:00.000Z', primary_source: 'greenhouse',
    });
    expect(row.description).toBe('Join us. You must have full working rights in Australia.');
    expect(row.id).toBe(jobId(row.cluster_key));
    expect(row.expires_at > row.last_seen_at).toBe(true);
  });

  it('drops non-IT titles, non-AU locations and missing URLs', () => {
    expect(normaliseJob({ ...RAW, title: 'Civil Engineer' }, NOW)).toBeNull();
    expect(normaliseJob({ ...RAW, location: 'London, UK' }, NOW)).toBeNull();
    expect(normaliseJob({ ...RAW, location: 'Seattle, WA' }, NOW)).toBeNull();
    expect(normaliseJob({ ...RAW, url: '' }, NOW)).toBeNull();
    expect(normaliseJob({ ...RAW, url: 'javascript:alert(1)' }, NOW)).toBeNull();
  });

  it('keeps remote roles open to Australia and drops country-locked ones', () => {
    expect(normaliseJob({ ...RAW, location: 'Remote (APAC)', remote: true }, NOW)?.is_remote).toBe(true);
    expect(normaliseJob({ ...RAW, location: 'Remote (USA only)', remote: true }, NOW)).toBeNull();
  });

  it('drops postings older than 60 days but keeps undated ones with created = null', () => {
    expect(normaliseJob({ ...RAW, created: '2026-09-01T00:00:00Z' }, NOW)).toBeNull();
    expect(normaliseJob({ ...RAW, created: undefined }, NOW)?.created).toBeNull();
    expect(normaliseJob({ ...RAW, created: 'garbage' }, NOW)?.created).toBeNull();
  });

  it('drops postings over a year old instead of treating them as undated', () => {
    for (const created of ['2024-03-09T20:44:49.775Z', Date.parse('2024-03-09'), '2025-07-30']) {
      expect(normaliseJob({ ...RAW, created }, NOW)).toBeNull();
    }
    expect(normaliseJob({ ...RAW, created: 0 }, NOW)?.created).toBeNull();
  });

  it("drops an employer's own test ads", () => {
    expect(normaliseJob({ ...RAW, title: '[Testing Only - DO NOT APPLY] Software Engineer' }, NOW)).toBeNull();
    expect(normaliseJob({ ...RAW, title: 'Test Automation Engineer' }, NOW)).not.toBeNull();
  });

  it('parses salary text and prefers explicit numbers', () => {
    expect(normaliseJob({ ...RAW, salary: '$90,000 - $110,000' }, NOW)).toMatchObject({ salary_min: 90_000, salary_max: 110_000, salary: '$90k – $110k' });
    expect(normaliseJob({ ...RAW, salary_min: 100_000, salary_max: null }, NOW)?.salary).toBe('From $100k');
    expect(normaliseJob({ ...RAW, salary: 'Competitive' }, NOW)?.salary).toBeNull();
  });

  it('flags sponsorship and labels aggregator publishers', () => {
    const row = normaliseJob({ ...RAW, source: 'jsearch', publisher: 'LinkedIn', description: 'Visa sponsorship is available.' }, NOW)!;
    expect(row.work_rights).toBe('sponsorship');
    expect(row.sponsor_signal).toBe(true);
    expect(row.sources[0].label).toBe('LinkedIn');
  });

  it('strips HTML from titles (Adzuna highlights search terms)', () => {
    expect(normaliseJob({ ...RAW, title: '<strong>Software</strong> Engineer' }, NOW)?.title).toBe('Software Engineer');
  });
});

describe('mergeDuplicates', () => {
  const gh = normaliseJob(RAW, NOW)!;
  const az = normaliseJob({
    ...RAW, source: 'adzuna', externalId: '99', url: 'https://www.adzuna.com.au/land/ad/99',
    company: 'Canva Pty Ltd', created: '2026-12-04T00:00:00Z', salary: '$95,000 - $105,000',
    description: 'Short',
  }, NOW)!;

  it('merges the same job from two sources into one row', () => {
    const merged = mergeDuplicates([az, gh]);
    expect(merged).toHaveLength(1);
    const [row] = merged;
    expect(row.primary_source).toBe('greenhouse');                 // employer ATS wins
    expect(row.sources.map(s => s.name)).toEqual(['greenhouse', 'adzuna']);
    expect(row.created).toBe('2026-12-04T00:00:00.000Z');          // earliest date
    expect(row.salary_min).toBe(95_000);                           // gap filled from Adzuna
    expect(row.url).toBe(RAW.url);                                 // apply link from the employer
  });

  it('replaces an aggregator snippet with the full ad and trusts its work-rights line', () => {
    const snippet = normaliseJob({ ...RAW, source: 'adzuna', description: `Visa sponsorship available. ${'x'.repeat(470)}` }, NOW)!;
    const full = normaliseJob({ ...RAW, source: 'jsearch', description: `${'x '.repeat(500)}\nMust be an Australian citizen.` }, NOW)!;
    const [row] = mergeDuplicates([snippet, full]);
    expect(row.primary_source).toBe('adzuna');
    expect(row.description).toBe(full.description);
    expect(row).toMatchObject({ work_rights: 'citizen_pr', sponsor_signal: false });
  });

  it('keeps the same title in different states as separate jobs', () => {
    const vic = normaliseJob({ ...RAW, location: 'Melbourne VIC' }, NOW)!;
    expect(mergeDuplicates([gh, vic])).toHaveLength(2);
  });
});

describe('markKnownSponsor', () => {
  const base = (description: string) => normaliseJob({ ...RAW, description }, NOW)!;

  it('flags a known sponsor whose ad is silent about visas', () => {
    const row = markKnownSponsor(base('Build payments infrastructure with our platform team.'));
    expect(row).toMatchObject({ work_rights: 'unspecified', sponsor_signal: true, sponsor_confirmed: true });
  });

  it('does not flag a known sponsor whose ad rules sponsorship out', () => {
    for (const d of [
      'Visa sponsorship is not available for this role.',
      'You must have full working rights in Australia.',
      'Australian citizens only. Baseline clearance required.',
    ]) {
      const row = markKnownSponsor(base(d));
      expect(row.sponsor_signal, d).toBe(false);
      expect(row.sponsor_confirmed, d).toBe(false);
    }
  });
});

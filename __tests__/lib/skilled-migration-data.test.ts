import { describe, it, expect } from 'vitest';
import {
  MIGRATION_SOURCES, OCCUPATIONS, LATEST_189_ROUND, STATE_NOMINATIONS, listedFor,
} from '@/lib/skilled-migration-data';
import { expiredSources } from '@/lib/au-facts';

// Home Affairs skilled occupation list, checked 9 December 2026.
describe('occupation lists', () => {
  it('MLTSSL + CSOL codes are open to every subclass', () => {
    for (const code of ['261111', '261112', '261311', '261312', '261313', '263111']) {
      expect(listedFor(code, '189'), code).toBe(true);
      expect(listedFor(code, '482'), code).toBe(true);
    }
  });

  it('STSOL codes are closed to 189 but open to 190, 491, 482 and 186', () => {
    for (const code of ['261212', '261314', '262111', '263211', '135112']) {
      expect(listedFor(code, '189'), code).toBe(false);
      expect(listedFor(code, '190'), code).toBe(true);
      expect(listedFor(code, '491'), code).toBe(true);
      expect(listedFor(code, '482'), code).toBe(true);
      expect(listedFor(code, '186'), code).toBe(true);
    }
  });

  it('262112 ICT Security Specialist is MLTSSL only (no 482 / 186)', () => {
    expect(listedFor('262112', '189')).toBe(true);
    expect(listedFor('262112', '482')).toBe(false);
  });

  it('unknown codes are listed for nothing', () => {
    expect(listedFor('999999', '190')).toBe(false);
  });

  it('every occupation has a title', () => {
    for (const [code, occ] of Object.entries(OCCUPATIONS)) {
      expect(code).toMatch(/^\d{6}$/);
      expect(occ.title.length).toBeGreaterThan(3);
    }
  });
});

describe('SkillSelect data', () => {
  it('records the 15 October 2026 round cutoffs for invited ICT codes', () => {
    expect(LATEST_189_ROUND.date).toBe('2026-10-15');
    expect(LATEST_189_ROUND.minPointsByCode['262112']).toBe(100);
    expect(LATEST_189_ROUND.minPointsByCode['261313']).toBeUndefined();
  });

  it('records state nominations for 1 July – 30 September 2026', () => {
    expect(STATE_NOMINATIONS.periodEnd).toBe('2026-09-30');
    expect(STATE_NOMINATIONS.counts['190'].TAS).toBe(271);
    expect(STATE_NOMINATIONS.counts['491'].NSW).toBe(0);
    expect(STATE_NOMINATIONS.counts['190'].ACT).toBe('<5');
  });
});

// Freshness gate: fails `npm test` once any migration data source is past its
// re-check date. Look the data up again at its source before moving a date.
describe('freshness gate', () => {
  it('every source names an official URL and the day it was checked', () => {
    for (const s of MIGRATION_SOURCES) {
      expect(s.source).toMatch(/^https:\/\/immi\.homeaffairs\.gov\.au\//);
      expect(s.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('no migration data source is past its validUntil date', () => {
    const stale = expiredSources(MIGRATION_SOURCES, new Date())
      .map(s => `${s.name} (re-check by ${s.validUntil}, source ${s.source})`);
    expect(stale, `Stale data in lib/skilled-migration-data.ts: ${stale.join('; ')}`).toEqual([]);
  });
});

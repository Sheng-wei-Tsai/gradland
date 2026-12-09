import { describe, it, expect } from 'vitest';
import {
  OSL_2026_META, OSL_2026_ICT, OSL_2026_ICT_UNIT_GROUPS, OSL_SHARE_IN_SHORTAGE,
  OSL_2025_TO_2026_CHANGES, getOsl2026, isInShortage,
} from '@/lib/osl-2026';
import { ROLE_REQUIREMENTS, shortageOccupations } from '@/app/au-insights/data/skill-requirements';

describe('2026 OSL ICT data (generated from the JSA workbooks)', () => {
  it('uses unique 6-digit ANZSCO codes from the ICT groups only', () => {
    const codes = OSL_2026_ICT.map(o => o.anzsco);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of codes) {
      expect(c).toMatch(/^\d{6}$/);
      expect(c.startsWith('1351') || c.startsWith('26') || c.startsWith('3131') || c === '224114' || c === '224115').toBe(true);
    }
    expect(codes.length).toBe(38);
  });

  it('pins the exact set of ICT occupations rated Shortage (any change means the source was re-extracted)', () => {
    const shortage = OSL_2026_ICT.filter(isInShortage).map(o => o.anzsco).sort();
    expect(shortage).toEqual(['261312', '261316', '261317', '262114', '262115', '262117']);
    for (const o of OSL_2026_ICT.filter(isInShortage)) expect(o.confidence).toBe('On-balance');
  });

  it('rates Software Engineer 261313 as No shortage — the old site data claimed it was in shortage', () => {
    expect(getOsl2026('261313')).toMatchObject({ title: 'Software Engineer', rating: 'NS' });
  });

  it('rates every ICT unit group No shortage at the 4-digit level', () => {
    expect(OSL_2026_ICT_UNIT_GROUPS.length).toBeGreaterThanOrEqual(10);
    expect(OSL_2026_ICT_UNIT_GROUPS.every(u => u.rating === 'NS')).toBe(true);
  });

  it('has internally consistent totals', () => {
    const t = OSL_2026_META.sixDigitTotals;
    expect(t.S + t.R + t.M + t.NS).toBe(t.occupations);
    const c = OSL_2025_TO_2026_CHANGES;
    expect(c.stillInShortage + c.movedIntoShortage + c.movedOutOfShortage + c.stillNoShortage).toBe(c.total);
    // Key Findings Figure 1: 2026 share = (still + moved into) / total
    const share2026 = OSL_SHARE_IN_SHORTAGE.find(r => r.year === 2026)!.all;
    expect(share2026).toBeCloseTo(((c.stillInShortage + c.movedIntoShortage) / c.total) * 100, 1);
  });

  it('is not stale: data must be re-extracted when JSA publishes the next OSL', () => {
    const ageDays = (Date.now() - Date.parse(OSL_2026_META.dataExtracted)) / 86_400_000;
    // The OSL is published annually (around Oct–Nov). Allow 15 months before forcing a refresh.
    expect(ageDays, 'OSL data is over 15 months old — download the new JSA OSL workbooks and regenerate lib/osl-2026.ts').toBeLessThan(456);
  });
});

describe('skill map shortage badges are derived from the OSL, not hand-set', () => {
  it('every mapped ANZSCO code exists in the 2026 OSL ICT set', () => {
    for (const r of ROLE_REQUIREMENTS) {
      expect(r.anzsco.length).toBeGreaterThan(0);
      for (const code of r.anzsco) expect(getOsl2026(code), `${r.role} → ${code}`).toBeDefined();
    }
  });

  it('flags only roles whose mapped codes are rated Shortage', () => {
    const byRole = Object.fromEntries(ROLE_REQUIREMENTS.map(r => [r.role, shortageOccupations(r).map(o => o.anzsco)]));
    expect(byRole['Software Engineer']).toEqual([]);
    expect(byRole['DevOps / Cloud']).toEqual(['261316']);
    expect(byRole['Data / AI Engineer']).toEqual([]);
    expect(byRole['Cyber Security']).toEqual(['261317', '262114']);
  });
});

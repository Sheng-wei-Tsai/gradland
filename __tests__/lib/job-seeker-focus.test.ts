import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sitemap from '@/app/sitemap';
import { assessOffer } from '@/app/au-insights/salary-checker/assess';

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');

function sourceFiles(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap(name => {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) return sourceFiles(rel);
    return /\.tsx?$/.test(name) ? [rel] : [];
  });
}

/** Files that failed the December 2026 audit. Kept for the founder's decision, but nothing may show them. */
const RETIRED = [
  'app/au-insights/CompanyTiers.tsx',
  'app/au-insights/ITEcosystem.tsx',
  'app/au-insights/Sponsorship.tsx',
  'app/au-insights/SponsorshipCharts.tsx',
  'app/au-insights/CareerGuide.tsx',
  'app/au-insights/SkillMap.tsx',
  'app/au-insights/VisaGuide.tsx',
  'app/au-insights/CompanyCompare.tsx',
  'app/au-insights/VisaNews.tsx',
  'app/au-insights/DigitalPulseCard.tsx',
];

function importsOf(rel: string): string[] {
  const specs = [...read(rel).matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
  return specs.flatMap(spec => {
    if (!spec.startsWith('.') && !spec.startsWith('@/')) return [];
    const base = spec.startsWith('@/') ? join(ROOT, spec.slice(2)) : resolve(ROOT, dirname(rel), spec);
    return [`${base}.tsx`, `${base}.ts`].filter(existsSync).map(p => p.slice(ROOT.length + 1));
  });
}

const files = ['app', 'components', 'lib'].flatMap(sourceFiles);
const live = files.filter(f => !RETIRED.includes(f));

describe('retired market tabs', () => {
  it('are not imported by any live file', () => {
    const importers = live.filter(f => importsOf(f).some(dep => RETIRED.includes(dep)));
    expect(importers).toEqual([]);
  });
});

describe('claims the audit could not support', () => {
  it.each([
    ['the pre-July-2026 482 charge', /3,115/],
    ['the wrong salary guide credit', /Think (?:&|&amp;|and) Grow/],
    ['11% super', /\b11% (?:employer|\(2024\))|superannuation \(11%\)/i],
    ['a sponsor volume ranking', /482 (?:visa )?sponsorship volume|by 482 volume/i],
  ])('no live file repeats %s', (_what, re) => {
    expect(live.filter(f => re.test(read(f)))).toEqual([]);
  });

  it('no nav label promises rankings, live status or matching to live ads', () => {
    for (const locale of ['en', 'zh-TW']) {
      const nav = JSON.parse(read(`messages/${locale}.json`)).nav as Record<string, string>;
      const shown = Object.entries(nav).filter(([k]) => /^(tools|insights)_/.test(k)).map(([, v]) => v).join('\n');
      expect(shown).not.toMatch(/Top 20|Live status|live AU job ads|by tier|即時狀態|前 20/);
    }
  });

  it('role cards show no unsourced demand rating or salary', () => {
    expect(read('app/interview-prep/InterviewPrepClient.tsx')).not.toMatch(/role\.(demand|salaryRange)/);
    expect(read('app/interview-prep/[role]/InterviewSession.tsx')).not.toMatch(/role\.salaryRange/);
    expect(read('app/learn/LearnPageClient.tsx')).not.toMatch(/path\.(demand|avgSalary)/);
  });

  it('negotiation messages never cite a published guide', () => {
    for (const offer of [40_000, 62_000, 75_000, 200_000]) {
      const { script } = assessOffer({ role: 'Software Engineer', experience: 'junior', offer })!;
      expect(script).not.toMatch(/guide|published|market/i);
      expect(script).not.toMatch(/[{}]/);
    }
  });

  it('the visa tracker does not predict a grant date or quote old fees', () => {
    const page = read('app/dashboard/visa-tracker/page.tsx');
    expect(page).not.toMatch(/Est\. grant|estimateGrantDate|priority processing|STSOL|~\$/);
    expect(page).not.toMatch(/You can work for the sponsoring employer on your Bridging Visa/);
  });
});

describe('sitemap', () => {
  const paths = sitemap().map(r => new URL(r.url).pathname);
  it('lists the market pages and leaves out the owner’s own CV', () => {
    expect(paths).toEqual(expect.arrayContaining(['/jobs', '/au-insights', '/au-insights/salary-checker', '/au-insights/grad-programs', '/visa-pathway']));
    expect(paths).not.toContain('/resume');
  });
});

import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sitemap from '@/app/sitemap';
import { resolveInsightsTab } from '@/lib/au-insights-tabs';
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

/** Failed the December 2026 audit, or had no page using them. Deleted on the founder's decision (D1, D6). */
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
  'app/au-insights/data/digital-pulse.ts',
  'components/BlogHub.tsx',
  'components/BoulderingGame.tsx',
  'components/BoulderingSection.tsx',
  'components/TomLizardScene.tsx',
  'components/TomLizardSceneClient.tsx',
  'components/PostHeatmap.tsx',
  'components/petcho/PetchoSection.tsx',
  ...['physics', 'renderer', 'routes', 'sprite', 'storage', 'types', 'useGameLoop'].map(f => `components/bouldering/${f}.ts`),
  ...['AudioEngine.ts', 'creatures.ts', 'evolution.ts', 'types.ts', 'usePetcho.ts', 'HabitatScene.tsx', 'HopperSprite.tsx',
    'HungerBar.tsx', 'PetCreator.tsx', 'UnlockToast.tsx'].map(f => `components/petcho/${f}`),
];

const live = ['app', 'components', 'lib'].flatMap(sourceFiles);

describe('retired components', () => {
  it('stay deleted', () => {
    expect(RETIRED.filter(f => existsSync(join(ROOT, f)))).toEqual([]);
  });

  it('are not referenced by any live file', () => {
    // Files in the two game folders have generic names (types, storage), so match those with their folder.
    const names = RETIRED.map(f => f.replace(/\.tsx?$/, '').replace(/^.*\/(?!(?:types|storage|routes|physics|renderer|sprite)$)/, ''))
      .map(f => f.replace(/^components\//, ''));
    const reference = new RegExp(`['"][^'"]*/(?:${names.join('|')})['"]`);
    expect(live.filter(f => reference.test(read(f)))).toEqual([]);
  });

  it('keep their old ?tab= links working', () => {
    for (const tab of ['tiers', 'ecosystem', 'guide', 'skillmap', 'compare']) expect(resolveInsightsTab(tab)).toBe('market');
    for (const tab of ['sponsorship', 'visa-news']) expect(resolveInsightsTab(tab)).toBe('visa');
  });
});

describe('claims the audit could not support', () => {
  it.each([
    ['the pre-July-2026 482 charge', /3,115/],
    ['the wrong salary guide credit', /Think (?:&|&amp;|and) Grow/],
    ['11% super', /\b11% (?:employer|\(2024\))|superannuation \(11%\)/i],
    ['rough salary bands as a published guide', /published (?:Australian )?(?:tech )?salary guide/i],
    ['a salary check as proof of visa eligibility', /Sponsorship-eligible|Visa-pathway safe|faster processing/],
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

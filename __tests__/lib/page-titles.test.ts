import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { layoutTitle } from '@/lib/seo';

const files = globSync('app/**/{page,layout}.tsx').filter(f => f !== 'app/layout.tsx');
const source = (f: string) => readFileSync(f, 'utf8');
const setsTitle = (f: string) => /export (const metadata\b|(async )?function generateMetadata)/.test(source(f));

describe('page titles', () => {
  it('finds the pages', () => expect(files.filter(setsTitle).length).toBeGreaterThan(40));

  // The root layout adds "· Gradland", so a title that ends in the brand shows it twice.
  it.each(files)('%s leaves the brand to the root layout', file => {
    expect(source(file)).not.toMatch(/(?:title|Title)\s*[:=]\s*(['"`]).*?[—–|·-]\s*Gradland(?: Network)?\1/);
  });

  // A plain string title in a layout drops the "· Gradland" template for every page below it.
  it.each(files.filter(f => f.endsWith('layout.tsx') && setsTitle(f)))('%s keeps the brand on the pages below it', file => {
    const dir = path.dirname(file);
    const below = files.filter(f => f.startsWith(`${dir}/`) && path.dirname(f) !== dir && setsTitle(f));
    if (below.length) expect(source(file)).toContain('title: layoutTitle(');
  });

  it('builds a layout title that shows the brand once', () => {
    expect(layoutTitle('Dashboard')).toEqual({ absolute: 'Dashboard · Gradland', template: '%s · Gradland' });
  });
});

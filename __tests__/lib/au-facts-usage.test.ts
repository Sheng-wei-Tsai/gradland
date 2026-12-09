import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Copy must import threshold and super figures from lib/au-facts.ts rather
// than typing them, or they go stale when the figures are indexed each July.
const ROOTS = ['app', 'components', 'lib'];
const STALE = [
  { what: '2025–26 CSIT', re: /76[,_]?515/ },
  { what: 'launch-era SSIT', re: /\b135[,_]000\b/ },
  { what: 'pre-July-2025 super rate', re: /11\.5\s*%/ },
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.(ts|tsx)$/.test(p) ? [p] : [];
  });
}

describe('AU facts are not hardcoded in copy', () => {
  const files = ROOTS.flatMap(sourceFiles).filter(f => !f.endsWith('lib/au-facts.ts'));
  for (const { what, re } of STALE) {
    it(`no source file hardcodes the ${what}`, () => {
      const hits = files.filter(f => re.test(readFileSync(f, 'utf8')));
      expect(hits).toEqual([]);
    });
  }
});

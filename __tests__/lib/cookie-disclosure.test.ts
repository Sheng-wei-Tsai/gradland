import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOURCE_COOKIE } from '@/lib/attribution';
import { VISIT_KEYS } from '@/lib/attribution-client';

const page = readFileSync('app/cookies/page.tsx', 'utf8');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(path) ? [path] : [];
  });
}

/** Browser-storage keys: `SOME_KEY = 'x'` constants, and names passed straight to storage. */
function storageKeys(): string[] {
  const keys = new Set<string>();
  for (const file of ['app', 'components', 'lib'].flatMap(sourceFiles)) {
    const code = readFileSync(file, 'utf8');
    const patterns = [/(?:local|session)Storage\.(?:get|set)Item\(\s*['"`]([\w-]+)/g];
    if (/(?:local|session)Storage\./.test(code) || /lib\/(i18n|networking-plan)\.ts$/.test(file)) {
      patterns.push(/^(?:export )?const \w*KEY\s*=\s*['"]([\w-]+)['"]/gm, /(?:sessionKey|cacheKey) = `([\w-]+)\$/g);
    }
    for (const re of patterns) for (const [, key] of code.matchAll(re)) keys.add(key);
  }
  return [...keys];
}

describe('Cookies page', () => {
  const keys = storageKeys();

  it('finds the storage keys in the code', () => {
    expect(keys).toEqual(expect.arrayContaining(['theme', 'lang', 'jobs-filters-v2', 'cover_letter_background', 'interview-session-', 'company_research_']));
  });

  it('lists every storage key and analytics item the site sets', () => {
    const missing = [...keys, SOURCE_COOKIE, ...Object.values(VISIT_KEYS)].filter(key => !page.includes(key));
    expect(missing, 'Add these to the table in app/cookies/page.tsx').toEqual([]);
  });

  it('does not list the retired session item', () => {
    expect(page).not.toContain('tp_session_id');
  });
});

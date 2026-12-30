import { describe, it, expect } from 'vitest';
import { readdirSync } from 'fs';
import { join } from 'path';

/**
 * Two files sharing a number make it hard to tell which one production has.
 * 020 is shared by 020_job_listings.sql (never applied to production, like most
 * of 021-030, until 039_job_listings_restore.sql) and 020_jobs_v2.sql (applied).
 */
const KNOWN_DUPLICATES = new Set(['020']); // historical; old migrations are never renamed

describe('supabase migrations', () => {
  it('never reuse a migration number', () => {
    const files = readdirSync(join(process.cwd(), 'supabase')).filter(f => /^\d{3}_.+\.sql$/.test(f));
    const byNumber = new Map<string, string[]>();
    for (const f of files) {
      const n = f.slice(0, 3);
      byNumber.set(n, [...(byNumber.get(n) ?? []), f]);
    }
    const dupes = [...byNumber.entries()]
      .filter(([n, fs]) => fs.length > 1 && !KNOWN_DUPLICATES.has(n))
      .map(([, fs]) => fs.join(' + '));
    expect(dupes).toEqual([]);
  });
});

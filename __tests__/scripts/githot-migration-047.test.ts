import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('supabase/047_githot_videos.sql security & schema contract', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/047_githot_videos.sql'),
    'utf8',
  );

  it('enables RLS, revokes public/client privileges, and omits private R2 columns from client SELECT grant', () => {
    expect(sql).toMatch(/alter table public\.githot_videos enable row level security;/i);
    expect(sql).toMatch(/revoke all on public\.githot_videos from public, anon, authenticated;/i);

    const clientGrantMatch = sql.match(
      /grant select\s*\(([\s\S]*?)\)\s*on public\.githot_videos to anon, authenticated;/i,
    );
    expect(clientGrantMatch).not.toBeNull();
    const grantedCols = clientGrantMatch![1].toLowerCase();
    expect(grantedCols).not.toContain('r2_bucket');
    expect(grantedCols).not.toContain('r2_object_key');
    expect(grantedCols).not.toContain('etag');
  });

  it('restricts client RLS reads to verified ready rows and enforces ready -> verified_at constraint', () => {
    expect(sql).toMatch(/using \(status = 'ready' and verified_at is not null\)/i);
    expect(sql).toMatch(/check \(status <> 'ready' or verified_at is not null\)/i);
    expect(sql).toMatch(/with \(security_invoker = true\)/i);
  });

  it('grants no write/delete privileges to anon or authenticated and no delete to service_role', () => {
    const statements = sql
      .split('\n')
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n');
    expect(statements).not.toMatch(/\bgrant\b[^;]*\b(insert|update|delete)\b[^;]*\bto\b[^;]*\b(anon|authenticated)\b/i);
    expect(statements).toMatch(/grant select, insert, update on public\.githot_videos to service_role;/i);
    expect(statements).not.toMatch(/\bgrant\b[^;]*\bdelete\b[^;]*on public\.githot_videos/i);
    expect(statements).toMatch(/revoke all on public\.githot_videos from service_role;\s*grant select, insert, update/i);
    expect(statements).not.toMatch(/drop table/i);
  });
});

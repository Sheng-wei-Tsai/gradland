// @vitest-environment node
import { execFileSync } from 'child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'fs';
import { join } from 'path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const FILE = 'supabase/045_campaign_attribution.sql';

describe('045 as written', () => {
  const sql = readFileSync(FILE, 'utf8').replace(/--.*$/gm, '').toLowerCase();

  it('is marked for humans to apply', () => {
    expect(readFileSync(FILE, 'utf8')).toContain('Do not apply this from an agent session — humans run migrations.');
  });
  it('only adds: no drops, no data rewrites, no profiles changes', () => {
    expect(sql).not.toMatch(/\bdrop\b|\btruncate\s+(table|public)|\bdelete\s+from\b|\bupdate\s+public\./);
    expect(sql).not.toMatch(/(alter table|grant [^;]* on)\s+public\.profiles/);
  });
});

// Real Postgres, on a private socket that is deleted afterwards. Never a Supabase project.
const BIN = process.env.PG_BIN ?? '/opt/homebrew/opt/postgresql@17/bin';

describe.skipIf(!existsSync(join(BIN, 'initdb')))('045 on Postgres', () => {
  let dir = '';
  const env = { ...process.env, LC_ALL: 'C', PGOPTIONS: '-c client_min_messages=warning' };
  const run = (tool: string, args: string[], input?: string) =>
    execFileSync(join(BIN, tool), args, { env, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
  const psql = (input: string) =>
    run('psql', ['-XqtA', '-v', 'ON_ERROR_STOP=1', '-h', dir, '-p', '55445', '-U', 'postgres'], input).trim();
  const file = (name: string) => psql(readFileSync(join('supabase', name), 'utf8'));
  const stats = (days = 30) => JSON.parse(psql(`set role service_role; select public.admin_channel_stats(${days});`));
  const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const sid = (n: number) => String(n).padStart(32, 'a');

  beforeAll(() => {
    dir = mkdtempSync('/tmp/gradland045.');
    run('initdb', ['-D', `${dir}/d`, '-U', 'postgres', '--auth-local=trust', '--auth-host=reject', '--no-sync']);
    execFileSync(join(BIN, 'pg_ctl'), ['-D', `${dir}/d`, '-l', `${dir}/log`, '-o', `-h '' -k ${dir} -p 55445`, '-w', 'start'], { env, stdio: 'ignore' });
    psql(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth, public to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
      alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;`);
    file('schema.sql');
    file('040_restore_missing_schema.sql');
    psql('alter table profiles add column interview_xp int, add column interview_level int;');
    file('041_profiles_protect_privileged_columns.sql');
    psql(`create table page_views(id bigserial primary key, path text not null, referrer text, country text, city text, device text,
            session_id text not null, created_at timestamptz not null default now());
          alter table page_views enable row level security;`);
    // 042 reads tables this test does not need.
    psql(`set check_function_bodies = off;\n${readFileSync('supabase/042_site_stats.sql', 'utf8')}`);
    // Before 043, and twice: Henry may apply them in any order, or re-run one.
    file('045_campaign_attribution.sql');
    file('045_campaign_attribution.sql');

    psql(`
      insert into auth.users(id) select ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid from generate_series(1, 6) n;
      update profiles set created_at = now() - interval '400 days' where id = '${id(5)}';
      set role service_role;
      insert into page_views(session_id, path, referrer, created_at) values
        ('${sid(1)}', '/',          'utm:reddit/launch', now() - interval '3 minutes'),
        ('${sid(1)}', '/jobs',      'utm:reddit/launch', now() - interval '2 minutes'),
        ('${sid(1)}', '/dashboard', 'https://github.com', now() - interval '1 minute'),
        ('${sid(2)}', '/jobs-guide', 'utm:reddit/launch', now()),
        ('${sid(3)}', '/jobs/1',    null, now()),
        ('${sid(4)}', '/jobs',      'utm:reddit/launch', now() - interval '60 days');
      insert into apply_clicks(session_id, job_key) values
        ('${sid(1)}', repeat('a', 64)), ('${sid(1)}', repeat('b', 64)), ('${sid(3)}', repeat('a', 64));
      insert into apply_clicks(session_id, job_key) values ('${sid(1)}', repeat('a', 64)) on conflict (session_id, job_key) do nothing;
      insert into signup_attribution(user_id, tag, touched_at) values
        ('${id(1)}', 'utm:reddit/launch', now()), ('${id(2)}', 'utm:reddit/launch', now()), ('${id(3)}', null, now()),
        ('${id(5)}', 'utm:reddit/launch', now() - interval '400 days');
      insert into saved_jobs(user_id, job_id, title, company, location, url)
        select u::uuid, j, 't', 'c', 'l', 'https://example.invalid' from (values
          ('${id(1)}', '1'), ('${id(1)}', '2'), ('${id(4)}', '1'), ('${id(5)}', '1'), ('${id(5)}', '2')) v(u, j);
      insert into job_applications(user_id, job_id, title, company, url)
        select u::uuid, j, 't', 'c', 'https://example.invalid' from (values
          ('${id(1)}', '1'), ('${id(1)}', '2'), ('${id(3)}', '1'), ('${id(5)}', '1')) v(u, j);`);
  }, 60_000);

  afterAll(() => {
    if (!dir) return;
    try { run('pg_ctl', ['-D', `${dir}/d`, '-m', 'immediate', 'stop']); } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  const row = (s: { rows: { tag: string | null }[] }, tag: string | null) => s.rows.find(r => r.tag === tag);

  it('works before 043, and says confirmations cannot be counted', () => {
    const s = stats();
    expect(s.confirmations).toBe(false);
    expect(row(s, 'utm:reddit/launch')).toMatchObject({ confirmed: 0, unconfirmed: 2 });
  });

  it('separates visits, sign-ups, saves, clicks and confirmations by channel', () => {
    file('043_job_outcomes.sql');
    file('044_network_career_help.sql');
    file('045_campaign_attribution.sql');
    psql(`update job_applications set confirmed = true where job_id = '1';`);
    const s = stats();
    expect(s).toMatchObject({ days: 30, confirmations: true });
    // Session 1 came back from GitHub sign-in but still belongs to Reddit. Session 4 is outside the period.
    expect(row(s, 'utm:reddit/launch')).toEqual({
      tag: 'utm:reddit/launch', visits: 2, jobs: 1, applyVisits: 1, applyClicks: 2,
      signups: 2, savers: 1, saves: 2, applicants: 1, confirmed: 1, unconfirmed: 1,
    });
    expect(row(s, null)).toMatchObject({ visits: 1, jobs: 1, applyClicks: 1, signups: 1, savers: 0, saves: 0, confirmed: 1 });
    expect(s.rows).toHaveLength(2);
  });

  it('keeps sign-ups without a recorded source apart from Direct, and earlier members out of the cohort', () => {
    const s = stats();
    expect(s.unlinked).toMatchObject({ signups: 2, savers: 1, saves: 1, confirmed: 0 });
    expect(s.earlier).toEqual({ savers: 1, saves: 2, applicants: 1, confirmed: 1 });
    expect(row(stats(90), 'utm:reddit/launch')).toMatchObject({ visits: 3, signups: 2 });
  });

  it('records one source per account, once', () => {
    psql(`set role service_role; insert into signup_attribution(user_id, tag, touched_at)
          values ('${id(1)}', 'utm:linkedin', now()) on conflict (user_id) do nothing;`);
    expect(psql(`select tag from signup_attribution where user_id = '${id(1)}'`)).toBe('utm:reddit/launch');
  });

  it('folds the long tail so made-up campaign names cannot flood the report', () => {
    const s = JSON.parse(psql(`begin;
      insert into page_views(session_id, path, referrer) select 'flood' || n, '/', 'utm:x/' || n from generate_series(1, 400) n;
      select public.admin_channel_stats(30); rollback;`));
    expect(s.rows.length).toBeLessThanOrEqual(201);
    expect(s.rows.reduce((n: number, r: { visits: number }) => n + r.visits, 0)).toBe(403);
    expect(row(s, 'utm:reddit/launch')).toMatchObject({ visits: 2 });
  });

  it.each(['anon', 'authenticated'])('%s can neither read, write nor run any of it', role => {
    for (const sql of [
      'select * from signup_attribution', 'select * from apply_clicks', 'select public.admin_channel_stats(7)',
      `insert into signup_attribution(user_id, touched_at) values ('${id(6)}', now())`,
      `insert into apply_clicks(session_id, job_key) values ('${sid(9)}', repeat('c', 64))`,
      `update profiles set role = 'admin'`,
    ]) expect(() => psql(`set role ${role}; ${sql};`), sql).toThrow(/permission denied|does not exist/);
    expect(psql(`select count(*) from pg_class where relname in ('signup_attribution', 'apply_clicks') and relrowsecurity`)).toBe('2');
  });

  it('is removed with the account', () => {
    psql(`delete from auth.users where id = '${id(2)}'`);
    expect(psql(`select count(*) from signup_attribution where user_id = '${id(2)}'`)).toBe('0');
  });
});

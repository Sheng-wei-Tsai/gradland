#!/usr/bin/env bash
# Verifies supabase/047_githot_videos.sql against a private, disposable PostgreSQL cluster.
# Never touches any live database.
set -euo pipefail
cd "$(dirname "$0")/.."
unset PGHOSTADDR PGSERVICE PGOPTIONS
export LC_ALL=C

if [[ -z "${PG_BIN:-}" ]]; then
  for candidate in \
    /opt/homebrew/opt/postgresql@17/bin \
    /opt/homebrew/opt/postgresql@16/bin \
    /opt/homebrew/opt/postgresql@15/bin \
    /usr/local/opt/postgresql@17/bin \
    /usr/local/opt/postgresql@16/bin \
    /usr/local/opt/postgresql@15/bin \
    "$(command -v pg_config >/dev/null 2>&1 && pg_config --bindir || true)" \
    "$(command -v postgres >/dev/null 2>&1 && dirname "$(command -v postgres)" || true)"; do
    if [[ -n "$candidate" && -x "$candidate/initdb" && -x "$candidate/postgres" && -x "$candidate/psql" ]]; then
      PG_BIN="$candidate"
      break
    fi
  done
fi
if [[ -z "${PG_BIN:-}" ]]; then
  echo "PostgreSQL server binaries (initdb, postgres, psql) not found. Set PG_BIN." >&2
  exit 1
fi

tmp=$(mktemp -d /tmp/gradland047.XXXXXXXX)
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then
    "$PG_BIN/pg_ctl" -D "$tmp/data" -m immediate -w stop >/dev/null 2>&1 || true
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

"$PG_BIN/initdb" -D "$tmp/data" -U postgres -E UTF8 --auth-local=trust --auth-host=reject >/dev/null
"$PG_BIN/pg_ctl" -D "$tmp/data" -l "$tmp/server.log" -w start \
  -o "-h '' -k $tmp" >/dev/null || { cat "$tmp/server.log"; exit 1; }

"$PG_BIN/psql" -Xq -v ON_ERROR_STOP=1 -h "$tmp" -U postgres -d postgres <<'SQL'
create role anon;
create role authenticated;
create role service_role bypassrls;

-- Reproduce installations where new tables inherit broad API grants.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;

-- Idempotent double-apply
\i supabase/047_githot_videos.sql
\i supabase/047_githot_videos.sql

-- Privilege checks as superuser
do $$
begin
  if has_table_privilege('anon', 'public.githot_videos', 'insert')
     or has_table_privilege('anon', 'public.githot_videos', 'update')
     or has_table_privilege('anon', 'public.githot_videos', 'delete')
     or has_table_privilege('authenticated', 'public.githot_videos', 'insert')
     or has_table_privilege('authenticated', 'public.githot_videos', 'update')
     or has_table_privilege('authenticated', 'public.githot_videos', 'delete')
    then raise exception 'client role has write privilege on githot_videos'; end if;

  if has_table_privilege('service_role', 'public.githot_videos', 'delete')
    then raise exception 'service_role should not have delete privilege'; end if;

  if has_column_privilege('anon', 'public.githot_videos', 'r2_bucket', 'select')
     or has_column_privilege('anon', 'public.githot_videos', 'r2_object_key', 'select')
     or has_column_privilege('anon', 'public.githot_videos', 'etag', 'select')
     or has_column_privilege('authenticated', 'public.githot_videos', 'r2_bucket', 'select')
     or has_column_privilege('authenticated', 'public.githot_videos', 'r2_object_key', 'select')
     or has_column_privilege('authenticated', 'public.githot_videos', 'etag', 'select')
    then raise exception 'private R2 column exposed to client role'; end if;
end $$;

-- Service role writes + constraint enforcement
set role service_role;
insert into public.githot_videos (
  slug, issue_slug, repo_full_name, title, status, storage_backend,
  r2_bucket, r2_object_key, size_bytes, sha256, etag, verified_at
) values
  (
    '2026-12-25-rea', '2026-12-25', 'morluto/rea', 'REA walkthrough',
    'ready', 'r2', 'gradland-githot-private', 'githot/2026-12-25-rea.mp4',
    3878717, repeat('a', 64), 'deadbeef', now()
  ),
  (
    '2026-12-25-planning-with-files', '2026-12-25', 'OthmanAdi/planning-with-files', 'Planning walkthrough',
    'uploading', 'r2', 'gradland-githot-private', 'githot/2026-12-25-planning-with-files.mp4',
    4561280, repeat('b', 64), null, null
  );

-- Ready row without verified_at must fail check constraint
do $$
begin
  insert into public.githot_videos (
    slug, issue_slug, title, status, storage_backend,
    r2_bucket, r2_object_key, size_bytes, sha256, verified_at
  ) values (
    '2026-12-26-unverified', '2026-12-26', 'Bad row',
    'ready', 'r2', 'gradland-githot-private', 'githot/2026-12-26-unverified.mp4',
    1024, repeat('c', 64), null
  );
  raise exception 'expected ready-without-verified_at insert to fail';
exception when check_violation then
  null;
end $$;

-- RLS check as anon: only verified ready row visible, and private column denied
reset role;
set role anon;
do $$
declare
  visible_slugs text[];
begin
  select array_agg(slug order by slug) into visible_slugs from public.public_githot_videos;
  if visible_slugs is distinct from array['2026-12-25-rea'] then
    raise exception 'anon saw unexpected rows: %', visible_slugs;
  end if;
end $$;

do $$
begin
  perform r2_bucket from public.githot_videos;
  raise exception 'anon unexpectedly read r2_bucket';
exception when insufficient_privilege then
  null;
end $$;

reset role;
SQL

echo "047 applied twice: RLS, column grants, security_invoker view, and ready-verification constraint passed"

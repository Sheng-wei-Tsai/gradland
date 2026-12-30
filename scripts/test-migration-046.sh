#!/usr/bin/env bash
# Requires PostgreSQL with pg_cron. Only connects to a private, disposable cluster.
set -euo pipefail
cd "$(dirname "$0")/.."
unset PGHOSTADDR PGSERVICE PGOPTIONS
export LC_ALL=C
PG_BIN=${PG_BIN:-$(pg_config --bindir)}
tmp=$(mktemp -d /tmp/gradland046.XXXXXXXX)
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then
    "$PG_BIN/pg_ctl" -D "$tmp/data" -m immediate -w stop
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
"$PG_BIN/initdb" -D "$tmp/data" -U postgres -E UTF8 --auth-local=trust --auth-host=reject >/dev/null
"$PG_BIN/pg_ctl" -D "$tmp/data" -l "$tmp/server.log" -w start \
  -o "-h '' -k $tmp -c shared_preload_libraries=pg_cron -c cron.use_background_workers=on" ||
  { cat "$tmp/server.log"; exit 1; }

"$PG_BIN/psql" -Xq -v ON_ERROR_STOP=1 -h "$tmp" -U postgres -d postgres <<'SQL'
create role anon;
create role authenticated;
create role service_role bypassrls;
\i supabase/029_rate_limits.sql
grant select, insert, delete, update on public.rate_limits to service_role;
\i supabase/046_rate_limit_retention.sql
\i supabase/046_rate_limit_retention.sql
do $$
begin
  if (select count(*) from cron.job where jobname='gradland-rate-limit-cleanup'
      and active and schedule='17 * * * *' and command='select public.cleanup_rate_limits()') <> 1
    then raise exception 'expected one hourly job'; end if;
  if has_function_privilege('anon','public.cleanup_rate_limits()','execute')
     or has_function_privilege('authenticated','public.cleanup_rate_limits()','execute')
    then raise exception 'clients can run cleanup'; end if;
end $$;
set role service_role;
do $$
begin
  insert into public.rate_limits (key, bucket, count) values
    ('jobs:192.0.2.1', now() - interval '2 hours 1 second', 1),
    ('jobs:192.0.2.2', now() - interval '2 hours', 1),
    ('scam-report:active', now() - interval '23 hours', 5),
    ('scam-report:edge', now() - interval '24 hours', 3),
    ('scam-report:expired', now() - interval '24 hours 1 second', 1);
  perform public.cleanup_rate_limits();
  perform public.cleanup_rate_limits();
  if (select array_agg(key order by key) from public.rate_limits)
      is distinct from array['jobs:192.0.2.2','scam-report:active','scam-report:edge']
     or public.increment_rate_limit('scam-report:active', now() - interval '23 hours') <> 6
    then raise exception 'wrong expiry or counter reset'; end if;
end $$;
SQL
echo '046 applied twice: one hourly job, permissions, expiry boundaries and daily counter passed'

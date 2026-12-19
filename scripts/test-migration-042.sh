#!/usr/bin/env bash
# Runs 042 twice on a throwaway Postgres and checks the numbers and permissions.
set -euo pipefail
cd "$(dirname "$0")/.."
PG_BIN=${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}
export LC_ALL=C
tmp=$(mktemp -d /tmp/gradland042.XXXXXXXX)
trap '"$PG_BIN/pg_ctl" -D "$tmp/d" -m immediate stop >/dev/null 2>&1 || true; rm -rf -- "$tmp"' EXIT
"$PG_BIN/initdb" -D "$tmp/d" -U postgres --auth-local=trust --auth-host=reject >/dev/null
"$PG_BIN/pg_ctl" -D "$tmp/d" -l "$tmp/log" -o "-h '' -k $tmp -p 55442" -w start >/dev/null
sql() { PGOPTIONS='-c client_min_messages=warning' "$PG_BIN/psql" -Xqt -v ON_ERROR_STOP=1 -h "$tmp" -p 55442 -U postgres "$@"; }
sql <<'E'
create role anon; create role authenticated; create role service_role bypassrls;
create table page_views(id bigserial primary key, path text not null, referrer text, country text, city text, device text, session_id text not null, created_at timestamptz not null default now());
alter table page_views enable row level security;
create policy "Public insert" on page_views for insert with check (true);
create table profiles(id int, created_at timestamptz, deleted_at timestamptz, onboarding_completed bool, subscription_tier text);
create table api_usage(user_id int, called_at timestamptz);
create table job_applications(user_id int, applied_at timestamptz);
create table saved_jobs(user_id int, created_at timestamptz);
create table resume_analyses(user_id int, analysed_at timestamptz);
create table interview_progress(user_id int, last_practiced_at timestamptz);
create table skill_progress(user_id int, updated_at timestamptz);
create table post_comments(created_at timestamptz);
create table scraped_jobs(expires_at timestamptz, last_seen_at timestamptz);
create table error_logs(created_at timestamptz);
create table scam_reports(status text);
insert into page_views(path,session_id) values ('/dup','x'),('/dup','x');
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
E
sql -f supabase/042_site_stats.sql
sql -f supabase/042_site_stats.sql
sql <<'E'
do $$ begin assert (select count(*) from page_views) = 1, 'duplicates removed'; end $$;
truncate page_views;
set role service_role;
-- Same statement shape as /api/track.
insert into page_views(path,session_id,country) values ('/','s1','AU') on conflict (session_id,path) do nothing;
insert into page_views(path,session_id,country) values ('/','s1','AU') on conflict (session_id,path) do nothing;
insert into page_views(path,session_id,country) values ('/jobs','s1','AU'),('/','s2','TW');
insert into page_views(path,session_id,created_at) values ('/','old',now()-interval '10 days');
insert into profiles values (1,now(),null,true,'free'),(2,now()-interval '9 days',null,false,'pro'),(3,now()-interval '90 days',now(),true,'free');
insert into saved_jobs values (1,now());
insert into api_usage values (1,now()),(2,now()-interval '20 days');
do $$
declare s jsonb := admin_site_stats(7);
begin
  assert s->'visits' @> '{"sessions":2,"views":3,"previousSessions":1}', s->>'visits';
  assert s->'members' @> '{"total":2,"new":1,"previousNew":1,"active":1,"onboarded":1,"paid":1,"deleted":1}', s->>'members';
  assert jsonb_array_length(s->'daily') = 7, 'seven days';
  assert s->'daily'->6 @> '{"sessions":2,"views":3,"signups":1}', s->'daily'->>6;
  assert s->'countries' = '[{"label":"AU","count":1},{"label":"TW","count":1}]', s->>'countries';
  assert s->'referrers' = '[{"label":"Direct","count":2}]', s->>'referrers';
  assert jsonb_array_length(admin_site_stats(9999)->'daily') = 365, 'range is capped';
end $$;
reset role;
E
for role in anon authenticated; do
  sql -c "set role $role; do \$\$ begin
    begin perform admin_site_stats(7); raise exception 'stats allowed'; exception when insufficient_privilege then null; end;
    begin insert into page_views(path,session_id) values ('/x','y'); raise exception 'insert allowed'; exception when insufficient_privilege then null; end;
  end \$\$;"
done
echo "042 applied twice, numbers and permissions passed"

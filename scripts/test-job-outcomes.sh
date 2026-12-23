#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export LC_ALL=C PATH=${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}:$PATH
tmp=$(mktemp -d /tmp/torpedopg.XXXXXX)
trap 'pg_ctl -D "$tmp/d" -m immediate stop >/dev/null 2>&1 || true; rm -rf -- "$tmp"' EXIT
initdb -D "$tmp/d" -U postgres --auth-local=trust --auth-host=reject >/dev/null
pg_ctl -D "$tmp/d" -l "$tmp/log" -o "-h '' -k $tmp -p 55449" -w start >/dev/null
sql() { PGOPTIONS='-c client_min_messages=warning' psql -Xqt -v ON_ERROR_STOP=1 -h "$tmp" -p 55449 -U postgres "$@"; }
sql <<'SQL'
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth, public to anon,authenticated,service_role;
alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
\i supabase/schema.sql
\i supabase/040_restore_missing_schema.sql
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
insert into job_applications(user_id,job_id,title,company,url,status) select id,'same','Engineer','Fixture','https://example.invalid','interview' from profiles;
insert into job_applications(user_id,job_id,title,company,url) select id,'same','Dev','Fixture','https://example.invalid' from profiles where id='00000000-0000-4000-8000-000000000001';
SQL
for f in supabase/04{3,4}_*.sql supabase/04{3,4}_*.sql;do sql -f "$f"; echo "$f applied"; done
sql <<'SQL'
set role authenticated;
set request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$ begin assert (select count(*) from job_applications)=2;end $$;
SQL
echo 'PASS legacy private records'
sql <<'SQL'
set request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
insert into public.anonymous_profiles(user_id,role_title,visa_type,city) values(auth.uid(),'Junior Analyst','485','Brisbane');
insert into public.network_success_stories(user_id,role_title,city,channel,practical_steps,consent_publish)
values(auth.uid(),'Junior','Brisbane','meetup','Built a project with an industry mentor.',true),(auth.uid(),'Junior','Brisbane','meetup','Unpublished story for testing.',false);
reset request.jwt.claim.sub;
set role anon;
do $$ begin
assert not has_column_privilege('anon','public.anonymous_profiles','user_id','select');
assert not has_column_privilege('anon','public.anonymous_profiles','visa_type','select');
assert not has_column_privilege('authenticated','public.network_success_stories','user_id','select');
assert (select count(id) from network_success_stories) = 1;
assert (select public_visa_type from anonymous_profiles) is null;
end $$;
reset role;
update anonymous_profiles set show_visa=true;
update network_success_stories set consent_publish=false;
set role anon;
do $$ begin
assert (select count(id) from network_success_stories) = 0;
assert (select public_visa_type from anonymous_profiles) = '485';
end $$;
reset role;
set role authenticated;
set request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$ begin
assert (select count(id) from network_success_stories) = 0;
assert (select count(id) from job_application_events)=1;
end $$;
reset role;
select 'PASS optional public fields, private identity, withdrawal, event isolation';
reset role;
set request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
set role authenticated;
update job_applications set confirmed=true where job_id='same' and status='interview';
update job_applications set status='offer' where confirmed;
do $$ begin
assert (select count(*) from job_applications)=2, 'keep legacy duplicates';
assert (select count(*) from job_application_events where stage='interview')=1;
assert (select count(*) from job_application_events where stage='offer')=1;
begin
  update job_applications set confirmed=true where not confirmed;
  raise exception 'duplicate confirmation accepted';
exception when unique_violation then null;
end;
end $$;
select 'PASS preserved legacy duplicates, unique confirmations and atomic stage events';
SQL

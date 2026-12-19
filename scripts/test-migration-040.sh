#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PG_BIN=${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}
unset PGHOSTADDR PGSERVICE PGOPTIONS
export LC_ALL=C
tmp=$(mktemp -d /tmp/gradland040.XXXXXXXX)
data="$tmp/data"
cleanup() {
  if [[ -f "$data/postmaster.pid" ]]; then
    "$PG_BIN/pg_ctl" -D "$data" -m immediate -w stop
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
"$PG_BIN/initdb" -D "$data" -U postgres -E UTF8 --auth-local=trust --auth-host=reject >/dev/null
"$PG_BIN/pg_ctl" -D "$data" -l "$tmp/server.log" -o "-h '' -k $tmp -p 55440" -w start ||
  { cat "$tmp/server.log"; exit 1; }

db=postgres
sql() {
  PGOPTIONS='-c client_min_messages=warning' "$PG_BIN/psql" -Xq -v ON_ERROR_STOP=1 \
    -h "$tmp" -p 55440 -U postgres -d "$db" "$@"
}
sql <<'SQL'
create role anon;
create role authenticated;
create role service_role bypassrls;
create database fresh;
create database legacy;
SQL

for db in fresh legacy; do
  sql <<'SQL'
create schema auth;
grant usage on schema auth, public to anon, authenticated, service_role;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

create table profiles (
  id uuid primary key references auth.users,
  email text, full_name text, avatar_url text, subscription_tier text, role text not null default 'user', stripe_customer_id text,
  subscription_expires_at timestamptz, interview_xp int not null default 0, interview_level int not null default 1
);
alter table profiles enable row level security;
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
insert into auth.users select lpad(i::text,32,'0')::uuid from generate_series(1,3) i;
insert into profiles(id,email) select id, id::text || '@example.test' from auth.users;
SQL
  if [[ $db == legacy ]]; then
    # 028 requires the original listings table.
    for file in supabase/020_job_listings.sql supabase/02[1-9]_*.sql supabase/030_*.sql; do
      sql -f "$file"
    done
  fi
  sql -f supabase/040_restore_missing_schema.sql
  sql -f supabase/040_restore_missing_schema.sql

  sql <<'SQL'
-- All helpers run as the current role. Only 42501 counts as a denial.
create function check_true(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is not true then raise exception '%: %', current_user, label; end if;
end $$;
create function denied(cmd text) returns void language plpgsql as $$
begin
  execute cmd;
  raise exception '% unexpectedly allowed: %', current_user, cmd;
exception when insufficient_privilege then null;
end $$;

set role service_role;
do $$
begin
  insert into interview_questions_cache(role_id,questions) values ('dev','[]');
  insert into cover_letter_fragments_cache(cache_key,cover_letter_text) values ('dev','sample');
  insert into stripe_events(event_id,event_type) values ('evt','checkout');
  begin
    insert into stripe_events(event_id,event_type) values ('evt','checkout');
    raise exception 'duplicate event accepted';
  exception when unique_violation then null;
  end;
  perform check_true(increment_rate_limit('test',now()) = 1, 'initial count');
  perform check_true(increment_rate_limit('test',now()) = 2, 'increment');
  perform increment_rate_limit('old',now()-interval '3 hours');
  perform cleanup_rate_limits();
  perform check_true((select count(*)=1 and max(count)=2 from rate_limits), 'cleanup');
  insert into anonymous_profiles(id,user_id,role_title,visa_type,city,is_hired,hired_skills)
    select ('a'||substr(id::text,2))::uuid,id,'Dev','485','Sydney',true,array['SQL'] from profiles;
  insert into network_messages(sender_id,recipient_id,sender_profile_id,content)
    select a.user_id,b.user_id,a.id,'legacy' from anonymous_profiles a, anonymous_profiles b
    where a.id::text like '%1' and b.id::text like '%2';
  insert into dm_messages(sender_profile_id,recipient_profile_id,content)
    select a.id,b.id,'hello' from anonymous_profiles a, anonymous_profiles b
    where a.id::text like '%1' and b.id::text like '%2';
end $$;
reset role;

create function check_client() returns void language plpgsql as $$
begin
  perform check_true((select count(id)=3 from anonymous_profiles where is_hired), 'directory');
  perform denied('select user_id from anonymous_profiles');
  perform denied('delete from anonymous_profiles');
  perform denied('select questions from interview_questions_cache');
  perform denied('select cover_letter_text from cover_letter_fragments_cache');
  perform denied('select * from stripe_events');
  perform denied('insert into stripe_events(event_id,event_type) values (''other'',''test'')');
  perform denied('select * from rate_limits');
  perform denied('select increment_rate_limit(''test'',now())');
  perform denied('select cleanup_rate_limits()');
  perform denied('select nextval(''interview_questions_cache_id_seq'')');
  perform denied('select nextval(''cover_letter_fragments_cache_id_seq'')');
  perform denied('insert into interview_questions_cache(role_id,questions) values (''x'',''[]'')');
  perform denied('insert into cover_letter_fragments_cache(cache_key,cover_letter_text) values (''x'',''y'')');
  perform denied('update interview_questions_cache set questions = ''[]''');
  perform denied('update cover_letter_fragments_cache set cover_letter_text = ''x''');
  perform denied('select content from network_messages');
  perform denied($cmd$insert into network_messages(sender_id,recipient_id,content)
    values ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','spam')$cmd$);
  perform denied($cmd$insert into dm_messages(sender_profile_id,recipient_profile_id,content)
    values ('a0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000002','spam')$cmd$);
  perform denied('update network_messages set content = ''edited''');
  perform denied('update dm_messages set content = ''edited''');
  perform denied('update dm_messages set deleted_by_sender = true');
  perform denied('delete from dm_messages');
end $$;

set role anon;
do $$
begin
  perform check_client();
  perform check_true(not exists(select email from profiles), 'public emails');
  perform denied('select id from network_messages');
  perform denied('select content from dm_messages');
  perform denied('select current_anonymous_profile_id()');
end $$;

set role authenticated;
do $$
begin
  for i in 1..3 loop
    perform set_config('request.jwt.claim.sub',lpad(i::text,32,'0'),false);
    perform check_client();
    perform check_true((select count(*)=1 and bool_and(id=auth.uid()) from profiles), 'own profile only');
    update profiles set full_name='test' where id=auth.uid();
    perform check_true(found,'normal profile update');
    perform denied('update profiles set deleted_at=now() where id=auth.uid()');
    perform check_true((select count(id) from network_messages
      where recipient_id=auth.uid() and read_at is null) = (i=2)::int, 'legacy inbox');
    perform check_true((select count(id) from network_messages) = (i=2)::int, 'legacy visibility');
    perform check_true((select count(*) from dm_messages where content='hello') = (i<>3)::int, 'DM visibility');
    update dm_messages set read_at=now();
    perform check_true(found=(i=2), 'only recipient marks read');
  end loop;
end $$;
set role service_role;
update profiles set deleted_at=now() where id=auth.uid();
set role authenticated;
do $$
begin
  update profiles set deleted_at=null;
  perform check_true((select deleted_at is not null from profiles), 'cannot undo deletion');
end $$;
SQL
  # 041: prove the escalation exists before it, and is closed after it.
  sql -c "set role authenticated; set request.jwt.claim.sub = '00000000000000000000000000000002';
    update profiles set role = 'admin' where id = auth.uid(); reset role;
    select check_true((select role = 'admin' from profiles where id::text like '%2'), 'hole not reproduced');
    update profiles set role = 'user';" >/dev/null
  sql -f supabase/041_profiles_protect_privileged_columns.sql
  sql -f supabase/041_profiles_protect_privileged_columns.sql
  sql <<'SQL'
set role authenticated;
set request.jwt.claim.sub = '00000000000000000000000000000002';
do $$
declare n int;
begin
  perform denied('update profiles set role = ''admin''');
  perform denied('update profiles set stripe_customer_id = ''cus_other''');
  perform denied('update profiles set subscription_tier = ''pro''');
  perform denied('update profiles set subscription_expires_at = now()');
  perform denied('update profiles set deleted_at = now()');
  perform denied('insert into profiles(id, role) values (auth.uid(), ''admin'') on conflict (id) do update set role = excluded.role');
  perform denied('delete from profiles');
  perform denied('update profiles set id = ''00000000-0000-0000-0000-000000000009''');
  -- Same shape as the PostgREST upsert in InterviewSession.
  insert into profiles(id, interview_xp, interview_level) values (auth.uid(), 50, 2)
    on conflict (id) do update set id = excluded.id, interview_xp = excluded.interview_xp, interview_level = excluded.interview_level;
  update profiles set full_name = 'Renamed';
  get diagnostics n = row_count;
  perform check_true(n = 1, 'updates own row only');
  perform check_true((select interview_xp = 50 and full_name = 'Renamed' from profiles), 'allowed columns still work');
end $$;
set role service_role;
update profiles set role = 'admin', stripe_customer_id = 'cus_x' where id = auth.uid();
select check_true((select role = 'admin' from profiles where id = auth.uid()), 'service role can still write');
SQL
  # Concurrent sessions must not lose increments for the same bucket.
  workers=()
  for i in 1 2 3 4; do
    sql -c "set role service_role; select increment_rate_limit('parallel', '2026-01-01 00:00:00+00')
      from generate_series(1,25)" >/dev/null &
    workers+=("$!")
  done
  for pid in "${workers[@]}"; do wait "$pid"; done
  sql -c "set role service_role; select check_true(
    (select count=100 from rate_limits where key='parallel'), 'lost increments')" >/dev/null
  echo "$db: 040 and 041 applied twice, role checks passed"
done

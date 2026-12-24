-- 040 created the counters but never scheduled their removal.
-- A bucket represents the start of a fixed window, not the last request.
begin;

create extension if not exists pg_cron;

create or replace function public.cleanup_rate_limits()
returns void language sql security invoker set search_path = '' as $$
  delete from public.rate_limits
  where bucket < now() - interval '2 hours'
    and (key not like 'scam-report:%' or bucket < now() - interval '24 hours');
$$;

revoke all on function public.cleanup_rate_limits() from public, anon, authenticated;
grant execute on function public.cleanup_rate_limits() to service_role;

-- Reapplying as the same migration owner updates the named job in place.
select cron.schedule(
  'gradland-rate-limit-cleanup',
  '17 * * * *',
  'select public.cleanup_rate_limits()'
);

commit;

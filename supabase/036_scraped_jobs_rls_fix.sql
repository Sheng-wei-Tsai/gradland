-- Close the public write hole on scraped_jobs.
--
-- 017_scraped_jobs.sql created "Service role can write scraped jobs" as
-- `for all using (true)` with no role restriction, so it applied to the anon
-- and authenticated roles too: anyone holding the public anon key could
-- insert, update or delete job rows.
--
-- The service role bypasses RLS entirely, so the scraper (scripts/scrape-au-jobs.ts)
-- and server routes using createSupabaseService() need no write policy at all.
-- Dropping it leaves the table read-only for everyone else.

drop policy if exists "Service role can write scraped jobs" on public.scraped_jobs;

-- Read access is unchanged ("Anyone can read scraped jobs", for select using (true)).

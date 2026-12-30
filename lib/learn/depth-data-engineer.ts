export const incidents = [
  {
    title: "Stop skill joins inflating confirmed applications",
    brief: "You are on the Gradland jobs analytics pipeline. On 18 Dec the Brisbane funnel joins applications to confirmations and then to job skills. Fan-out means one application row becomes many join rows. The dashboard then divides confirmed join rows by application join rows. Keep apply clicks and confirmation retries in the raw tables. Count distinct applications in the denominator, which is the bottom of the rate. Predict the published pair before you change the grain.",
    evidence: `applications Brisbane 18 Dec: A101 J10, A102 J10, A103 J11, A104 J12
confirmations: C1 A101, C2 A101, C3 A102, C4 A104
job_skills: J10 SQL Python dbt (3), J11 Airflow (1), J12 SQL Spark (2)
broken join: LEFT JOIN confirmations, then JOIN job_skills
broken measures: COUNT(*) AS apps, SUM(conf_id IS NOT NULL) AS confirmed`,
    outcome: `join output: A101 6 rows, A102 3, A103 1, A104 2, total 12
dashboard: apps=12 confirmed=11 rate=11/12
hand count: 4 distinct applications, 3 with a confirmation`,
    flow: ["Read source tables", "Join skills rows", "Publish day rate"],
    trace: [
      "Four applications load with confirmation rows C1 to C4. J10 has 3 skills, J11 has 1, J12 has 2. A101 still has two confirmation rows, C1 and C2.",
      "The skill join copies each confirmation row once per skill. A101 becomes 2 times 3 = 6 rows, A102 becomes 3, A103 stays 1 with a null confirmation, A104 becomes 2. The join holds 12 rows.",
      "COUNT(*) publishes 12 applications. The confirmed sum publishes 11 because A101, A102 and A104 still carry confirmation ids on every copied row. The rate becomes 11/12.",
    ],
    diagnose: {
      question: "The broken query left-joins confirmations, joins job_skills, then uses COUNT(*) and a summed confirmation flag. What pair does the 18 Dec Brisbane funnel publish?",
      choices: [
        "4 applications and 4 confirmed, using confirmation events C1 to C4 as the numerator.",
        "12 applications and 11 confirmed, after retries and skill tags copy the joined rows.",
        "9 applications and 8 confirmed, after dropping C2 but still joining one row per skill.",
      ],
      correct: 1,
      hints: [
        "Write one join row for A101. How many confirmation copies does A101 have, and how many skills does J10 have?",
        "A103 has no confirmation. After you total the join rows, which of those rows still carry a confirmation id?",
      ],
      reasons: [
        "C1 to C4 are four confirmation events, but A101 owns both C1 and C2. Counting those events as applications would still ignore the skill copies. A104 has one confirmation and two skills, so even the event count never becomes 12.",
        "A101 contributes 6 join rows, A102 contributes 3, A103 contributes 1, and A104 contributes 2. COUNT(*) is 12. Only the A103 row lacks a confirmation id, so the confirmed sum is 11.",
        "Dropping C2 is not what the broken query does. If C2 were removed, A101 would still fan out across 3 skills and the join would hold 9 rows, with 8 confirmed. The log still shows 12 and 11.",
      ],
      explanation: "The left join keeps confirmation copies, then the skill join copies those rows again. A101 has C1 and C2, and J10 has three skills, so A101 becomes 6 rows. A102 has one confirmation and three skills, so 3 rows. A103 has no confirmation, so one null row remains. A104 has one confirmation and two skills, so 2 rows. COUNT(*) sees 6 + 3 + 1 + 2 = 12. The confirmed sum counts 6 + 3 + 2 = 11 rows with a confirmation id. Distinct applications stay 4 clicked and 3 confirmed.",
    },
    repair: {
      question: "Raw retries must stay for audit, and job_skills must stay many-to-many for the skills report. Which repair publishes distinct clicked and confirmed applications for Brisbane on 18 Dec?",
      choices: [
        "Collapse confirmations per application, count applications with no skill join, divide 3 by 4.",
        "Count distinct application ids, but keep the summed confirmation flags from the joined rows.",
        "Delete C2 from confirmations, then keep COUNT(*) on the applications to skills join.",
      ],
      correct: 0,
      hints: [
        "The denominator is the set of application ids, not the set of join rows. Skills belong in a different count.",
        "Check the numerator on the fanned join. If confirmed is still a SUM of flags, A101 alone can contribute 6.",
      ],
      reasons: [
        "One row per application keeps A101, A102, A103 and A104 in the denominator. Collapsed confirmations match A101, A102 and A104. The published pair is 4 and 3, and C2 remains in the raw table.",
        "DISTINCT application ids can repair the denominator to 4. The summed flag still walks the 11 confirmed join rows, so the query publishes 4 and 11. A rate above 1 is the counterexample.",
        "Deleting C2 breaks the audit rule and still leaves the skill join. A101, A102 and A104 would occupy 3 + 3 + 2 = 8 confirmed rows, and COUNT(*) would publish 9 applications.",
      ],
      explanation: "Keep the four Brisbane application ids A101, A102, A103 and A104 as the denominator. Collapse confirmations so A101 counts once even though C1 and C2 both exist. Leave job_skills out of this count, because J10 would copy A101 and A102 three times each. A101, A102 and A104 match a confirmation, and A103 does not. Publish 4 clicked and 3 confirmed. If you distinct the applications but still sum confirmation flags on the fanned join, confirmed stays 11 and the rate exceeds 1.",
    },
    patch: `-- SQLite fixture: input tables scoped to the 18 Dec cohort
WITH first_confirm AS (
  SELECT app_id
  FROM confirmations
  GROUP BY app_id
),
clicked AS (
  SELECT DISTINCT app_id
  FROM applications
  WHERE city = 'Brisbane'
)
SELECT
  (SELECT COUNT(*) FROM clicked) AS clicked_apps,
  (SELECT COUNT(*) FROM first_confirm f
     INNER JOIN clicked c ON c.app_id = f.app_id) AS confirmed_apps;`,
    verify: "Load four applications, four confirmations and six job_skills rows from the evidence. Run the patched query. Expect clicked_apps=4 and confirmed_apps=3. Confirm C2 still exists in confirmations. Run the broken join and expect 12 and 11. Add skill SQL to J11 and rerun the patch. Expect 4 and 3 still, because the application count does not join job_skills.",
    stretch: "The same Brisbane day must also publish skill_pairs: distinct job_id and skill pairs on jobs that received a click. Keep clicked_apps=4 and confirmed_apps=3. J10 contributes SQL, Python and dbt. J11 contributes Airflow. J12 contributes SQL and Spark.",
    rubric: "skill_pairs equals 6. clicked_apps stays 4 and confirmed_apps stays 3. A query that counts join rows after attaching job_skills fails, because that path returns 12 application rows. C2 remains in confirmations.",
  },
  {
    title: "Place late confirmations on Brisbane and Sydney days",
    brief: "The application grain from the Brisbane join repair now holds: count distinct application ids. The national 18 Dec rollup must also place each event on the job city local day. In December, Brisbane is UTC+10 and Sydney is UTC+11. A watermark is the stored progress time that decides which rows look new. The broken job watermarks on occurred time and cuts days on the UTC date. A202 in Sydney confirmed at 23:45 local time, then the row arrived after the 14:05 UTC run. Which timestamp tells you when a row became available? Which determines its reporting day?",
    evidence: `14:05 UTC run published UTC day 18 Dec: clicked=4 confirmed=1
watermark after that run: max occurred_utc 13:40Z
A201 Brisbane click   occ 13:10Z ing 13:11Z local 18 Dec 23:10
A201 Brisbane confirm occ 13:20Z ing 13:21Z local 18 Dec 23:20
A202 Sydney click     occ 12:30Z ing 12:31Z local 18 Dec 23:30
A202 Sydney confirm   occ 12:45Z ing 14:18Z local 18 Dec 23:45
A203 Brisbane click   occ 13:40Z ing 13:41Z local 18 Dec 23:40
A204 Sydney click     occ 13:15Z ing 13:16Z local 19 Dec 00:15
broken late filter: date(occurred_utc)=2026-12-18 AND occurred_utc > 13:40Z`,
    outcome: `late pass kept 18 Dec: clicked=4 confirmed=1`,
    flow: ["Convert to local", "Read new arrivals", "Rebuild one day"],
    trace: [
      "A201 at 13:10Z is 23:10 on 18 Dec in Brisbane. A202 at 12:30Z is 23:30 on 18 Dec in Sydney. A204 at 13:15Z is 00:15 on 19 Dec in Sydney, so A204 is not an 18 Dec Sydney click.",
      "The 14:05Z run has not seen the A202 confirmation. That row arrives at 14:18Z, so ingest time marks it new. Its occurred time 12:45Z is older than the 13:40Z watermark, so the broken filter drops it.",
      "The broken late pass keeps UTC date 18 Dec, which still counts A204, and it never adds A202. Published 18 Dec stays clicked=4 confirmed=1. A correct Sydney 18 Dec rebuild yields national clicked=3 confirmed=2.",
    ],
    diagnose: {
      question: "The late A202 confirmation arrived at 14:18 UTC. The job still cuts days on the UTC date and keeps occurred times after 13:40 UTC. What 18 Dec pair does that broken late pass keep?",
      choices: [
        "3 clicked and 2 confirmed, because ingest time still places A202 on 18 Dec.",
        "3 clicked and 1 confirmed, because A204 belongs to 19 Dec in Sydney only.",
        "4 clicked and 1 confirmed, because UTC dates keep A204 and the watermark drops A202.",
      ],
      correct: 2,
      hints: [
        "List the occurred UTC dates first. Which click has UTC date 18 Dec but Sydney local date 19 Dec?",
        "Compare 12:45Z with the 13:40Z watermark. Then ask whether A201 is the only confirmation the broken filter still accepts.",
      ],
      reasons: [
        "Ingest time can find the late A202 row, and Sydney local time does keep that confirmation on 18 Dec. The broken job does neither step, so it cannot publish 3 and 2. A204 would also have to leave the 18 Dec denominator.",
        "Moving A204 to Sydney 19 Dec repairs the day boundary and would make clicked=3. The occurred-time watermark still drops the A202 confirmation at 12:45Z, so confirmed stays 1. The published log shows clicked=4, not 3.",
        "All six occurred timestamps fall on UTC date 18 Dec, so A204 stays in the clicked count and the denominator is 4. The watermark then rejects 12:45Z, so only A201 remains confirmed. The pair is 4 and 1.",
      ],
      explanation: "At 14:05 UTC the job published UTC date 18 Dec, so A201, A202, A203 and A204 made clicked=4. Only A201 had confirmed by then, so confirmed=1. The later A202 confirmation occurred at 12:45 UTC and arrived at 14:18 UTC. The watermark keeps occurred times after 13:40 UTC, so 12:45 UTC is dropped and the late pass keeps 4 and 1. A204 is 00:15 on 19 Dec in Sydney, so a correct local-day cut would already have excluded it. After that cut and the late rebuild, 18 Dec is 3 clicked and 2 confirmed.",
    },
    repair: {
      question: "Do not rebuild the whole warehouse. Keep both timestamps. Recompute only city-days touched by rows ingested after 14:05 UTC, inside a two-day lookback. Which repair publishes the 18 Dec national pair?",
      choices: [
        "Move the watermark to 13:40Z occurred time and ignore A202 because 12:45Z is earlier.",
        "Read new rows by ingest time, convert each city with its own offset, backfill Sydney 18 Dec.",
        "Add 11 hours to Brisbane and Sydney so both cities close on the same local midnight.",
      ],
      correct: 1,
      hints: [
        "A row can be old by occurred time and new by ingest time. Which clock should decide that the 14:18Z file is unseen?",
        "After you accept the late row, convert A202 and A204 with UTC+11. Which city-day actually changes on 18 Dec?",
      ],
      reasons: [
        "That is the broken watermark. A202 confirmed at 12:45Z, which is earlier than 13:40Z, so the confirmation never returns. Sydney 18 Dec would stay at 1 click and 0 confirmations, and the national pair would stay wrong.",
        "Ingest time after 14:05Z accepts the A202 confirmation. Sydney UTC+11 keeps A202 on 18 Dec and moves A204 to 19 Dec. Brisbane UTC+10 keeps A201 and A203 on 18 Dec. Rebuilding Sydney 18 Dec yields national 3 clicked and 2 confirmed.",
        "A shared UTC+11 offset makes Brisbane midnight one hour too early. A203 occurred at 13:40Z, which is 23:40 on 18 Dec in Brisbane and 00:40 on 19 Dec if you add 11 hours. A203 would leave the Brisbane 18 Dec count.",
      ],
      explanation: "Treat the 14:18 UTC file as new because its ingest time is after 14:05 UTC, even though A202 confirmed at 12:45 UTC. Convert A202 with Sydney UTC+11, so both the click and the late confirmation fall on 18 Dec. Convert A204 with the same Sydney offset: 13:15 UTC becomes 00:15 on 19 Dec, so A204 leaves the 18 Dec denominator. Brisbane stays on UTC+10, so A201 and A203 remain 18 Dec. Rebuild only Sydney 18 Dec inside the two-day lookback. Distinct counts become Brisbane 2 and 1, Sydney 1 and 1, national 3 clicked and 2 confirmed.",
    },
    patch: `-- SQLite fixture for December only. Use named time zones across seasons.
-- watermark_ingest = 2026-12-18 14:05:00
SELECT DISTINCT city,
  date(occurred_utc,
    CASE city WHEN 'Brisbane' THEN '+10 hours'
              WHEN 'Sydney' THEN '+11 hours' END) AS local_day
FROM events
WHERE ingested_utc > '2026-12-18 14:05:00'
  AND date(occurred_utc,
        CASE city WHEN 'Brisbane' THEN '+10 hours'
                  WHEN 'Sydney' THEN '+11 hours' END)
      >= date('2026-12-18', '-2 days');
-- result row: Sydney, 2026-12-18
-- rebuild that city-day from raw events with the same offsets`,
    verify: "Load the five events ingested by 14:05 UTC: A201 click and confirm, A202 click, A203 click, A204 click. Run the 14:05 UTC cut with city offsets and distinct application ids. Expect Brisbane 18 Dec clicked=2 confirmed=1, Sydney 18 Dec clicked=1 confirmed=0, Sydney 19 Dec clicked=1 confirmed=0. Insert the A202 confirmation with ingested_utc 14:18Z. Apply the patch, rebuild Sydney 18 Dec, and expect Sydney 1 and 1, national 18 Dec clicked=3 confirmed=2. Replay the same late row and expect 3 and 2 again. The unrepaired UTC-day job must still show clicked=4 confirmed=1 after the late filter.",
    stretch: "After daylight saving ends, Sydney uses UTC+10, the same offset as Brisbane. Keep the same six occurred timestamps. A204 at 13:15Z then becomes 23:15 on 18 Dec in Sydney. Recompute 18 Dec with +10 hours for both cities. A202 still belongs to 18 Dec.",
    rubric: "With Sydney on UTC+10, A204 local time is 18 Dec 23:15. National 18 Dec clicked becomes 4: A201, A202, A203 and A204. Confirmed stays 2: A201 and A202. Sydney 19 Dec clicked becomes 0. A hard-coded +11 hours for Sydney fails this check.",
  },
  {
    title: "Reconcile a missing partition and a replayed day",
    brief: "The 18 Dec national grain is now distinct applications on city local days: Brisbane clicked 2 confirmed 1, Sydney clicked 1 confirmed 1. A partition is one stored slice, here one city and one local day. A replay can publish a slice twice. Check the city names and dates before trusting a total. Reconciliation means comparing the published warehouse rows with a fresh distinct count from raw events. SUM of partition counts can look plausible on one measure and still be wrong. Fail the publish if a required city-day is absent.",
    evidence: `raw 18 Dec Brisbane: A201 click+confirm, A203 click -> clicked 2 confirmed 1
raw 18 Dec Sydney: A202 click+confirm -> clicked 1 confirmed 1
funnel_daily R41 Brisbane 2026-12-18 clicked=2 confirmed=1
funnel_daily R42 Brisbane 2026-12-18 clicked=2 confirmed=1
funnel_daily: no Sydney 2026-12-18 row
dashboard SQL: SELECT SUM(clicked), SUM(confirmed) WHERE local_day=2026-12-18`,
    outcome: `dashboard output: clicked=4 confirmed=2
hand count distinct apps: clicked 3 confirmed 2`,
    flow: ["List stored parts", "Sum city-day rows", "Match raw app ids"],
    trace: [
      "funnel_daily holds R41 and R42, both Brisbane 2026-12-18 with clicked=2 confirmed=1. No Sydney 2026-12-18 row is present, even though raw events contain A202.",
      "SUM walks both Brisbane rows and finds no Sydney row. Clicked becomes 2 + 2 = 4. Confirmed becomes 1 + 1 = 2. The dashboard prints clicked=4 confirmed=2.",
      "Raw distinct ids are A201, A203 and A202 for clicks, and A201 and A202 for confirmations. The hand count is clicked=3 confirmed=2. Confirmed 2 matched only because Brisbane 1 was doubled and Sydney 1 was missing.",
    ],
    diagnose: {
      question: "SUM reports clicked=4 and confirmed=2. A teammate says confirmed already matches the hand count of 2, so the day can ship. What is actually wrong with the 18 Dec warehouse rows?",
      choices: [
        "Brisbane was stored twice and Sydney is missing, so clicked 4 and confirmed 2 are not the city totals.",
        "Confirmed should also be 4, because the Brisbane replay copies A201 and the missing Sydney row.",
        "Clicked should be 2, because A203 never confirmed and must leave the clicked denominator.",
      ],
      correct: 0,
      hints: [
        "Write the two Brisbane rows and the absent Sydney row on paper. Add clicked first, then confirmed.",
        "Confirmed 2 can be true for the wrong reasons. Which raw confirmation is absent from the warehouse, and which Brisbane confirmation was added twice?",
      ],
      reasons: [
        "R41 and R42 repeat Brisbane 2 and 1, so SUM clicked is 4. Sydney A202 is missing, so the warehouse never stored that city-day. Confirmed 2 equals 1 + 1 from the two Brisbane copies, while the true confirmed ids are A201 and A202.",
        "A missing Sydney row cannot add a second confirmed count, and the replay copies the stored Brisbane measures, not four confirmation ids. The dashboard confirmed value is 2, not 4. Raising confirmed to 4 would hide the missing A202 row.",
        "A203 clicked and did not confirm, so A203 belongs in the clicked denominator and not in confirmed. Dropping A203 would publish clicked=2 and would also disagree with the raw Brisbane count of 2 clicks before any replay.",
      ],
      explanation: "The warehouse holds two Brisbane rows for 18 Dec, each with clicked 2 and confirmed 1, and it holds no Sydney row. SUM adds 2 + 2 = 4 clicked and 1 + 1 = 2 confirmed. Confirmed 2 matches the hand count only by coincidence: Brisbane contributes 1 twice, and Sydney confirmed 1 is absent. Clicked 4 cannot match the raw ids A201, A203 and A202. A missing partition is not a zero, and a replayed partition is not a second city. The true 18 Dec pair is 3 clicked and 2 confirmed.",
    },
    repair: {
      question: "Publishing must fail if a required city-day is missing. A replay must replace the same city-day rather than insert a second row. Reconcile distinct application ids from raw events. Which repair can ship 18 Dec?",
      choices: [
        "Keep the SUM and add a confirmed-only check, because confirmed 2 already matches A201 and A202.",
        "Average the two Brisbane rows into one and publish Sydney as zero until the next nightly run.",
        "Keep one row per city and day, backfill Sydney from raw events, then compare distinct application ids.",
      ],
      correct: 2,
      hints: [
        "A check that only reads confirmed=2 cannot see the doubled Brisbane clicks or the missing Sydney row.",
        "Sydney raw events already contain A202. Ask whether a missing partition should become zero, or should be rebuilt from those raw rows.",
      ],
      reasons: [
        "Confirmed 2 is the coincidence already in the log. Brisbane confirmed 1 was stored twice, and Sydney confirmed 1 was never stored. A confirmed-only check would ship clicked=4. The counterexample is this exact dashboard output.",
        "Averaging R41 and R42 recovers Brisbane 2 and 1, which is useful, but publishing Sydney as zero treats a missing partition as a real empty day. Raw events still contain A202, so Sydney 18 Dec is 1 and 1, not 0 and 0.",
        "One Brisbane row restores clicked=2 confirmed=1. Backfilling Sydney from A202 restores 1 and 1. Distinct raw ids then reconcile to national 3 and 2. A later Brisbane replay replaces the same key and cannot create R42 again.",
      ],
      explanation: "Replace each city-day as one row keyed by city and local day. Delete both Brisbane copies, then insert Brisbane 18 Dec once from raw events: A201 and A203 clicked, A201 confirmed, so 2 and 1. Backfill the missing Sydney 18 Dec row from raw events: A202 clicked and confirmed, so 1 and 1. Reconcile distinct application ids, not summed partition counts. National 18 Dec becomes 3 clicked and 2 confirmed. Replaying Brisbane again must still leave one Brisbane row, and a missing Sydney partition must fail the publish instead of summing as zero.",
    },
    patch: `-- SQLite example. Replace each city inside the same transaction.
BEGIN;
DELETE FROM funnel_daily
WHERE city = 'Brisbane' AND local_day = '2026-12-18';
INSERT INTO funnel_daily(city, local_day, clicked, confirmed)
SELECT 'Brisbane', '2026-12-18',
  COUNT(DISTINCT CASE WHEN kind = 'click' THEN app_id END),
  COUNT(DISTINCT CASE WHEN kind = 'confirm' THEN app_id END)
FROM events
WHERE city = 'Brisbane'
  AND date(occurred_utc, '+10 hours') = '2026-12-18';
-- repeat DELETE and INSERT for Sydney with '+11 hours'
-- Before COMMIT verify both raw slices arrived and totals match.
-- ROLLBACK on missing input, even if COUNT returned zero.
-- After deduplication enforce UNIQUE(city, local_day).`,
    verify: "Load raw events A201 Brisbane click and confirm, A203 Brisbane click, and A202 Sydney click and confirm. Load funnel_daily with R41 and R42 and no Sydney row. Run the dashboard SUM and expect clicked=4 confirmed=2. Run reconciliation against raw distinct ids and expect a fail, because 4 <> 3 and Sydney is absent. Apply the Brisbane replace, backfill Sydney with +11 hours, and expect one row per city: Brisbane 2 and 1, Sydney 1 and 1, national 3 and 2. Replay the Brisbane replace and expect national 3 and 2 again, with exactly two funnel_daily rows for 18 Dec.",
    stretch: "The A202 confirmation is also present in the 19 Dec ingest file, with the same application id and occurred time on Sydney 18 Dec. A file-level distinct count would see A202 once in the 18 Dec file and once in the 19 Dec file. Reconcile distinct application ids across both files before you add confirmed counts.",
    rubric: "Distinct A202 confirmations across the two ingest files equal 1, not 2. Sydney 18 Dec confirmed stays 1. National 18 Dec stays clicked=3 confirmed=2. A SUM of per-file distinct confirmed counts fails, because it reports confirmed=3.",
  },
] as const;

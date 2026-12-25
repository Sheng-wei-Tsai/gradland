import type { SkillContent } from '../skill-content';

export const dataLessons: Record<string, SkillContent> = {
  'sql-advanced': {
    realWorld: 'A Brisbane shop sees an extra refund after a file replay. Keep the raw rows so you can show where the discrepancy started.',
    takeaways: [
      'Check for conflicting values before choosing one copy.',
      'Give tied rows a stable order.',
      'Compare totals on both sides of a join.',
    ],
    topics: [
      {
        id: 'find-conflicts',
        text: 'Separate repeats from conflicting amounts',
        detail: 'In SQLite, count copies and distinct amounts for each event. Two copies with different amounts need investigation. COUNT(cents) also exposes missing amounts that DISTINCT would ignore.',
        example: `SELECT event_id, COUNT(*) AS copies
FROM raw
GROUP BY event_id
HAVING COUNT(DISTINCT cents) > 1
    OR COUNT(cents) < COUNT(*);`,
      },
      {
        id: 'rank-copies',
        text: 'Choose a repeat deterministically',
        detail: 'After checking all business fields agree, use a common table expression to rank copies. A unique ingestion sequence breaks ties when timestamps match.',
        example: `WITH ranked AS (
  SELECT event_id, cents,
    ROW_NUMBER() OVER (
      PARTITION BY event_id ORDER BY loaded_at, ingest_id
    ) AS rn
  FROM raw
)
SELECT event_id, cents FROM ranked WHERE rn = 1;`,
      },
      {
        id: 'inspect-join',
        text: 'Trace a multiplied refund',
        detail: 'Joining two line items to one refund by order ID repeats the refund. Aggregate each side to one row per order first. Inspect the SQLite plan to see how it finds matches.',
        example: `-- Two lines × one refund would count −500 twice.
EXPLAIN QUERY PLAN
SELECT s.order_id, s.gross + COALESCE(r.refund, 0)
FROM sales_by_order s
LEFT JOIN refunds_by_order r ON r.order_id = s.order_id;`,
      },
      {
        id: 'worked-practice',
        text: 'Worked practice · Separate copies from conflicting refunds',
        detail: 'A replayed till file can copy a row or change the amount. Count copies and distinct cents before you drop anything. Keep the raw table.',
        example: `Task
The raw refund feed was loaded twice. Produce one row per event_id only when every copy agrees. Stop if amounts conflict.

Sample input
event_id | cents | ingest_id
R1       | -500  | 1
R1       | -500  | 2
R2       | -200  | 3
R2       | -250  | 4
R3       | -100  | 5

Worked solution
-- conflicts or missing amounts
SELECT event_id, COUNT(*) AS copies
FROM raw
GROUP BY event_id
HAVING COUNT(DISTINCT cents) > 1
    OR COUNT(cents) < COUNT(*);
-- R2 appears here. Stop the load.

-- after conflicts are resolved, keep the first ingest
WITH ranked AS (
  SELECT event_id, cents,
    ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingest_id) AS rn
  FROM raw
)
SELECT event_id, cents FROM ranked WHERE rn = 1;

Expected output
Conflict query: R2
If R2 is repaired to two copies of -200:
Deduped rows: R1 -500, R2 -200, R3 -100
Net refund cents: -800

Subtle failure
SELECT DISTINCT event_id, cents leaves both R2 rows because their amounts differ. Summing those rows counts R2 twice. SUM(DISTINCT cents) also fails when two different refunds have the same amount.

Check the fix
Run the conflict query on the fixture. Confirm R2 is listed. Repair R2, rerun, and assert three rows and net -800. Keep the raw table unchanged.

Portfolio artefact
refunds.csv, both queries, the conflict output, and the repaired total.

Trade-off
DISTINCT is short and silent about conflicts. The grouped check is longer and stops a bad publish. For money, stop.`,
      },
    ],
  },
  'python-data': {
    realWorld: 'The till exports numeric-looking identifiers and UTC timestamps. A spreadsheet can strip leading zeroes, and grouping by UTC can move a late sale to the wrong trading day.',
    takeaways: [
      'Declare identifier and money types at ingestion.',
      'Convert instants to the shop’s time zone before grouping.',
      'Reject ambiguous rows before writing the clean table.',
    ],
    topics: [
      {
        id: 'csv-types',
        text: 'Protect leading zeroes and integer cents',
        detail: 'Read identifiers as text and money as nullable integer cents. A missing amount should stop reconciliation before pandas silently skips it in a sum.',
        example: `import pandas as pd
df = pd.read_csv("till.csv", dtype={
    "order_id": "string", "event_id": "string", "cents": "Int64"
})
if df[["order_id", "event_id", "cents"]].isna().any().any():
    raise ValueError("Incomplete till row")`,
      },
      {
        id: 'local-day',
        text: 'Test a sale around midnight',
        detail: 'Require timestamps with an explicit offset in the source contract. Convert them to a common instant first, then derive the trading date for Brisbane.',
        example: `utc = pd.to_datetime(df["occurred_at"], utc=True, errors="raise")
df["sale_day"] = utc.dt.tz_convert("Australia/Brisbane").dt.date
# 2026-07-01T14:05:00Z → 2 July, 00:05 in Brisbane`,
      },
      {
        id: 'safe-repeats',
        text: 'Check the payload behind each ID',
        detail: 'Drop exact business duplicates while ignoring file metadata. If an ID still repeats, preserve the source file for investigation and stop the load.',
        example: `cols = ["event_id", "order_id", "occurred_at", "cents"]
clean = df.drop_duplicates(subset=cols)
if clean["event_id"].duplicated().any():
    raise ValueError("Conflicting event versions")
print(clean.groupby("sale_day")["cents"].sum())`,
      },
    ],
  },
  'data-modeling': {
    realWorld: 'A customer buys two items and returns part of the order tomorrow. Finance needs daily movements and a lifetime order total from the same data.',
    takeaways: [
      'State what one row means before picking its key.',
      'Keep refunds visible as separate events.',
      'Use dated dimension versions when history matters.',
    ],
    topics: [
      {
        id: 'event-grain',
        text: 'Choose the grain of a fact table',
        detail: 'The grain is the meaning of one row. A primary key on order_id would prevent an order from having several financial movements.',
        example: `CREATE TABLE fact_event (
  event_id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL,
  sale_day DATE NOT NULL,
  cents INTEGER NOT NULL
);`,
      },
      {
        id: 'signed-flow',
        text: 'Define gross, refunded and net amounts',
        detail: 'In this fixture, positive amounts are sales and negative amounts are refunds. Show refunds as a positive magnitude for the chart. Add an explicit type if discounts or fees enter the feed.',
        example: `SELECT sale_day,
  SUM(CASE WHEN cents > 0 THEN cents ELSE 0 END) AS gross,
  SUM(CASE WHEN cents < 0 THEN -cents ELSE 0 END) AS refunded,
  SUM(cents) AS net
FROM fact_event GROUP BY sale_day;`,
      },
      {
        id: 'store-history',
        text: 'Keep a store’s old region',
        detail: 'A Type 2 dimension retains a dated row for each region assignment. Use an exclusive end date and test that every event matches exactly one version.',
        example: `Store BNE1 | North | 2026-01-01 ≤ day < 2026-07-01
Store BNE1 | East  | 2026-07-01 ≤ day < 9999-12-31
A 1 July sale belongs to East. Overlapping ranges would count it twice.`,
      },
    ],
  },
  airflow: {
    realWorld: 'The overnight run writes its rows, then loses its connection before recording success. The scheduler may run the same task again.',
    takeaways: [
      'Base each run on its scheduled interval.',
      'Pass small references between tasks.',
      'Test a retry after a successful write.',
    ],
    topics: [
      {
        id: 'task-order',
        text: 'Draw dependencies before scheduling',
        detail: 'Each arrow means the next task depends on successful upstream work under the default success rule. Keep publication downstream of validation so a bad file cannot replace a good report.',
        example: `# Airflow task dependencies
extract >> stage >> build_models >> check_totals >> publish
# XCom payload from extract
{"path": "raw/day=2026-07-02/till.csv", "rows": 2}`,
      },
      {
        id: 'run-window',
        text: 'Replay the intended trading day',
        detail: 'Use a daily data interval aligned to Brisbane midnight. Reading today’s date inside the task would point a backfill at the wrong file.',
        example: `# Inside an Airflow task with a data interval
day = data_interval_start.in_timezone("Australia/Brisbane").date()
path = f"raw/day={day}/till.csv"
# Replaying 2 July on 5 July still reads day=2026-07-02.`,
      },
      {
        id: 'atomic-retry',
        text: 'Replace one day atomically',
        detail: 'In a local SQLite exercise, bind the same date to both statements and use a transaction. Validate the staged day is complete before deletion and roll back on failure.',
        example: `with conn:
    conn.execute("DELETE FROM fact_event WHERE sale_day = ?", (day,))
    conn.execute("""
        INSERT INTO fact_event (event_id, order_id, sale_day, cents)
        SELECT event_id, order_id, sale_day, cents
        FROM checked_stage WHERE sale_day = ?
    """, (day,))`,
      },
      {
        id: 'worked-practice',
        text: 'Worked practice · Rerun a day and accept a late row',
        detail: 'Use the scheduled trading day, not today. A late refund that occurred on 2 July can arrive on 5 July. Recompute that day from raw arrivals. Airflow 3 default cron timetables can make data_interval_start equal the trigger time; if you need a full-day window, use a data-interval timetable. Source: Airflow Dag Runs docs.',
        example: `Task
Publish net cents for 2 July. The overnight run writes the day, then crashes before recording success. A late refund for 2 July arrives on 5 July. Rerunning must not double the day.

Sample input
2 July on-time: S1 +1000, S2 +500
5 July late arrival: R9 -200 with sale_day 2026-07-02
fact_event after first successful load: 1500

Worked solution
Bind the task to the run’s data interval, converted to Australia/Brisbane.
Replace that sale_day in one transaction:
  DELETE FROM fact_event WHERE sale_day = '2026-07-02';
  INSERT ... SELECT ... FROM checked_stage WHERE sale_day = '2026-07-02';
Include the late R9 in checked_stage for that day. A watermark that keeps only occurred_at > last_success drops R9.

Expected output
After first load: 1500
After late file and rebuild: 1300
After a second identical rebuild: 1300
Row count for 2 July: 3

Subtle failure
The retry INSERTs without deleting the day. The crash recovery doubles S1 and S2. Net becomes 3000, then 2800 after the late refund is appended again.

Check the fix
Run the day twice on the same fixture. Assert 1500 then, after the late row, 1300 twice. Confirm a 1 July total is untouched.

Portfolio artefact
The fixture files named by sale_day, the transaction SQL, and the three published totals.

Trade-off
Appending is cheap and unsafe to retry. Delete-and-replace costs a rewrite of one day and makes the rerun idempotent. For a daily till, rewrite the day.`,
      },
    ],
  },
  dbt: {
    realWorld: 'An analyst wants to trace a daily total to the till export. A small dbt project can expose each transformation and the checks that protect it.',
    takeaways: [
      'Declare the source once and link downstream models with ref.',
      'Test uniqueness and missing keys separately.',
      'Reconcile against an independent expected result.',
    ],
    topics: [
      {
        id: 'source-chain',
        text: 'Trace three models',
        detail: 'Declare the landed table in a source YAML file. Use staging for source-specific names, a fact model for validated events and a reporting model for daily totals.',
        example: `-- models/stg_till.sql
select event_id, order_id, sale_day, cents
from {{ source('retail', 'till') }}

-- models/daily_net.sql, after building fact_event from stg_till
select sale_day, sum(cents) as net_cents
from {{ ref('fact_event') }}
group by sale_day`,
      },
      {
        id: 'test-keys',
        text: 'Break a key deliberately',
        detail: 'Insert a second copy into a test version of the fact model. Check which test fails, then repeat with a single missing key and explain the difference.',
        example: `# models/schema.yml
version: 2
models:
  - name: fact_event
    columns:
      - name: event_id
        data_tests: [unique, not_null]`,
      },
      {
        id: 'test-balance',
        text: 'Catch missing days as well as wrong totals',
        detail: 'A singular dbt test returns failing rows. Seed expected_daily with hand-calculated results so the test can catch a day that disappeared entirely.',
        example: `-- tests/reconcile.sql (DuckDB)
select e.sale_day, a.sale_day, e.net_cents, a.net_cents
from {{ ref('expected_daily') }} e
full outer join {{ ref('daily_net') }} a using (sale_day)
where e.sale_day is null or a.sale_day is null
   or e.net_cents is distinct from a.net_cents`,
      },
      {
        id: 'worked-practice',
        text: 'Worked practice · Fail a duplicated event_id',
        detail: 'dbt data tests return failing rows. unique and not_null on event_id catch copies and missing keys. A singular reconcile test catches a missing day. Source: dbt data tests docs.',
        example: `Task
fact_event must have a unique, non-null event_id. daily_net must match a hand-built expected_daily, including days that disappeared.

Sample input
fact_event
E1  2026-07-02  1000
E1  2026-07-02  1000
E2  2026-07-02   500
expected_daily
2026-07-02  1500
2026-07-03  -200

Worked solution
# schema.yml
models:
  - name: fact_event
    columns:
      - name: event_id
        data_tests: [unique, not_null]

-- tests/reconcile.sql returns failing days
A unique test selects event_id values with count > 1. not_null selects null keys.
The singular test full-outer-joins expected_daily to daily_net.

Expected output
unique fails on E1 (2 copies).
After dropping the copy, unique and not_null pass.
If daily_net has only 2 July, reconcile fails on 3 July even if 2 July totals match.

Subtle failure
A test sums daily_net and compares the grand total to 1300. If 2 July is undercounted at 1300 and 3 July is missing, the total still matches 1500 − 200 = 1300. The dashboard loses a refund day and the test stays green.

Check the fix
Insert the duplicate, run the unique query, see E1. Remove it. Delete 3 July from daily_net, run reconcile, see 3 July. Restore the day and confirm zero failing rows.

Portfolio artefact
schema.yml, reconcile.sql, the failing query output, and the green rerun.

Trade-off
A grand-total check is easy to write and misses offsetting gaps. Per-day reconcile is stricter and needs a trusted expected seed.`,
      },
    ],
  },
  'cloud-storage': {
    realWorld: 'A store sends a corrected file under yesterday’s filename. Keeping both deliveries lets you explain why a published total changed.',
    takeaways: [
      'Use a distinct object key for each delivery.',
      'Check values after converting file formats.',
      'Measure which files a query actually scans.',
    ],
    topics: [
      {
        id: 'archive-key',
        text: 'Separate raw deliveries from approved files',
        detail: 'Use a batch identifier in each private archive key. Keep a manifest recording which batch passed validation so a wildcard read cannot combine both revisions.',
        example: `raw/day=2026-07-02/batch=01/till.csv
raw/day=2026-07-02/batch=02/till.csv
manifest: day=2026-07-02, approved_batch=02, net_cents=-500`,
      },
      {
        id: 'parquet-roundtrip',
        text: 'Verify a Parquet round trip',
        detail: 'Parquet stores typed columns. Write a sample with pandas and a Parquet engine such as PyArrow, then compare types and values after reading it back.',
        example: `sample = clean[["event_id", "cents"]].reset_index(drop=True)
sample.to_parquet("events.parquet", index=False)
restored = pd.read_parquet("events.parquet")
pd.testing.assert_frame_equal(sample, restored)`,
      },
      {
        id: 'partition-scan',
        text: 'Read one partition with DuckDB',
        detail: 'Put one approved Parquet file in each day folder. Compare the scan in the plan below with the same query without the date filter. A separate folder for every order would create many tiny files.',
        example: `EXPLAIN ANALYZE
SELECT SUM(cents)
FROM read_parquet('approved/day=*/*.parquet', hive_partitioning=true)
WHERE day = DATE '2026-07-02';`,
      },
    ],
  },
  'spark-basics': {
    realWorld: 'The retailer adds more stores. Before recommending a cluster, use local PySpark to see what work moves between partitions and compare the result with SQL.',
    takeaways: [
      'Inspect a plan before triggering a large computation.',
      'Check that joins preserve the expected row count.',
      'Time equivalent work and confirm the totals match.',
    ],
    topics: [
      {
        id: 'lazy-plan',
        text: 'Find the first action',
        detail: 'Reading Parquet and selecting columns defines a DataFrame plan. Calling show triggers computation of the requested output. Check which columns the scan needs.',
        example: `events = spark.read.parquet("approved/")
amounts = events.select("day", "cents")
amounts.explain("formatted")
amounts.show(5)`,
      },
      {
        id: 'shuffle-cost',
        text: 'Locate the shuffle',
        detail: 'Rows for one day can start in different partitions. Look for an Exchange in the physical plan and identify which key Spark uses to bring partial sums together.',
        example: `daily = amounts.groupBy("day").sum("cents")
daily.explain("formatted")
daily.orderBy("day").show()
# For 10,000 copies: 20,000,000 and -5,000,000 cents.`,
      },
      {
        id: 'join-size',
        text: 'Check a small lookup before broadcasting',
        detail: 'Add a store ID to each event and create a small lookup of current store names. A broadcast lets workers use a local copy, but duplicate lookup keys still multiply events.',
        example: `from pyspark.sql.functions import broadcast
duplicates = stores.groupBy("store_id").count().filter("count > 1")
assert duplicates.count() == 0
enriched = events.join(broadcast(stores), "store_id", "left")
assert enriched.count() == events.count()`,
      },
    ],
  },
  'cloud-warehouse': {
    realWorld: 'A finance analyst refreshes a dashboard each morning. A query for one day could read years of sales history if the report filters the wrong field.',
    takeaways: [
      'Partition around a recurring filter.',
      'Compare estimated bytes before executing queries.',
      'Expose only the fields needed for reporting.',
    ],
    topics: [
      {
        id: 'partition-date',
        text: 'Create a date-partitioned BigQuery table',
        detail: 'Use the local trading date derived during ingestion. Partitioning by arrival date instead would put late refunds in a different partition from the day being reconciled.',
        example: `CREATE TABLE retail.events (
  event_id STRING, sale_day DATE, cents INT64
)
PARTITION BY sale_day;`,
      },
      {
        id: 'dry-run',
        text: 'Estimate the cost of a date range',
        detail: 'In BigQuery, compare dry-run byte estimates with and without the filter on a populated table. Record both estimates, even if a small fixture shows no difference.',
        example: `SELECT SUM(cents) AS net_cents
FROM retail.events
WHERE sale_day >= DATE '2026-07-01'
  AND sale_day < DATE '2026-07-03';`,
      },
      {
        id: 'report-view',
        text: 'Limit a reporting interface',
        detail: 'Define a view containing only daily totals. For a restricted consumer, configure an authorised view and verify with a test identity that direct access to event IDs is denied.',
        example: `CREATE VIEW reporting.daily_net AS
SELECT sale_day, SUM(cents) AS net_cents
FROM retail.events
GROUP BY sale_day;`,
      },
    ],
  },
  'de-portfolio': {
    realWorld: 'A reviewer has five minutes to inspect your repository. Give them a small offline demo, a failure they can reproduce and a chart they can check by hand.',
    takeaways: [
      'Make the synthetic fixture reproducible without cloud credentials.',
      'Distinguish a missing feed from a genuine zero.',
      'Document a decision you changed after testing an AI suggestion.',
    ],
    topics: [
      {
        id: 'demo-contract',
        text: 'Write the first-run instructions',
        detail: 'Include pinned dependencies, sample inputs and a local build command. Try these example commands in a fresh checkout once you have implemented the script and tests.',
        example: `python -m pip install -r requirements.txt
python pipeline.py --input fixtures/replay.csv
python -m pytest -q
# Expected: 4 raw rows, 3 accepted events, 1500 net cents`,
      },
      {
        id: 'coverage-chart',
        text: 'Explain gaps on the dashboard',
        detail: 'Join a calendar of expected trading days to the delivery log. Show coverage alongside revenue so a missing file cannot look like a quiet shop.',
        example: `1 July   received   AUD 20.00
2 July   received   AUD −5.00
3 July   missing    unknown
Coverage 2/3 expected files. Partial net sales AUD 15.00.`,
      },
      {
        id: 'review-note',
        text: 'Turn a failed suggestion into interview evidence',
        detail: 'Keep a short review note beside the regression test. Explain the assumption, the row that disproved it and how the corrected rule changes the result.',
        example: `Proposal: sum distinct amounts to suppress repeated refunds.
Counterexample: two independent sales of 800 cents.
Observed: 1500 cents. Expected: 2300 cents.
Decision: validate repeated IDs, then count each event once.`,
      },
    ],
  },
};

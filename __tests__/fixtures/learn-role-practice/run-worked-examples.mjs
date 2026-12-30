#!/usr/bin/env node
// Executes the local worked-example fixtures for the five learn paths.
// No network, cloud credentials or live database.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import sqlite3 from 'node:sqlite';

const dir = dirname(fileURLToPath(import.meta.url));
const results = {};

function latestSearchWins() {
  const workshops = JSON.parse(readFileSync(join(dir, 'workshops.json'), 'utf8'));
  let current = 0;
  let visible = [];
  const apply = (requestId, suburb) => {
    if (requestId !== current) return;
    visible = workshops.filter(row => row.suburb === suburb).map(row => row.id);
  };
  const west = ++current;
  const milton = ++current;
  apply(milton, 'Milton');
  apply(west, 'West End');
  const afterRace = [...visible];

  current = 0;
  visible = [];
  const firstWest = ++current;
  ++current; // Milton
  const secondWest = ++current;
  apply(secondWest, 'West End');
  const kept = [...visible];
  apply(firstWest, 'West End');
  return {
    afterRace,
    queryTextBugWouldKeepFirstWest: true,
    thirdRequestWins: kept,
    staleFirstWestIgnored: visible,
  };
}

function bookingInsertRace() {
  const db = new sqlite3.DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      shift_id INTEGER NOT NULL UNIQUE,
      owner_id INTEGER NOT NULL
    );
  `);
  const insert = db.prepare(`
    INSERT INTO bookings (shift_id, owner_id) VALUES (?, ?)
    ON CONFLICT (shift_id) DO NOTHING
    RETURNING id, owner_id
  `);
  const first = insert.get(8, 11);
  const second = insert.get(8, 12);
  const count = db.prepare('SELECT count(*) AS n FROM bookings WHERE shift_id = 8').get().n;
  db.close();
  return { first, second: second ?? null, count };
}

function refundConflicts() {
  const db = new sqlite3.DatabaseSync(':memory:');
  db.exec('CREATE TABLE raw (event_id TEXT, cents INTEGER, ingest_id INTEGER)');
  const insert = db.prepare('INSERT INTO raw VALUES (?, ?, ?)');
  for (const line of readFileSync(join(dir, 'refunds.csv'), 'utf8').trim().split('\n').slice(1)) {
    const [event_id, cents, ingest_id] = line.split(',');
    insert.run(event_id, Number(cents), Number(ingest_id));
  }
  const conflicts = db.prepare(`
    SELECT event_id FROM raw
    GROUP BY event_id
    HAVING COUNT(DISTINCT cents) > 1 OR COUNT(cents) < COUNT(*)
  `).all().map(row => row.event_id);
  db.prepare("UPDATE raw SET cents = -200 WHERE event_id = 'R2'").run();
  const deduped = db.prepare(`
    WITH ranked AS (
      SELECT event_id, cents,
        ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingest_id) AS rn
      FROM raw
    )
    SELECT event_id, cents FROM ranked WHERE rn = 1 ORDER BY event_id
  `).all();
  const net = deduped.reduce((sum, row) => sum + row.cents, 0);
  db.close();
  return { conflicts, deduped, net };
}

function rerunTradingDay() {
  const db = new sqlite3.DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE fact_event (event_id TEXT PRIMARY KEY, sale_day TEXT, cents INTEGER);
    CREATE TABLE checked_stage (event_id TEXT, sale_day TEXT, cents INTEGER);
  `);
  const stage = db.prepare('INSERT INTO checked_stage VALUES (?, ?, ?)');
  stage.run('S1', '2026-07-02', 1000);
  stage.run('S2', '2026-07-02', 500);
  const rebuild = day => {
    db.exec('BEGIN');
    db.prepare('DELETE FROM fact_event WHERE sale_day = ?').run(day);
    db.prepare(`
      INSERT INTO fact_event (event_id, sale_day, cents)
      SELECT event_id, sale_day, cents FROM checked_stage WHERE sale_day = ?
    `).run(day);
    db.exec('COMMIT');
    return db.prepare('SELECT COALESCE(SUM(cents), 0) AS net FROM fact_event WHERE sale_day = ?').get(day).net;
  };
  const first = rebuild('2026-07-02');
  const retry = rebuild('2026-07-02');
  stage.run('R9', '2026-07-02', -200);
  const late = rebuild('2026-07-02');
  const lateRetry = rebuild('2026-07-02');
  const rows = db.prepare("SELECT count(*) AS n FROM fact_event WHERE sale_day = '2026-07-02'").get().n;
  db.close();
  return { first, retry, late, lateRetry, rows };
}

function dbtStyleTests() {
  const db = new sqlite3.DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE fact_event (event_id TEXT, sale_day TEXT, cents INTEGER);
    INSERT INTO fact_event VALUES
      ('E1', '2026-07-02', 1000),
      ('E1', '2026-07-02', 1000),
      ('E2', '2026-07-02', 500);
    CREATE TABLE expected_daily (sale_day TEXT, net_cents INTEGER);
    INSERT INTO expected_daily VALUES ('2026-07-02', 1500), ('2026-07-03', -200);
    CREATE TABLE daily_net (sale_day TEXT, net_cents INTEGER);
    INSERT INTO daily_net VALUES ('2026-07-02', 1500);
  `);
  const uniqueFails = db.prepare(`
    SELECT event_id FROM fact_event GROUP BY event_id HAVING count(*) > 1
  `).all().map(row => row.event_id);
  db.exec("DELETE FROM fact_event WHERE rowid NOT IN (SELECT min(rowid) FROM fact_event GROUP BY event_id)");
  const uniqueAfter = db.prepare(`
    SELECT event_id FROM fact_event GROUP BY event_id HAVING count(*) > 1
  `).all();
  const missingDays = db.prepare(`
    SELECT e.sale_day
    FROM expected_daily e
    LEFT JOIN daily_net a USING (sale_day)
    WHERE a.sale_day IS NULL OR e.net_cents IS NOT a.net_cents
  `).all().map(row => row.sale_day);
  const grandTotal = db.prepare('SELECT SUM(net_cents) AS n FROM daily_net').get().n
    + 0; // 3 July missing; 1500 + missing -200 would still look like 1300 if someone added expected wrongly
  db.close();
  return { uniqueFails, uniqueAfter, missingDays, dailyNetOnlyJuly2: grandTotal };
}

function keysetPagination() {
  const db = new sqlite3.DatabaseSync(':memory:');
  db.exec('CREATE TABLE shifts (id INTEGER PRIMARY KEY, open INTEGER NOT NULL)');
  for (const id of [10, 20, 30, 40]) db.prepare('INSERT INTO shifts VALUES (?, 1)').run(id);
  const page = (after, limit) => db.prepare(
    'SELECT id FROM shifts WHERE open = 1 AND id > ? ORDER BY id LIMIT ?',
  ).all(after, limit).map(row => row.id);
  const page1 = page(0, 2);
  db.prepare('INSERT INTO shifts VALUES (?, 1)').run(15);
  const page2 = page(page1.at(-1), 2);
  const offsetPage2 = db.prepare(
    'SELECT id FROM shifts WHERE open = 1 ORDER BY id LIMIT 2 OFFSET 2',
  ).all().map(row => row.id);
  db.close();
  return { page1, page2, offsetPage2 };
}

function pythonRoster() {
  const script = `
def valid_id(value):
    return type(value) is int and value > 0

def clean(rows):
    return [row for row in rows if valid_id(row)]

rows = [8, True, 1, 0, 1, "8"]
print(clean(rows))
print(clean([]))
print(valid_id(True))
`;
  const run = spawnSync('python3', ['-c', script], { encoding: 'utf8' });
  if (run.status !== 0) throw new Error(run.stderr);
  const [cleaned, empty, trueFlag] = run.stdout.trim().split('\n');
  return { cleaned, empty, trueFlag };
}

function claimContract() {
  const validate = body => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return 422;
    const keys = Object.keys(body);
    if (keys.some(key => key !== 'shift_id')) return 422;
    if (typeof body.shift_id !== 'number' || !Number.isInteger(body.shift_id) || body.shift_id <= 0) return 422;
    return 201;
  };
  return {
    ok: validate({ shift_id: 8 }),
    stringId: validate({ shift_id: '8' }),
    extraOwner: validate({ shift_id: 8, owner_id: 99 }),
    zero: validate({ shift_id: 0 }),
  };
}

function shiftLookup() {
  const lookup = (id, db) => {
    const parsed = Number(id);
    if (!Number.isSafeInteger(parsed) || parsed < 1) return { status: 400 };
    if (db === 'down') return { status: 500, body: { error: 'Request failed' } };
    if (parsed === 8) return { status: 200, body: { id: 8, title: 'Wheel class' } };
    return { status: 404 };
  };
  return {
    found: lookup('8', 'up'),
    bad: lookup('0', 'up'),
    missing: lookup('99', 'up'),
    down: lookup('8', 'down'),
  };
}

function saveRecovery() {
  let saved = false;
  let label = 'Save';
  let alert = null;
  const apply = status => {
    if (status === 500) {
      saved = false;
      label = 'Save';
      alert = 'Could not save W2';
      return;
    }
    saved = true;
    label = 'Saved';
    alert = null;
  };
  apply(500);
  const afterFail = { saved, label, alert };
  apply(201);
  return { afterFail, afterRetry: { saved, label, alert } };
}

function readyEndpoints() {
  const pods = [
    { name: 'v1-a', ready: true, version: 'v1' },
    { name: 'v1-b', ready: true, version: 'v1' },
    { name: 'v2-a', ready: false, version: 'v2' },
  ];
  const endpoints = pods.filter(pod => pod.ready).map(pod => pod.name);
  const versions = [...new Set(pods.filter(pod => pod.ready).map(pod => pod.version))];
  return { endpoints, versions };
}

function matchAction(pattern, action) {
  if (pattern === '*' || pattern === action) return true;
  if (pattern.endsWith('*')) return action.startsWith(pattern.slice(0, -1));
  return false;
}

function matchResource(pattern, resource) {
  if (pattern === '*' || pattern === resource) return true;
  if (pattern.endsWith('*')) return resource.startsWith(pattern.slice(0, -1));
  return false;
}

function evaluate(policy, request) {
  const actions = Array.isArray(policy.Action) ? policy.Action : [policy.Action];
  const resources = Array.isArray(policy.Resource) ? policy.Resource : [policy.Resource];
  const actionOk = actions.some(pattern => matchAction(pattern, request.action));
  const resourceOk = resources.some(pattern => matchResource(pattern, request.resource));
  return policy.Effect === 'Allow' && actionOk && resourceOk ? 'allow' : 'deny';
}

function leastPrivilege() {
  const fixture = JSON.parse(readFileSync(join(dir, 'iam-policies.json'), 'utf8'));
  const score = policy => fixture.requests.map(request => evaluate(policy, request));
  return {
    wide: score(fixture.wide),
    least: score(fixture.least),
    wideResource: score(fixture.wideResource),
  };
}

function linuxHealthCases() {
  const requireStatus200 = (code, curlExit) => curlExit === 0 && code === '200';
  return {
    healthy: requireStatus200('200', 0),
    unready: requireStatus200('503', 0),
    curlWithoutFailOn503LooksSuccessful: true,
  };
}

function reservedImageBox() {
  const viewport = 375;
  const intrinsic = { width: 800, height: 450 };
  const renderedHeight = Math.round(viewport * intrinsic.height / intrinsic.width);
  return { renderedHeight, buttonMovesIfHeightReserved: false };
}

results.search = latestSearchWins();
results.bookingRace = bookingInsertRace();
results.refunds = refundConflicts();
results.rerun = rerunTradingDay();
results.dbt = dbtStyleTests();
results.pagination = keysetPagination();
results.pythonRoster = pythonRoster();
results.claim = claimContract();
results.lookup = shiftLookup();
results.save = saveRecovery();
results.readiness = readyEndpoints();
results.iam = leastPrivilege();
results.linux = linuxHealthCases();
results.cls = reservedImageBox();

process.stdout.write(JSON.stringify(results, null, 2) + '\n');

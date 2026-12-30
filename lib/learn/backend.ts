import type { SkillContent, RichTopic } from '../skill-content';

function topic(id: string, text: string, detail: string, example: string): RichTopic {
  return { id, text, detail, example };
}

export const backendLessons: Record<string, SkillContent> = {
  'python-basics': {
    realWorld: 'A roster export contains a mix of numbers and flags. Catch bad data before it becomes a shift someone can book.',
    takeaways: ['Keep validation independent of file access.', 'Test booleans alongside numbers.', 'Report malformed files separately from invalid rows.'],
    topics: [
      topic('roster-environment', 'Isolate the importer', 'Create a virtual environment in the project directory. Use its interpreter for tests so a global package cannot hide a missing dependency.',
        'python3 -m venv .venv\n.venv/bin/python -m unittest discover'),
      topic('valid-shift', 'Check an ID precisely', 'Python treats bool as a subclass of int. For a JSON input, require the exact integer type before comparing its value.',
        'def valid_id(value):\n    return type(value) is int and value > 0\n\nassert valid_id(8) and not valid_id(True)'),
      topic('load-roster', 'Read a complete file first', 'Parse the input before opening any output file. Keep a missing file distinct from a JSON syntax error so the operator knows what to repair.',
        'import json\nfrom pathlib import Path\ntry:\n    rows = json.loads(Path("roster.json").read_text(encoding="utf-8"))\nexcept json.JSONDecodeError as err:\n    raise SystemExit(f"Invalid JSON on line {err.lineno}")'),
      topic('fixture-test', 'Pin down the boundary', 'Keep input and expected output together in a small test. An empty roster should lead to a valid empty result.',
        'self.assertEqual(clean([]), [])\nself.assertEqual(clean([True, 1, 0, 1]), [1])'),
      topic('worked-practice', 'Worked practice · Reject a boolean shift ID',
        'Treat True as a bad ID even though bool is a subclass of int. Keep the fixture, the failing assertion and the cleaned list together.',
        `Task
Clean a roster export. Keep only positive integer shift IDs. A JSON true must not become shift 1.

Sample input
[8, true, 1, 0, 1, "8"]

Worked solution
def valid_id(value):
    return type(value) is int and value > 0

def clean(rows):
    return [row for row in rows if valid_id(row)]

Python docs: bool is a subclass of int, so isinstance(True, int) is True. Use type(value) is int.

Expected output
[8, 1, 1]
Rejected: true, 0, "8"

Subtle failure
A patch uses isinstance(value, int) and value > 0. True passes and the roster gains a fake shift 1.

Check the fix
assert clean([8, True, 1, 0, 1, "8"]) == [8, 1, 1]
assert clean([]) == []
assert valid_id(True) is False

Portfolio artefact
roster.json, clean.py, and a unittest that fails on the isinstance patch.

Trade-off
Coercing "8" to 8 would accept a spreadsheet export and hide type bugs. Rejecting strings is stricter and needs a separate import step. For a booking ID, reject first and convert only in a documented ingest.`),
    ],
  },
  'data-structures': {
    realWorld: 'A coordinator wants a waitlist in arrival order and a quick way to see whether someone has already joined.',
    takeaways: ['Choose a structure for the operation you repeat.', 'Track ordering separately from membership.', 'Include setup and memory in a performance comparison.'],
    topics: [
      topic('seen-ids', 'Preserve first occurrence', 'Scanning a growing list for every ID can take quadratic time. A set gives average constant-time membership and uses space for each distinct ID.',
        'seen, result = set(), []\nfor key in [8, 3, 8]:\n    if key not in seen:\n        seen.add(key)\n        result.append(key)\nassert result == [8, 3]'),
      topic('waitlist-queue', 'Serve the earliest arrival', 'A deque removes the first person without shifting every remaining element. Removing from the other end changes the fairness rule.',
        'from collections import deque\nqueue = deque(["A", "B"])\nqueue.append("C")\nassert queue.popleft() == "A"'),
      topic('next-shift', 'Find the next start time', 'Binary search finds the insertion point in a sorted list. A position equal to the length means every start has passed.',
        'from bisect import bisect_left\nstarts = [9, 12, 15]\ni = bisect_left(starts, 13)\nassert starts[i] == 15\nassert bisect_left(starts, 16) == len(starts)'),
    ],
  },
  fastapi: {
    realWorld: 'The same booking endpoint serves a browser and a mobile client. Both need a precise contract for bad input, conflicts and successful claims.',
    takeaways: ['Validate the request shape before doing work.', 'Supply identity through a dependency.', 'Document both successful and unsuccessful responses.'],
    topics: [
      topic('claim-schema', 'Define the allowed body', 'Use strict validation for shift IDs. Forbid extra fields so the client gets feedback if it tries to supply an owner.',
        'from pydantic import BaseModel, ConfigDict, Field\nclass Claim(BaseModel):\n    model_config = ConfigDict(extra="forbid")\n    shift_id: int = Field(strict=True, gt=0)'),
      topic('claim-dependency', 'Connect the route to a transaction', 'With an existing session verifier and synchronous storage helper, use a regular def route. Have try_claim return None when the insert conflicts.',
        '@app.post("/bookings", status_code=201)\ndef book(body: Claim, user=Depends(require_user)):\n    row = try_claim(body.shift_id, user.id)\n    if row is None:\n        raise HTTPException(409, "Shift taken")\n    return {"id": row.id}'),
      topic('contract-check', 'Test the public contract', 'Use an authenticated TestClient fixture. Compare validation failures with the schema in /openapi.json and verify the database remains empty.',
        'r = client.post("/bookings", json={"shift_id": "8"})\nassert r.status_code == 422\nassert count_bookings() == 0'),
      topic('durable-work', 'Decide what can wait', 'An in-process background task can disappear if the service stops. Save work that must survive a restart in the booking transaction.',
        'Optional timing log → background task\nRequired confirmation → pending database row'),
      topic('worked-practice', 'Worked practice · Validate a claim body',
        'Give the booking endpoint a strict contract. Extra fields and string IDs must fail before any insert. Source: FastAPI request body docs and Pydantic extra="forbid".',
        `Task
POST /bookings accepts {"shift_id": 8} from a signed-in crew member. Reject a string ID, a zero, and an owner field supplied by the client.

Sample input
A {"shift_id": 8}
B {"shift_id": "8"}
C {"shift_id": 8, "owner_id": 99}
D {"shift_id": 0}

Worked solution
from pydantic import BaseModel, ConfigDict, Field
class Claim(BaseModel):
    model_config = ConfigDict(extra="forbid")
    shift_id: int = Field(strict=True, gt=0)

FastAPI validates the body against Claim before the route runs. Identity comes from the session dependency, not from the JSON.

Expected output
A → 201 {"id": 42} if the shift is free
B → 422, bookings table unchanged
C → 422 extra_forbidden, bookings table unchanged
D → 422, bookings table unchanged

Subtle failure
Without strict=True, Pydantic may coerce "8" to 8. The mobile client then ships a string ID and the bug stays hidden until a different client sends "08".

Check the fix
Start with an empty test database. POST B, C and D with TestClient. Assert 422 and zero bookings after each rejection. Then POST A and check for 201 and one booking. Compare the error locations with /openapi.json.

Portfolio artefact
openapi snippet, four request fixtures, and a test log showing the empty table after the rejected calls.

Trade-off
Coercion is convenient for query strings. A JSON body from two clients should stay strict so a type mistake is visible. Query parameters can stay looser if you document the conversion.`),
    ],
  },
  'nodejs-express': {
    realWorld: 'An Express service displays available shifts. A bad URL, a missing shift and an unavailable database each need a different response.',
    takeaways: ['Apply shared middleware before routes.', 'Validate parameters before calling storage.', 'Keep internal errors out of responses.'],
    topics: [
      topic('express-input', 'Bound the request body', 'Register the JSON parser before routes that consume JSON. Its size limit caps the body while a schema checks the fields.',
        'app.use(express.json({ limit: "8kb" }))'),
      topic('express-route', 'Handle an asynchronous lookup', 'Express 5 forwards rejected async handlers to error middleware. Here findPublicShift returns only public fields for an existing shift.',
        'app.get("/shifts/:id", async (req, res) => {\n  const id = Number(req.params.id)\n  if (!Number.isSafeInteger(id) || id < 1) return res.sendStatus(400)\n  const shift = await findPublicShift(id)\n  if (!shift) return res.sendStatus(404)\n  res.json(shift)\n})'),
      topic('express-errors', 'Finish with error middleware', 'Register a four-argument handler last. Preserve known parser errors and test how a rejected database call reaches the generic response.',
        'app.use((err, req, res, next) => {\n  if (res.headersSent) return next(err)\n  if (err.type === "entity.too.large") return res.sendStatus(413)\n  if (err.type === "entity.parse.failed") return res.sendStatus(400)\n  res.status(500).json({ error: "Request failed" })\n})'),
      topic('worked-practice', 'Worked practice · Separate 400, 404 and 500',
        'A junior API ticket: one shift lookup must tell a bad URL, a missing shift and a down database apart. Keep internal errors out of the body.',
        `Task
GET /shifts/:id returns a public shift. The frontend needs a different recovery for each failure.

Sample input
GET /shifts/8     → shift 8 exists
GET /shifts/0     → invalid
GET /shifts/99    → no row
GET /shifts/8     → database throws

Worked solution
Parse id with Number. Reject if it is not a safe integer >= 1 → 400.
Look up public fields only. Missing row → 404.
Catch storage errors in the last error middleware → 500 {"error":"Request failed"}.
Do not send the SQL message.

Expected output
8 → 200 {"id":8,"title":"Wheel class"}
0 → 400
99 → 404
database throw → 500 {"error":"Request failed"}

Subtle failure
The handler returns 404 for every falsy lookup, including a thrown timeout. The UI shows "Shift not found" and the volunteer stops retrying a live class.

Check the fix
Stub findPublicShift to resolve null, then to reject. Assert 404 versus 500. Confirm the 500 body has no stack or SQL text.

Portfolio artefact
Four curl transcripts, the error middleware, and a test that fails if a timeout becomes 404.

Trade-off
A single 400 for every failure is simpler for the client and hides whether a retry can help. Distinct codes cost a little routing logic and make the UI honest.`),
    ],
  },
  postgresql: {
    realWorld: 'Two phones show the same place as available. The database must preserve the booking rule even when both requests arrive together.',
    takeaways: ['Write the business rule as a constraint.', 'Bind values through the driver.', 'Commit related changes together.'],
    topics: [
      topic('unique-place', 'Model one place per shift', 'Use a non-null unique foreign key to enforce one booking per shift. For a shift with numbered seats, change the key to the pair of shift and seat.',
        'CREATE TABLE bookings (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  shift_id bigint NOT NULL UNIQUE REFERENCES shifts(id),\n  owner_id bigint NOT NULL REFERENCES users(id)\n);\nCREATE INDEX bookings_owner ON bookings(owner_id);'),
      topic('claim-insert', 'Let one insert win', 'Bind the two parameters with a PostgreSQL driver such as node-postgres. A conflict returns zero rows, which the API can translate into a 409.',
        'INSERT INTO bookings (shift_id, owner_id) VALUES ($1, $2)\nON CONFLICT (shift_id) DO NOTHING RETURNING id;'),
      topic('vacancy-join', 'List only vacant shifts', 'A left join keeps shifts that have no booking. Filter on the missing booking key and sort before limiting the result.',
        'SELECT s.id FROM shifts s\nLEFT JOIN bookings b ON b.shift_id = s.id\nWHERE b.id IS NULL ORDER BY s.id LIMIT 20;'),
      topic('outbox-transaction', 'Keep the event and booking together', 'Use one connection and transaction. If creating the event fails, roll back the booking and verify both tables stay unchanged.',
        'BEGIN → insert booking → if created, insert pending event → COMMIT\nOn error → ROLLBACK'),
      topic('worked-practice', 'Worked practice · One insert wins the last place',
        'Two phones submit the same free shift together. The database, not a prior SELECT, decides the winner. Source: PostgreSQL INSERT ... ON CONFLICT.',
        `Task
Shift 8 has one place. Priya and Sam both POST a booking at the same time. Exactly one booking row must exist.

Sample input
shifts: { id: 8 }
bookings: empty, UNIQUE(shift_id)
Request 1: owner 11, shift 8
Request 2: owner 12, shift 8

Worked solution
INSERT INTO bookings (shift_id, owner_id)
VALUES ($1, $2)
ON CONFLICT (shift_id) DO NOTHING
RETURNING id;

A returned id means this request created the row. Zero rows means the place was already taken → 409.
A SELECT available then INSERT leaves a gap: both reads can see the free shift.

Expected output
One INSERT returns an id. The other returns no row.
SELECT count(*) FROM bookings WHERE shift_id = 8 → 1
The losing request receives 409. The winning owner_id is whichever insert committed first.

Subtle failure
The API checks SELECT owner_id FROM bookings WHERE shift_id = 8, sees no row, then inserts without ON CONFLICT. Under concurrency the second insert raises a unique violation that the handler turns into 500.

Check the fix
Run two connections against a local Postgres or SQLite fixture with the unique constraint. Confirm one success, one conflict, and count = 1. Repeat the losing request and confirm it still does not create a second row.

Portfolio artefact
The schema, the two-connection script, and the before/after row counts.

Trade-off
Catching the unique violation also works and needs careful error mapping. ON CONFLICT DO NOTHING makes the conflict a normal empty result. Either way the constraint is the rule; the application check is only a hint.`),
    ],
  },
  'auth-security': {
    realWorld: 'A crew member can see their own bookings. A coordinator has separate permissions. A signed-in user still needs permission for each record.',
    takeaways: ['Use a maintained identity provider.', 'Check access on every read and write.', 'Exclude credentials from logs and AI prompts.'],
    topics: [
      topic('verified-identity', 'Establish identity', 'Use the provider SDK to validate a session or verify a token with the expected issuer, audience and expiry. Use its verified subject for the user lookup.',
        'Missing or expired session → 401\nVerified subject → internal user ID → permission check'),
      topic('owner-query', 'Scope the lookup', 'Bind the requested booking ID and the verified user ID separately. Return a consistent missing-record response when the scoped lookup finds no row.',
        'SELECT id, shift_id FROM bookings\nWHERE id = $1 AND owner_id = $2 LIMIT 1;'),
      topic('cookie-session', 'Protect a browser session', 'For an HTTPS service, configure the session library to restrict cookie access and use its CSRF protection on changes. CORS alone cannot decide record ownership.',
        'Set-Cookie: session=<opaque-value>; Secure; HttpOnly; SameSite=Lax; Path=/'),
      topic('access-matrix', 'Test three identities', 'Use synthetic fixtures and make the same request as each identity. Assert the response body as well as the status.',
        'GET /bookings/7\nOwner → 200 with shift ID\nOther member → 404 with no shift ID\nSigned out → 401'),
    ],
  },
  'docker-basics': {
    realWorld: 'A reviewer wants to run your API without matching the Python packages and PostgreSQL version on your laptop.',
    takeaways: ['Copy only the files needed at runtime.', 'Publish the API on loopback for practice.', 'Test persistence separately from startup.'],
    topics: [
      topic('api-image', 'Package a Python API', 'Install locked dependencies before copying code so editing one handler can reuse the dependency layer. Include Uvicorn in the requirements.',
        'FROM python:3.13-slim\nWORKDIR /srv\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY app ./app\nUSER 10001\nCMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]'),
      topic('api-loopback', 'Map a local port', 'The app listens inside the container on port 8000. Publish it to the host loopback address on 8080 and test the route from a second terminal.',
        'docker build -t roster:lab .\ndocker run --rm -p 127.0.0.1:8080:8000 roster:lab\n# Second terminal\ncurl -f http://127.0.0.1:8080/docs'),
      topic('compose-storage', 'Connect the API to Postgres', 'In Compose, point the API at the database service name and give Postgres a named data volume. Recreate the API and read back a seeded booking.',
        'API environment → DB_HOST=db, DB_PORT=5432\ndocker compose up -d --build\ndocker compose up -d --force-recreate api'),
    ],
  },
  'cloud-basics': {
    realWorld: 'Before spending money on hosting, map each local process to a managed or self-operated component and decide who restores the data.',
    takeaways: ['Separate compute from persistent state.', 'Draw the permitted network paths.', 'Practise recovery with synthetic records.'],
    topics: [
      topic('service-map', 'Place the workloads', 'An EC2 instance can run your API process. Managed PostgreSQL handles relational records while object storage suits exports that are read as whole files.',
        'API container → EC2\nBookings → RDS for PostgreSQL\nPrivate roster exports → S3'),
      topic('connection-map', 'Draw the trust boundaries', 'Sketch an HTTPS entry point, private application and database. Restrict database access to the app security group and obtain secrets at runtime.',
        'Client → HTTPS listener → API:8000 → database:5432\nClient → database blocked'),
      topic('restore-check', 'Rehearse a restore locally', 'Practise restoring a synthetic snapshot into a separate empty local database. Compare the latest booking ID and row count against the original.',
        'pg_dump -Fc roster_lab > lab.dump\ncreatedb roster_restore\npg_restore -d roster_restore lab.dump\npsql roster_restore -c "SELECT count(*), max(id) FROM bookings"'),
    ],
  },
  'system-design-basics': {
    realWorld: 'An event opens for registration. Many people browse the roster together, but a booking must still be decided against current data.',
    takeaways: ['Estimate the peak as well as the average.', 'State which reads can be stale.', 'Make retry behaviour explicit.'],
    topics: [
      topic('peak-load', 'Size a burst', 'A daily average conceals the first minute of sales. Calculate both rates before choosing a test load.',
        '86,400 requests / 86,400 seconds = 1 per second on average\n6,000 requests / 60 seconds = 100 per second at opening'),
      topic('stale-data', 'Choose a consistency rule', 'Cache a public event description for a minute. Treat displayed availability as a hint and check the final claim on the primary database.',
        '12:00:00 → phone reads available\n12:00:01 → another claim commits\n12:00:02 → phone submits and gets 409'),
      topic('retry-key', 'Handle a lost response', 'Scope a request key to the verified caller and store its payload and result with the booking. Replays of the same input can return the saved result.',
        'A + key 17 + shift 3 → booking 91\nSame request again → booking 91\nA + key 17 + shift 4 → reject changed input'),
      topic('queue-delivery', 'Design for worker retries', 'A worker may finish a write and crash before acknowledging a message. Give the destination a unique event key and acknowledge only after commit.',
        'Deliver E7 → inbox count 1\nRedeliver E7 → inbox count 1\nDeliver E8 → inbox count 2'),
      topic('worked-practice', 'Worked practice · Page a busy roster',
        'A coordinator lists open shifts. OFFSET pages drift when a new shift is inserted. Practise keyset pagination on a local table and explain the trade-off.',
        `Task
Return 2 open shifts per page, ordered by id. After page 1, insert a new earlier shift and fetch page 2. The client must not skip or repeat a shift that was already listed.

Sample input
open shift ids: 10, 20, 30, 40
page size 2
After page 1, insert id 15.

Worked solution
Page 1: SELECT id FROM shifts WHERE open = 1 AND id > 0 ORDER BY id LIMIT 2;
→ 10, 20. Next cursor = 20.
Page 2: SELECT id FROM shifts WHERE open = 1 AND id > 20 ORDER BY id LIMIT 2;
→ 30, 40.
After inserting 15, the sorted list starts 10, 15, 20, 30. OFFSET 2 skips 10 and 15, so 20 appears on both pages.

Expected output
Page 1 before insert: 10, 20
Page 2 after inserting 15: 30, 40
No repeated id. Shift 15 is absent from page 2 because it sorts before the cursor; the coordinator can refresh from the start to see it.

Subtle failure
The API uses LIMIT 2 OFFSET 2 for page 2. After inserting id 15, page 2 becomes 20, 30. The coordinator sees shift 20 twice and never sees a stable list.

Check the fix
Replay the fixture with keyset pagination. Assert page 2 is 30, 40. Repeat with OFFSET and record the duplicate 20.

Portfolio artefact
The SQL fixture, both page outputs, and a short note on why OFFSET drifted.

Trade-off
OFFSET lets a UI jump to page 5. Keyset pagination needs a stable sort key and a saved cursor to jump directly to a later page. For a live roster, prefer the cursor.`),
    ],
  },
};

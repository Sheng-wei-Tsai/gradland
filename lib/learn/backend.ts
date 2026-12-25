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
    ],
  },
};

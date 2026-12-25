export const incidents = [
  {
    title: 'Stale cache after a saved status',
    brief: 'Sam is tracking application A17 for a junior fullstack role in Brisbane. The status editor shows Saved. Sam confirms Applied. The PATCH returns 200 and Postgres stores applied, yet the application page paints Saved again after a hard reload. A cache is a stored copy of an earlier read. Here that copy outlived the write. Trace the browser, the Next handler, and the SQL row until the three hops agree.',
    evidence: `10:04:01  GET /applications/A17  cache=HIT  tag=app:A17  status=Saved  version=3
10:04:18  PATCH /api/applications/A17  user=sam  body status=Applied  -> 200
10:04:18  SQL UPDATE job_applications SET status='applied', version=4 WHERE id='A17' AND user_id='sam'  rowcount=1
10:04:18  PATCH response  id=A17  status=Applied  version=4
10:04:19  browser card  status=Applied  source=PATCH body
10:04:27  GET /applications/A17  cache=HIT  tag=app:A17  status=Saved  version=3
10:04:27  SQL SELECT status, version FROM job_applications WHERE id='A17'  -> applied, 4
10:04:31  hard reload  cache=HIT  tag=app:A17  heading=Saved`,
    flow: ['Next cache read', 'PATCH handler', 'Postgres write'],
    trace: [
      'At 10:04:01 the tagged read reads the cached A17 as Saved version 3 under app:A17. The 10:04:27 GET and the 10:04:31 hard reload are both HIT and return that same Saved version 3 copy.',
      'At 10:04:18 the handler writes Applied and returns version 4. It never expires tag app:A17, so the next page read skips Postgres and reuses the 10:04:01 body.',
      'At 10:04:18 the row becomes applied version 4 with rowcount 1. The 10:04:27 SELECT still shows applied 4, so the stale Saved heading is not coming from SQL.',
    ],
    diagnose: {
      question: 'After the 10:04:31 hard reload the heading still says Saved. The PATCH log is 200 and the SELECT shows applied version 4. What failed?',
      choices: [
        'SQL rolled back after the 200, and the later SELECT read a delayed replica.',
        'The browser rejected Applied and restored Saved from the session cookie.',
        'The tagged Next cache served Saved from 10:04:01 after the SQL write.',
      ],
      correct: 2,
      hints: [
        'Place the two later GET lines beside the SELECT at 10:04:27. Which hop still reports version 3?',
        'A HIT means Next returned a stored copy for tag app:A17. Compare that copy with the SELECT taken in the same second.',
      ],
      reasons: [
        'A rollback would make the 10:04:27 SELECT show Saved version 3. That SELECT shows applied version 4, and the PATCH already logged rowcount 1. A delayed replica cannot rewrite a primary SELECT that already matches the committed write.',
        'The card showed Applied at 10:04:19 from the PATCH body, so the browser accepted that status. A hard reload at 10:04:31 throws away in-memory card state and still HIT Saved version 3, which a cookie restore would not label as cache=HIT.',
        'Both later reads are HIT for tag app:A17 with Saved version 3, while SQL holds applied version 4. The write never expired that tag, so the page kept serving the 10:04:01 copy.',
      ],
      explanation: 'The first GET at 10:04:01 reads the cached A17 under tag app:A17 as Saved version 3. The PATCH at 10:04:18 returns 200 and SQL reports rowcount 1. The SELECT at 10:04:27 still reads applied version 4, so the write stayed committed. The later GET and the hard reload are both cache HIT for that tag and still return Saved version 3. The heading copies that cached body. SQL and the PATCH response agree on applied version 4. The leftover Saved value sits in the tagged Next cache that the write never expired.',
    },
    repair: {
      question: 'Keep the PATCH route. Other applications may keep a warm cache. The next GET of A17 after a 200 must show Applied, including a hard reload. Which repair meets that?',
      choices: [
        'Expire tag app:A17 at once after commit, then refresh from the returned row.',
        'Mark tag app:A17 stale with profile max after the committed SQL write.',
        'Keep the tagged read and store Applied in this browser after the 200.',
      ],
      correct: 0,
      hints: [
        'The hard reload at 10:04:31 still HIT. Any repair that leaves a readable Saved copy for app:A17 will fail that reload.',
        'Ask what the next GET is allowed to paint. A tag that is only marked stale can still answer from the old copy.',
      ],
      reasons: [
        'After rowcount 1, expiring app:A17 with expire 0 forces the next GET to read applied version 4 from SQL. Refreshing from the PATCH body updates the open card, and a hard reload now misses the expired tag. Tag app:A18 stays warm.',
        'Profile max marks the tag stale and may still return Saved version 3 on the next visit while fresh data loads. The 10:04:31 reload check would still see Saved, which is the failure this editor cannot keep. A later HIT of Applied would not repair that first paint.',
        'Browser storage can hide Saved on one laptop, then a phone opening A17 still HIT the tagged copy from 10:04:01. The SELECT already proved SQL is applied version 4, so skipping invalidation leaves the original split between cache and Postgres.',
      ],
      explanation: 'The PATCH at 10:04:18 committed applied version 4, then both later GETs reused tag app:A17 and painted Saved version 3. Expiring that tag at once makes the next GET wait for SQL and read applied version 4. Profile max marks the tag stale and can still serve Saved on that next visit, which fails the hard-reload check. Browser storage can hide the stale heading on one device, then a second device still loads the cached Saved body. Other tags such as app:A18 stay warm because only app:A17 expires.',
    },
    patch: `Excerpt from the cached reader, tag already resolved for A17:
cacheTag('app:A17')
// returns the stored row for A17 until that tag expires

Excerpt from app/api/applications/[id]/route.ts after the owner-scoped UPDATE:
const row = await saveOwnedStatus({ id, userId, status: 'applied' })
revalidateTag('app:' + id, { expire: 0 })
return Response.json(row)

Excerpt from the status editor after a 200:
setRecord(body)
router.refresh()`,
    verify: 'Seed A17 as Saved version 3 and A18 as Saved version 1. GET A17 so tag app:A17 stores Saved. PATCH A17 to Applied and expect 200 with version 4. Hard reload A17 and expect Applied version 4 with a cache miss or a fresh read, never Saved version 3. GET A18 and expect it may still HIT Saved version 1. Repeat the A17 reload twice and expect Applied both times.',
    stretch: 'The dashboard list is tagged apps:sam and may stay warm for 60 seconds. Saving A17 must refresh the A17 page at once and must leave apps:sam untouched. After the same PATCH, GET /applications/A17 must show Applied version 4, and GET /dashboard may still HIT the previous list until that list tag expires or a list write occurs.',
    rubric: 'Pass if A17 hard-reloads as Applied version 4 after one PATCH, A18 can still HIT its older Saved row, and the dashboard list tag apps:sam is still present after the A17 save. Fail if the A17 reload shows Saved, if app:A18 was expired by the A17 write, or if the repair only updates local card state.',
  },
  {
    title: 'Two editors, one version field',
    brief: 'The cache repair is in place, and A17 now reads Applied version 4. Sam opens the editor on a laptop and a phone. Both load ETag 4. An ETag is a validator that names one version of the row. If-Match is the request header that says only write if that validator is still current. The laptop saves Interview. The phone still holds ETag 4 and saves Rejected. Read the PATCH logs against the SQL versions before you trust either card.',
    evidence: `11:12:02  GET tab=laptop  A17  status=Applied  version=4  ETag="4"
11:12:05  GET tab=phone   A17  status=Applied  version=4  ETag="4"
11:12:40  PATCH laptop  If-Match="4"  status=Interview  -> 200  ETag="5"
11:12:40  SQL UPDATE SET status='interview', version=5 WHERE id='A17' AND user_id='sam'  rowcount=1
11:12:51  PATCH phone  If-Match="4"  status=Rejected  -> 200  ETag="6"
11:12:51  SQL UPDATE SET status='rejected', version=6 WHERE id='A17' AND user_id='sam'  rowcount=1
11:12:51  SQL SELECT status, version FROM job_applications WHERE id='A17'  -> rejected, 6
11:12:52  laptop reload  heading=Rejected  version=6`,
    flow: ['Laptop editor', 'Phone PATCH', 'Versioned SQL row'],
    trace: [
      'At 11:12:02 the laptop reads Applied version 4 and ETag 4. At 11:12:40 it saves Interview and receives ETag 5. The 11:12:52 reload shows Rejected version 6, so the laptop card lost the Interview write.',
      'At 11:12:05 the phone also reads ETag 4. At 11:12:51 it sends If-Match 4 with Rejected and still receives 200 with ETag 6, even though version 5 already existed.',
      'The 11:12:40 UPDATE writes interview version 5 with rowcount 1 and filters only id and user_id. The 11:12:51 UPDATE writes rejected version 6 the same way. The SELECT then shows rejected 6.',
    ],
    diagnose: {
      question: 'The laptop saved Interview at version 5. After the phone PATCH, SQL holds Rejected version 6. Why did the phone write succeed?',
      choices: [
        'The laptop cache restored Applied, then a worker converted the row to Rejected.',
        'The phone sent If-Match 4 after version 5, and SQL checked id and owner but skipped version.',
        'Postgres aborted Interview, so version 5 never existed in the table.',
      ],
      correct: 1,
      hints: [
        'Read the phone If-Match value at 11:12:51, then read the version already stored at 11:12:40.',
        'Read the WHERE clause on both UPDATE lines. Then check whether the second write still reports rowcount 1.',
      ],
      reasons: [
        'A cache restore would paint an old heading while SQL still held interview version 5. The 11:12:51 SELECT shows rejected version 6, and the phone PATCH logged 200 with ETag 6. No worker line appears between those writes.',
        'Interview committed at version 5, then the phone sent If-Match 4. SQL updated by id and user_id only, so rowcount was 1 and version moved to 6. The precondition never reached the WHERE clause.',
        'The 11:12:40 log already shows interview version 5 with rowcount 1. An aborted Interview write would leave version 4, and the phone ETag would not have advanced to 6.',
      ],
      explanation: 'Both tabs read Applied version 4 and ETag 4. At 11:12:40 the laptop PATCH writes Interview and SQL stores version 5 with rowcount 1. At 11:12:51 the phone still sends If-Match 4 with Rejected. The UPDATE filters only id and user_id, so rowcount is 1 again and version becomes 6. The SELECT then reads rejected version 6, and the laptop reload copies that row. A cache restore would leave SQL on interview version 5. An aborted Interview commit would leave version 4, which the 11:12:40 log already passed.',
    },
    repair: {
      question: 'Keep owner checks on the session. A stale owned row must return 412. Another account must get 404 with no row fields. Which write closes the laptop and phone gap?',
      choices: [
        'Compare If-Match to a SELECT result, then UPDATE the row by id alone.',
        'Reject every second tab with 409, even if If-Match still matches the ETag.',
        'UPDATE only when id, owner and version match; return 412 when no row changes.',
      ],
      correct: 2,
      hints: [
        'The phone still sends If-Match 4 after the laptop already received ETag 5. What should SQL do with that write?',
        'Ask whether two tabs can both pass a version check that happens before either UPDATE starts.',
      ],
      reasons: [
        'Both tabs can SELECT version 4, both JavaScript checks can pass, and both UPDATE statements can then write by id. That is the same 11:12:40 then 11:12:51 order, only moved into application memory. The phone would still store Rejected version 6.',
        'A blanket 409 would also block a later phone save that reloads ETag 5 and sends If-Match 5. The logs show a real mismatch of If-Match 4 against version 5, which is a failed precondition, not a ban on the second device.',
        'The UPDATE matches id, session owner and version 4. After Interview stores version 5, the phone write changes zero rows. The handler reads the owned row, returns 412 with ETag 5, and SQL stays interview version 5. A missing owned row stays 404.',
      ],
      explanation: 'The phone request carries If-Match 4 after SQL already holds Interview version 5. Putting version 4 in the WHERE clause makes that UPDATE touch zero rows. The handler then reads the owner-scoped row, sees version 5, and returns 412 with ETag 5. A JavaScript check after SELECT still races, because both tabs can read version 4 before either write. Returning 409 for every second tab would also block a later valid save that sends the current ETag. A missing owner row stays 404 so another account learns nothing.',
    },
    patch: `Excerpt of the SQL the PATCH handler runs for Sam at version 4:
UPDATE job_applications
SET status = 'interview', version = version + 1
WHERE id = 'A17' AND user_id = $1 AND version = 4
RETURNING status, version;

If RETURNING yields a row, respond 200 with ETag set to the new version.
If RETURNING is empty, SELECT status, version WHERE id = 'A17' AND user_id = $1.
If that owned row exists, respond 412 with the current ETag.
If it does not, respond 404 and omit status and version.`,
    verify: 'Seed A17 owned by Sam at Applied version 4. Issue two GETs and expect ETag 4 twice. PATCH Interview with If-Match 4 and expect 200, ETag 5, SQL interview version 5. PATCH Rejected with If-Match 4 and expect 412, ETag 5, SQL still interview version 5. PATCH from another user with If-Match 5 and expect 404 with no status field. Reload the laptop and expect Interview version 5.',
    stretch: 'Add a notes field. After Interview version 5 is stored, the phone sends If-Match 4 with notes only. That write must return 412 and leave notes unchanged. A PATCH with no If-Match header must return 428 and must not increment version. Repeat the notes case with If-Match 5 and expect 200, version 6, and the new notes.',
    rubric: 'Pass if the stale Rejected PATCH returns 412, SQL remains interview version 5, a foreign user gets 404 without row fields, a missing If-Match returns 428, and a current If-Match notes write reaches version 6. Fail if version becomes 6 after the stale write, or if a SELECT-then-UPDATE-by-id path is still present.',
  },
  {
    title: 'Lost acknowledgement after commit',
    brief: 'The version check now returns 412 on a stale If-Match. A17 sits at Interview version 5. Sam saves Offer with idempotency key K7. An idempotency key is a client token that marks one intent, so a retry can be recognised. SQL commits Offer version 6. The proxy drops the response, and the browser times out. The retry repeats K7 and If-Match 5. Follow the commit, the missing acknowledgement, and the retry as one timeline.',
    evidence: `15:41:03  PATCH A17  key=K7  If-Match="5"  status=Offer  user=sam
15:41:03  SQL COMMIT  status=offer  version=6  rowcount=1
15:41:03  proxy dropped response  bytes=0  browser timeout=8000 ms
15:41:04  SQL SELECT status, version FROM job_applications WHERE id='A17'  -> offer, 6
15:41:11  retry PATCH  key=K7  If-Match="5"  status=Offer
15:41:11  SQL UPDATE WHERE version=5  rowcount=0  -> 412  ETag="6"
15:41:11  browser banner=Save conflict  card=Interview
15:41:12  SQL SELECT status, version FROM job_applications WHERE id='A17'  -> offer, 6`,
    flow: ['Browser retry', 'PATCH with key', 'Commit then ack'],
    trace: [
      'At 15:41:03 the browser sends key K7 and If-Match 5, then waits 8000 ms and still shows Interview. The 15:41:11 retry repeats K7, receives 412, and paints Save conflict while SQL already holds Offer.',
      'The first PATCH reaches the handler with K7. The retry also carries K7 and the same Offer body, but the handler skips any key lookup and runs the versioned UPDATE again.',
      'At 15:41:03 SQL commits offer version 6 with rowcount 1. The acknowledgement never leaves the proxy. At 15:41:11 the UPDATE matches version 5, changes zero rows, and both SELECTs still read offer 6.',
    ],
    diagnose: {
      question: 'The retry returned 412 and the card still shows Interview. Did the Offer write fail to reach SQL?',
      choices: [
        'The first PATCH committed Offer version 6; the retry failed If-Match 5.',
        'The dropped response rolled back COMMIT, so the version 6 SELECT is false.',
        'The retry wrote Offer again, and 412 means the browser blocked a cookie.',
      ],
      correct: 0,
      hints: [
        'Read the SELECT at 15:41:04, before the retry. Which status and version are already stored?',
        'The retry UPDATE asks for version 5 and reports rowcount 0. Read the ETag on that 412 beside the SELECT at 15:41:12.',
      ],
      reasons: [
        'SQL committed offer version 6 at 15:41:03, and the 15:41:04 SELECT already shows that row. The retry repeats If-Match 5 against version 6, so rowcount is 0 and the handler returns 412. The card still shows Interview because the first body never arrived.',
        'A rolled-back COMMIT would leave Interview version 5, and the 15:41:04 SELECT would show that. Both SELECTs show offer version 6, including the read after the 412. The proxy dropped bytes after COMMIT, which loses the acknowledgement and leaves the row in place.',
        'The retry UPDATE reports rowcount 0, so it did not write Offer again. A cookie block would be a browser failure before PATCH, yet the log shows the handler returning 412 with ETag 6. Version stayed 6 on the 15:41:12 SELECT.',
      ],
      explanation: 'At 15:41:03 SQL commits Offer version 6 with rowcount 1. The proxy then drops the response, so the browser times out after 8000 ms while the card still shows Interview. The SELECT at 15:41:04 already reads offer version 6, which rules out a rollback. The retry at 15:41:11 repeats key K7 and If-Match 5. Version is now 6, so the UPDATE matches zero rows and the handler returns 412. The banner reports a conflict even though Offer is already stored. A second Offer write would have moved the version past 6.',
    },
    repair: {
      question: 'Retries must reuse K7 and the same Offer body. A changed body under K7 must not write. The stored row must stay Offer version 6. Which repair does that?',
      choices: [
        'Retry with a new key K8 and If-Match 6 so the version check can pass.',
        'Store key K7 with the hash and 200 body in the same commit; replay it later.',
        'On 412, paint Offer because the SELECT at 15:41:04 already shows offer.',
      ],
      correct: 1,
      hints: [
        'The retry at 15:41:11 already repeats K7. Compare that with a repair that creates a fresh key after the timeout.',
        'The SELECT at 15:41:04 already shows offer version 6. What should a repeated K7 request do with that committed row?',
      ],
      reasons: [
        'K8 with If-Match 6 is a second write. If the phone had stored Rejected version 6 after the timeout, that retry could still move the row again. The 15:41:11 request already reused K7, so the server can recognise the same intent without a new key.',
        'The handler inserts K7 with the request hash and the 200 body in the same transaction as the version 5 to 6 update. The retry finds K7, matches the hash, and returns Offer version 6 without a second UPDATE. A reused K7 with Rejected returns 409 and SQL stays offer 6.',
        'A 412 can also mean a real conflict. If the phone saved Rejected version 6 during the 8000 ms gap, painting Offer would hide rejected SQL. The 15:41:12 SELECT happens to show offer 6 here, which is why a blind success paint looks tempting and still fails the Rejected counterexample.',
      ],
      explanation: 'The first PATCH stored Offer version 6 and lost the acknowledgement. The retry repeats key K7 and the same Offer body. Looking up K7 for this user returns the saved 200 body with version 6, and SQL stays at offer version 6. A new key K8 with If-Match 6 would be a second intent, and a later Rejected write could still collide. Painting Offer on every 412 hides a real conflict, for example a phone that already saved Rejected version 6. A reused key with a changed body returns 409 and leaves the row untouched.',
    },
    patch: `Excerpt of the transaction for the first K7 request:
BEGIN;
INSERT INTO idempotency_keys (user_id, key, request_hash)
VALUES ($1, 'K7', $2)
ON CONFLICT (user_id, key) DO NOTHING RETURNING key;
-- If no key was returned, skip to the replay branch below.
UPDATE job_applications
SET status = 'offer', version = version + 1
WHERE id = 'A17' AND user_id = $1 AND version = 5
RETURNING status, version;
-- No row? Roll back and report a conflict for a stale version.
-- Otherwise build $3 from the returned row.
UPDATE idempotency_keys SET status_code = 200, body = $3
WHERE user_id = $1 AND key = 'K7';
COMMIT;
-- Replay branch (READ COMMITTED): a twin waits for COMMIT.

SELECT status_code, body, request_hash FROM idempotency_keys WHERE user_id = $1 AND key = 'K7'.
End the read transaction. If the hash of target, version and body matches, return the stored 200 body and its version ETag and skip the UPDATE.
If the hash differs, return 409 and leave A17 unchanged.`,
    verify: 'Seed A17 at Interview version 5. PATCH Offer with key K7 and If-Match 5. Drop the response after COMMIT. Expect SQL offer version 6. Retry with key K7, If-Match 5 and the same Offer body. Expect 200, body Offer version 6, SQL still offer version 6, and one idempotency row for K7. Retry K7 with status Rejected and expect 409, SQL still offer version 6. Confirm version never becomes 7.',
    stretch: 'Fire two retries of K7 together after the dropped first response, before either retry reads a stored body. Both callers must receive the same 200 body with Offer version 6. SQL must show one version increment from 5 to 6, and the key table must hold one K7 row. A crash after COMMIT and before the HTTP write must still replay that same body on the next K7 retry.',
    rubric: 'Pass if the same-body K7 retry returns 200 with Offer version 6, SQL stays at version 6, a changed-body K7 retry returns 409, concurrent K7 retries share one stored body, and a post-commit crash still replays. Fail if version becomes 7, if the retry returns 412 for the original Offer body, or if a new key is required to recover the lost acknowledgement.',
  },
] as const;

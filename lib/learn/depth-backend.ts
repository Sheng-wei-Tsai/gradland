export const incidents = [
  {
    title: 'Reject a boolean seat count',
    brief:
      'The Python booking API for Harbour workshop event 12 received JSON true as a seat count. JSON is the request body format. A boolean is true or false. A successful guard passes int(seats) to storage. Walk request 41, predict the stored row, then tighten the type check so integer seats 1 to 4 still book.',
    evidence: `POST /bookings req=41
body {"event_id":12,"seats":true}
guard: isinstance(seats, int) and seats >= 1`,
    outcome: `isinstance(True, int) -> True
True >= 1 -> True
INSERT bookings id=88 event_id=12 seats=1
HTTP 201 {"id":88,"seats":1}
SELECT id, seats FROM bookings WHERE id=88 -> 88, 1`,
    flow: ['Parse JSON body', 'Check seats type', 'Insert booking 88'],
    trace: [
      'Request 41 decodes seats as Python True. The JSON token true is a boolean, not the integer 1.',
      'isinstance(True, int) is True because bool subclasses int. True >= 1 also holds, so the guard returns the boolean.',
      'The insert stores seats 1 on booking 88 and the API returns 201. Event 12 now has a booking the client never sent as an integer.',
    ],
    diagnose: {
      question:
        'Request 41 sends seats true. The handler uses isinstance(seats, int) and seats >= 1. What happens next?',
      choices: [
        'The handler returns 422 because JSON true is not a JSON number.',
        'The handler stores seats 1 for booking 88 and returns 201.',
        'The handler raises TypeError on True >= 1 and returns 500.',
      ],
      correct: 1,
      hints: [
        'Ask what type Python gives True after JSON decoding, then ask whether that type is related to int.',
        'Evaluate isinstance(True, int) and True >= 1 as two separate checks. In Python, bool inherits from int. Use that relationship to work out both results.',
      ],
      reasons: [
        'JSON true is a boolean, but this handler never inspects the JSON token. After decoding, True passes isinstance(True, int). A counterexample is seats 1: that request is a JSON number and should succeed, while true should not. The 422 path never runs for request 41.',
        'Both checks pass, the insert writes seats 1, and request 41 receives 201 with booking 88. The stored row matches the last two evidence lines.',
        'True >= 1 is valid Python and equals True. No TypeError is raised on request 41. A counterexample is seats "1": isinstance("1", int) is False, so that string never reaches the >= 1 test.',
      ],
      explanation:
        'Request 41 sends seats true. The JSON decoder turns that token into Python True. The guard calls isinstance(True, int), which returns True because bool subclasses int. The next test, True >= 1, also returns True, so the function accepts the value as a seat count. The insert writes booking 88 with seats 1, and the client receives 201. A later integer request with seats 1 stores the same row, so the type mistake is invisible after the write.',
    },
    repair: {
      question:
        'Event 12 allows 1 to 4 integer seats. Reject true, false, and "1". Which change matches that contract?',
      choices: [
        'Accept seats only when type is int and the value is 1 to 4.',
        'Keep isinstance and accept seats when the value is in 1 to 4.',
        'Convert with int(seats) and accept any result from 1 to 4.',
      ],
      correct: 0,
      hints: [
        'True == 1 in Python. A membership test against 1 to 4 does not look at the type.',
        'int(True) is 1 and int("1") is 1. Ask which inputs become a legal seat count after conversion.',
      ],
      reasons: [
        'type(True) is int is False, so request 41 is rejected before any insert. type(1) is int is True, and 1 is in 1 to 4, so a real integer booking still proceeds. "1" fails the exact type check.',
        'isinstance(True, int) is True, and True in (1, 2, 3, 4) is True because True == 1. Request 41 would still create booking 88. The membership list does not repair the subclass hole.',
        'int(True) returns 1, so true still books one seat. int("1") also returns 1, so the string "1" would book as well. Conversion hides the type error the contract asked you to reject.',
      ],
      explanation:
        'The contract has two parts: the value must be an integer, and that integer must sit between 1 and 4. type(seats) is int rejects True, False, and "1" because those types are bool or str. The remaining integers are then checked against 1 to 4. Request 41 with seats true now stops before INSERT, so booking 88 is never written. A later body with seats 1 still passes both checks and can create a row. Seats 5 fails the range check even though its type is int.',
    },
    patch: `excerpt from booking.py, parse_seats only
ALLOWED = (1, 2, 3, 4)

def parse_seats(value):
    # bool subclasses int, so require the exact type
    if type(value) is not int:
        raise ValueError("seats must be an integer")
    if value not in ALLOWED:
        raise ValueError("seats must be 1 to 4")
    return value`,
    verify:
      'Start with an empty bookings table. POST {"event_id":12,"seats":true} and expect 422 with zero rows. POST seats "1" and expect 422 with zero rows. POST seats 1 and expect 201 with one row, seats 1. POST seats 4 succeeds. POST seats 5 returns 422 and leaves the two successful rows unchanged.',
    stretch:
      'The mobile client now sends party_size instead of seats, and it may still send JSON true. Apply the same exact-type rule to party_size. Also reject an extra owner_id field so the client cannot choose the booking owner.',
    rubric:
      'POST party_size true returns 422 and writes no row. POST party_size 2 creates one row. A body that includes owner_id is rejected. The check uses type(value) is int, not isinstance. Integer 1 and 4 still succeed.',
  },
  {
    title: 'Hold the last seat once',
    brief:
      'Validation now rejects boolean seats. Event 12 has capacity 8 and booked 7, so one seat remains. Priya and Sam reserve that last seat in overlapping transactions. A transaction is a group of statements that commit or roll back together. READ COMMITTED is the PostgreSQL isolation level here: each statement sees data committed before that statement starts. Predict the row counts, then repair the write so only one booking commits.',
    evidence: `SHOW default_transaction_isolation -> read committed
event 12 capacity=8 booked=7
txn 104 Priya SELECT booked -> 7
txn 105 Sam SELECT booked -> 7
txn 104 UPDATE booked=8 INSERT booking 91
txn 105 UPDATE booked=8 waits for txn 104
COMMIT txn 104
txn 105 resumes UPDATE booked=8 INSERT booking 92
COMMIT txn 105`,
    outcome: `events.booked -> 8
count(bookings WHERE event_id=12) -> 9`,
    flow: ['Read booked = 7', 'Write booked = 8', 'Commit both txns'],
    trace: [
      'Txn 104 and txn 105 both read booked 7 under READ COMMITTED. Each SELECT sees the last committed value, and neither transaction has written yet.',
      'Each transaction writes booked = 8 from its own stale read, then inserts a booking. Txn 104 inserts 91. Txn 105 inserts 92.',
      'Both commits succeed. The counter ends at 8, but nine booking rows exist for event 12. Two people hold the last seat.',
    ],
    diagnose: {
      question:
        'Under READ COMMITTED both transactions read booked 7, then each SET booked = 8 and insert. After both commit, what is true?',
      choices: [
        'booked is 9 and nine booking rows exist, so the counter shows the overflow.',
        'txn 105 waits, then sees booked 8 and rolls back, leaving eight booking rows.',
        'booked is 8 and nine booking rows exist, so the counter hides one extra seat.',
      ],
      correct: 2,
      hints: [
        'Each UPDATE writes the constant 8. It does not add 1 to the latest committed booked value.',
        'Count the original seven rows plus booking 91 and booking 92. Compare that total with the stored booked value.',
      ],
      reasons: [
        'booked = booked + 1 would climb from 7 to 8 to 9. These updates both assign the constant 8, so the counter stays 8. The overflow lives in the booking table, not in the counter.',
        'READ COMMITTED does not make the second SELECT wait for the first transaction. Both reads returned 7 before either commit. A lock such as SELECT FOR UPDATE would create that wait; this code never takes one.',
        'Two inserts succeed and both writes store 8. The table has nine bookings while booked still says 8. That matches the last two evidence lines.',
      ],
      explanation:
        'Txn 104 reads booked 7. Txn 105 reads the same committed 7 because neither write has finished. Each transaction then assigns booked = 8 from that stale read and inserts one row: 91, then 92. COMMIT 104 and COMMIT 105 both succeed under READ COMMITTED. The original seven bookings plus 91 and 92 make nine rows. The counter still shows 8, so a later capacity check that trusts booked would think one seat was filled once. The lost update hid the second write.',
    },
    repair: {
      question:
        'Stay on READ COMMITTED. Do not add UNIQUE(event_id) to bookings. Many different bookings can share one event. Which write keeps booked at most 8?',
      choices: [
        'Raise isolation to SERIALIZABLE and skip any retry after a conflict.',
        'UPDATE booked = booked + seats WHERE booked + seats <= capacity.',
        'INSERT the booking first, then SELECT booked FOR UPDATE and commit.',
      ],
      correct: 1,
      hints: [
        'The repair must re-check capacity at write time, using the latest committed booked value, not the earlier SELECT.',
        'RETURNING booked is empty when the WHERE clause matches no row. That empty result is the sold-out signal.',
      ],
      reasons: [
        'SERIALIZABLE can detect this anomaly, but skipping retry turns Sam into a 500 after Priya commits. The constraint also asked to stay on READ COMMITTED. A serialization failure without a retry loop is not a finished repair.',
        'The UPDATE adds seats only when booked + seats <= capacity. After Priya commits booked 8, Sam’s UPDATE matches zero rows, RETURNING is empty, and the API returns 409. booked ends at 8 with eight booking rows.',
        'Inserting first lets both transactions write bookings 91 and 92 before any lock. SELECT FOR UPDATE after those inserts cannot remove the extra row. The lock has to protect the capacity check before the insert.',
      ],
      explanation:
        'Start from booked 7 and capacity 8. Priya’s UPDATE sets booked = 7 + 1 only if 7 + 1 <= 8, which is true, and RETURNING gives 8. Her insert writes booking 91 and she commits. Sam’s UPDATE now sees booked 8. The predicate 8 + 1 <= 8 is false, so zero rows change and RETURNING is empty. The handler raises sold out and never inserts booking 92. The table keeps eight rows and booked stays 8. READ COMMITTED is enough because the UPDATE re-reads the locked row.',
    },
    patch: `excerpt from booking.py, reserve_seats only
def reserve_seats(conn, event_id, seats, owner_id):
    with conn.transaction():
        row = conn.execute(
            """
            UPDATE events
               SET booked = booked + %s
             WHERE id = %s
               AND booked + %s <= capacity
         RETURNING booked
            """,
            (seats, event_id, seats),
        ).fetchone()
        if row is None:
            raise Conflict("sold out")
        return insert_booking(conn, event_id, seats, owner_id)`,
    verify:
      'Reset event 12 to capacity 8 and booked 7, with seven booking rows. Run txn 104 and txn 105 together, each requesting 1 seat. Expect one 201 and one 409. Then booked is 8 and the booking count is 8. A later request for 1 seat returns 409 and leaves both counts unchanged.',
    stretch:
      'Reset event 12 to capacity 8 and booked 6. Priya requests 2 seats and Sam requests 1 seat at the same time. Remaining seats are 2, and 2 + 1 = 3, so both cannot succeed. The winner may be either request, depending on commit order.',
    rubric:
      'After the concurrent 2-seat and 1-seat requests, booked is 7 or 8, never 9. The losing request returns 409. Exactly one booking row is added. SUM(bookings.seats) increases by one or two, matching the winning request. A single request for 2 seats when booked is 7 returns 409 and leaves booked at 7.',
  },
  {
    title: 'Deliver booking 91 once',
    brief:
      'The last-seat write now commits one booking. Booking 91 also writes outbox event 7 in the same transaction. An outbox is a table of pending messages stored with the business row, so a crash cannot lose the notify step. Delivery is at least once: the publisher may send event 7 again after a crash. Predict how many confirmations survive, then make the consumer ignore a second delivery of event 7.',
    evidence: `COMMIT booking 91 and outbox 7 status=pending
publisher pid 2204 SEND outbox 7
consumer INSERT confirmation 19 booking_id=91
publisher crash before UPDATE outbox 7 sent
restart SEND outbox 7 again`,
    outcome: `consumer INSERT confirmation 20 booking_id=91
count(confirmations WHERE booking_id=91) -> 2
outbox 7 status still pending`,
    flow: ['Commit outbox 7', 'Write confirm 19', 'Redeliver event 7'],
    trace: [
      'Booking 91 and outbox row 7 commit together. Status pending means the publisher still owes a delivery of event 7.',
      'Publisher 2204 sends event 7. The consumer inserts confirmation 19 for booking 91. The crash happens before outbox 7 is marked sent.',
      'After restart the publisher sends event 7 again. The consumer inserts confirmation 20. Booking 91 now has two confirmation rows.',
    ],
    diagnose: {
      question:
        'The publisher crashes after confirmation 19 commits and before outbox 7 is marked sent. What does the consumer store after the restart delivery?',
      choices: [
        'Confirmations 19 and 20, because the second send is treated as new work.',
        'Confirmation 19 only, because the publisher crash rolls back that insert.',
        'No confirmation, because pending outbox rows are discarded on restart.',
      ],
      correct: 0,
      hints: [
        'Confirmation 19 committed in the consumer database before pid 2204 crashed. Ask whether that crash can undo a committed row.',
        'Outbox 7 is still pending after restart, so the publisher sends the same event id again. The consumer has no stored record of event 7.',
      ],
      reasons: [
        'The consumer insert of confirmation 19 already committed. Restart redelivers event 7, and the consumer inserts confirmation 20. The count for booking 91 becomes 2, matching the evidence.',
        'A publisher crash cannot roll back the consumer transaction. Confirmation 19 stays. A counterexample is a crash before the consumer insert: then restart would create confirmation 19 once, not undo it.',
        'Pending is the signal to send again. Discarding outbox 7 would lose the notify step after a crash that happened before any send. Here the first send already created confirmation 19, and the row is still pending.',
      ],
      explanation:
        'Booking 91 and outbox 7 commit together, with status pending. Publisher 2204 sends event 7, and the consumer commits confirmation 19. The publisher then crashes before it can mark outbox 7 sent. On restart the row is still pending, so the publisher sends event 7 again. The consumer has no stored record of event 7, so it inserts confirmation 20. Booking 91 now has two confirmation rows. At-least-once delivery repeated the side effect because the consumer treated the second send as new work.',
    },
    repair: {
      question:
        'The publisher may send event 7 twice. The consumer must create at most one confirmation for that event. Which repair fits?',
      choices: [
        'Mark outbox 7 sent before the consumer call, then attempt the send.',
        'Remember event 7 in a process-local set and skip a later send of 7.',
        'Insert event 7 into inbox with UNIQUE(event_id); confirm only if it wins.',
      ],
      correct: 2,
      hints: [
        'The consumer can restart. Any memory that lives only in pid 2204 or in the consumer process disappears on crash.',
        'The unique inbox insert and the confirmation insert must share one transaction, so a crash cannot record event 7 without the confirmation.',
      ],
      reasons: [
        'Marking sent first can lose the message. Counterexample: mark outbox 7 sent, crash before SEND, and booking 91 never receives confirmation 19. The pending flag must stay until the consumer has stored the work.',
        'A process-local set works only until the consumer restarts. Counterexample: store 7 in memory, crash, restart with an empty set, redeliver event 7, and confirmation 20 is inserted. Deduping needs durable storage.',
        'The first delivery inserts event 7 into inbox and writes confirmation 19. The second delivery hits UNIQUE(event_id), inserts nothing, and skips the confirmation. Booking 91 keeps one confirmation row.',
      ],
      explanation:
        'On the first delivery, the consumer starts a transaction, inserts event 7 into inbox, and writes confirmation 19. Both rows commit together. The publisher may crash before marking outbox 7 sent, so it later sends event 7 again. The second inbox insert conflicts on UNIQUE(event_id) and returns no row. The handler sees that miss and skips a new confirmation. Booking 91 still has confirmation 19 only. A later event 8 for booking 93 still inserts, because 8 is a different inbox key.',
    },
    patch: `excerpt from consumer.py, handle_event only
def handle_event(conn, event_id, booking_id):
    with conn.transaction():
        won = conn.execute(
            """
            INSERT INTO inbox (event_id)
            VALUES (%s)
            ON CONFLICT (event_id) DO NOTHING
            RETURNING event_id
            """,
            (event_id,),
        ).fetchone()
        if won is None:
            return "duplicate"
        insert_confirmation(conn, booking_id)
        return "stored"`,
    verify:
      'Seed booking 91 and an empty inbox. Call handle_event(7, 91) twice. The first call returns stored and writes confirmation 19. The second returns duplicate. count(confirmations WHERE booking_id=91) is 1, and inbox holds event 7 once. Call handle_event(8, 93) and the confirmation count across both bookings becomes 2.',
    stretch:
      'Booking 91 now emits two events: 7 for email and 9 for calendar. Deduping on booking_id would drop event 9. Keep UNIQUE(event_id). After both events, booking 91 has one email confirmation and one calendar row. Redeliver 7 and 9; both counts stay the same.',
    rubric:
      'Redelivering event 7 leaves one email confirmation for booking 91. Event 9 still creates the calendar row. A consumer restart followed by redelivery of 7 does not add a second confirmation. Inbox stores 7 and 9 as separate keys.',
  },
] as const;

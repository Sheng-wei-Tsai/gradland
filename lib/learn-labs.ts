// Each sequence follows the phase order in skill-paths. Answer indices start at zero.
export type Lab = {
  title: string;
  hint?: string;
  mistakes?: string[];
  steps: string[];
  check: string;
  question: string;
  choices: string[];
  correct: number;
  explanation: string;
  interview: string;
};

export const labs: Record<string, Lab[]> = {
  'ai-engineer': [
    {
      title: 'Write the rules before the prompt',
      steps: [
        'Make a small JSON file for job 42. Include a title and two remote days. Leave salary out. Create a second record with a blank job ID.',
        'Ask your assistant for the remote days and salary. Write the answers you would accept before looking at its output. Reject the blank ID at the boundary.',
        'Compare a field lookup with a generated answer. Keep the input, expected answer and actual answer together so someone else can replay the mistake.',
      ],
      check: 'The valid record gives two days and an unknown salary. The bad record never reaches the answer step.',
      question: 'The assistant gives a plausible salary. The advert says nothing about pay. What should your test expect?',
      choices: ['A typical graduate salary', 'An explicit unknown value', 'Zero dollars'],
      correct: 1,
      hint: 'Imagine the recruiter asks you to underline the sentence containing that salary. Which answer could you defend?',
      explanation: 'An unknown value preserves a gap in the evidence. Zero is a specific number, and a typical salary describes other jobs. Teach the assistant to say what it cannot establish.',
      mistakes: ['An average might help someone research a market, but it tells us nothing certain about this employer.', '', 'Zero means the role pays nothing. A missing field makes no such claim.'],
      interview: 'Describe one question your assistant should decline and the test that prevents a confident guess.',
    },
    {
      title: 'Trace one claim and one action',
      steps: [
        'Save the archived 4 May advert and its 18 May replacement under job 42. Add one newer advert for another job as a distraction.',
        'Filter to the correct job and current revision. Return a short quote with the revision date. Remove the current source and make the assistant ask a person.',
        'Draft an interview reply. Simulate approval, edit the date and try to send again. Keep all actions local.',
      ],
      check: 'Only the 18 May source can support two days. Editing an approved draft blocks the simulated send.',
      question: 'Alex approves a Tuesday reply. The assistant changes Tuesday to Friday. What can the email tool do now?',
      choices: ['Send because Alex already approved', 'Send because the recipient is unchanged', 'Ask Alex to approve the Friday draft'],
      correct: 2,
      hint: 'Think of approval as signing a particular page. Would you accept a changed page under the same signature?',
      explanation: 'Approval belongs to one revision. Check both the recipient and content at the point of use. A changed draft needs a new decision.',
      mistakes: ['The original approval described Tuesday. It cannot cover a new promise.', 'The same person can receive the wrong meeting time. Check the content as well as the recipient.', ''],
      interview: 'Draw the line between proposing an action and authorising it. Who checks that line?',
    },
    {
      title: 'Defend your release decision',
      steps: [
        'Freeze a set of six labelled answers before tuning. Keep a second set unseen for the final check.',
        'Use the Evaluation lab. Record how many correct and incorrect answers pass at 78, 79 and 88. Count the handoffs too.',
        'Set a release rule, attach the failed test, and describe how you would return to the previous version. Include one performance measure without storing personal details.',
      ],
      check: 'Your README names the sample size, incorrect releases, review count and a rollback trigger. A teammate can reproduce the decision.',
      question: 'At a cut-off of 88, only one answer passes. It is correct. The rule requires two correct answers and no mistakes. What do you do?',
      choices: ['Hold the release and try another cut-off', 'Release because accuracy is 100%', 'Count the five withheld answers as correct'],
      correct: 0,
      hint: 'Write the two requirements on separate lines. Tick each one only if you have evidence for it.',
      explanation: 'One out of one published answers is correct. That still helps only one of six users. At 79 the two scores of 96 and 87 pass, while the incorrect 78 stays out. Verify the rule on fresh cases.',
      mistakes: ['', 'One correct answer clears the error check but misses the minimum coverage.', 'Withheld answers were never published. Treat them as review work, not successful answers.'],
      interview: 'Which metric could look better while users get less help? Walk through the six cases.',
    },
  ],
  frontend: [
    {
      title: 'Build a search you can use by keyboard',
      steps: [
        'Create three sample applications for React Developer in Perth, React Tester in Perth and Data Engineer in Sydney. Give each a stable ID and a link to its details.',
        'Add a labelled search field, a Clear button and a results list. Trim the query and compare lower-case titles and cities. Keep the full list intact so deleting letters restores matches.',
        'Put the count in a persistent status region. Try “ REACT ”, then “rust”, then Clear using only the keyboard. Check focus and wrapping at 375 px.',
      ],
      check: 'The count moves from 3 to 2 to 0 and back to 3. Clear restores focus to Search. Each result link has a visible focus indicator.',
      question: 'An AI suggests moving focus to the first match on each keystroke. How would you let someone finish typing and hear the result count?',
      choices: [
        'Move focus only when a single match remains.',
        'Keep focus in Search and update a polite status region.',
        'Put the current result count in the input placeholder.',
      ],
      correct: 1,
      explanation: 'Moving focus interrupts typing. A persistent status region can announce changes while the search field keeps its label and focus. Test this with a screen reader.',
      interview: 'Show how you reach the second result without a mouse. What information would disappear if you relied on colour alone?',
    },
    {
      title: 'Make the latest search win',
      steps: [
        'Replace the local filter with a typed React search hook. Mock “Sydney” taking 800 ms and “Perth” taking 100 ms. Start the second search 50 ms after the first.',
        'Log the request number, query and completion time. Observe the older response replacing the newer list. Model loading, results, empty and error as distinct states.',
        'Increment a request counter on every search and on Clear. Capture its value before awaiting the response. Only the current request may change results, loading or errors. Cancel obsolete work in cleanup.',
      ],
      check: 'At 150 ms the Perth matches appear. At 800 ms they remain unchanged, even if the first request fails. Clearing mid-search leaves the initial list intact.',
      question: 'An AI patch checks that the response query matches the field. What breaks for “Sydney” → “Perth” → “Sydney”?',
      choices: [
        'Repeated queries always produce an empty response.',
        'A 300 ms debounce guarantees the two “Sydney” requests finish in order.',
        'The first “Sydney” can still overwrite the third request with older data.',
      ],
      correct: 2,
      explanation: 'The two requests have identical text but different identities. A sequence number distinguishes them. Debouncing reduces traffic while still allowing overlapping requests.',
      interview: 'Draw the timeline. Why would guarding only the success handler still allow a stale error or loading indicator?',
    },
    {
      title: 'Prove the race stays fixed',
      steps: [
        'Render the search page with Testing Library. Make the API mock ignore cancellation. Paste Sydney, replace it with Perth and resolve the Perth promise first.',
        'Assert the two Perth links and result count. Resolve the older promise, then repeat with a rejection. Add a case that clears the input before either response arrives.',
        'Temporarily remove the request guard to show a failing test. Restore it, record a browser network trace on a slow connection and attach both results to your pull request.',
      ],
      check: 'Your regression test fails on the old code and passes on the fix without real-time sleeps. Your demo includes a current request failing and a successful retry.',
      question: 'An AI-generated test checks that a Perth link appears once. Which assertion catches the original race?',
      choices: [
        'After both promises settle, check that the stale-only link is absent and the current result count is unchanged.',
        'Assert that the API mock received two requests.',
        'Snapshot the loading indicator before either response arrives.',
      ],
      correct: 0,
      explanation: 'The page briefly looked correct even with the bug. Checking the final visible state after the late response distinguishes a lasting fix from a transient success.',
      interview: 'Walk through the failing test and the browser trace. Which proves correctness and which helps you investigate latency?',
    },
  ],
  fullstack: [
    {
      title: 'Design a status editor that tells the truth',
      steps: [
        'Create a React card for application A17. Use a TypeScript union for Saved, Applied and Interview. Keep the saved status and the editable selection separate.',
        'Mock a save that takes one second. Disable duplicate saves while pending. On success, use the returned record. On failure, keep the draft available for retry.',
        'Start at Saved. Click Apply to open a mock employer page. Return, explicitly confirm submission and simulate a failed save. Retry with a successful response.',
      ],
      check: 'Opening Apply leaves A17 at Saved. After the failed request the card still says Saved and the draft says Applied. One retry updates the card.',
      question: 'An AI suggests setting Applied as soon as Apply opens. What evidence does the tracker have at that point?',
      choices: [
        'The employer accepted an application.',
        'The user completed the form if the new tab closed.',
        'The user followed a link. A separate confirmation is needed.',
      ],
      correct: 2,
      explanation: 'The user can abandon the form. Keep the click as a separate event so the tracker can distinguish interest from a reported submission.',
      interview: 'Demonstrate a failed save. Which UI elements reflect server data and which represent the user’s unsaved intent?',
    },
    {
      title: 'Save a change without losing a newer one',
      steps: [
        'Seed a local PostgreSQL database with A17 owned by Sam at Saved, version 3. In Express, validate the requested status and version. Read the owner ID from the signed-in session.',
        'Handle PATCH /applications/A17 with one conditional update matching ID, owner and version. Increment the version and return the updated row. Restrict normal transitions to the next stage.',
        'Submit version 3 as Sam, then advance to Interview at version 4. Replay the first request. Distinguish a stale owned row from an inaccessible row using an owner-scoped lookup.',
      ],
      check: 'Sam sees Applied at v4, then Interview at v5. Replaying v3 returns 409 and preserves Interview. Another account gets 404 and no record details.',
      question: 'An AI checks the version in a read before updating by ID alone. Two browser tabs read v3 together. What closes the gap?',
      choices: [
        'Include the expected version and owner in the update condition and inspect the affected row count.',
        'Refresh both tabs after each successful save.',
        'Send the owner in a hidden form field.',
      ],
      correct: 0,
      explanation: 'Both reads can pass before either write starts. Checking the version within the write lets only one update advance the row. Session identity also prevents trusting a client-supplied owner.',
      interview: 'Explain how you would handle a version conflict without disclosing that another account owns a record.',
    },
    {
      title: 'Recover from a lost save response',
      steps: [
        'Run the UI, Express API and PostgreSQL locally with containers. Add a repeatable seed command and a smoke test that saves A17 and reloads the page.',
        'In a test proxy, drop the response after the database commits Applied at v4. Show “Checking save” and fetch the latest record before offering a retry.',
        'Repeat while another tab advances A17 to Interview. Display the newer stage and ask the user to review the conflict. Record the browser requests beside the database versions.',
      ],
      check: 'After the dropped response, a reload shows Applied at v4. In the two-tab case both tabs can recover Interview at v5 without a backwards transition.',
      question: 'An AI suggests restoring Saved whenever the browser times out. Which recovery is safest?',
      choices: [
        'Immediately send Saved to keep the database aligned with the screen.',
        'Read the current server state and reconcile it with the draft.',
        'Assume success and discard the draft before reading the response.',
      ],
      correct: 1,
      explanation: 'A timeout leaves the write outcome uncertain. If the read also fails, preserve the draft and mark the status as unverified until the next successful read.',
      interview: 'Trace the request from button to database and back. Where could the user see a failure even though the write succeeded?',
    },
  ],
  backend: [
    {
      title: 'Recognise a retry in Python',
      steps: [
        'Model a confirmed submission with user, job and request key. Start a local record counter at 42. Simulate Sam confirming job J9 with key K7 twice after a connection drop.',
        'Use a dictionary indexed by (user, key). Store the normalised job ID and original record ID. Replay the saved result on a match. Reject a changed job under the same key.',
        'Write tests for Sam repeating K7, Sam reusing K7 for J8 and Lee using K7 independently. Sketch how much memory the dictionary needs for a million distinct requests.',
      ],
      check: 'Sam receives record 42 twice. Changing the job gives a conflict. Lee receives 43. Only two records exist, one for each user.',
      question: 'An AI proposes a set of previously seen keys. What information is missing for a safe replay?',
      choices: [
        'The caller, original request contents and saved result.',
        'Only the time taken to create the first record.',
        'Only a count of how many retries have arrived.',
      ],
      correct: 0,
      explanation: 'A bare key cannot separate users, detect changed intent or return the original ID. The dictionary demonstrates the contract, but loses its history on restart.',
      interview: 'Explain average lookup cost and memory growth. What changes if two Python processes receive K7 at the same time?',
    },
    {
      title: 'Make retries safe across API workers',
      steps: [
        'Build a local FastAPI endpoint to record confirmed applications. Derive the user from the session, validate the job ID and require a bounded, non-empty request key.',
        'Add a unique constraint on (user_id, request_key) in your practice PostgreSQL table. Try an insert with conflict handling. On conflict, read the committed row for this user and key and compare the original job.',
        'Fire two simultaneous requests for Sam, J9 and K7. Repeat with a changed job and then with another user. Return 201 for creation, 200 for replay and 409 for changed intent.',
      ],
      check: 'The concurrent pair returns the same record ID with one creation and one replay. The changed job returns 409. A second user gets an independent record.',
      question: 'An AI patch checks for an existing row before inserting. Why retain the database constraint?',
      choices: [
        'It turns all malformed inputs into HTTP 409 responses.',
        'It serialises every request from every user.',
        'Both workers can observe an empty result before either inserts.',
      ],
      correct: 2,
      explanation: 'The database arbitrates competing inserts for the same pair. The API still has to inspect the winning row and decide whether the retry is equivalent.',
      interview: 'Draw the two transactions. How would you test that a retry never returns another user’s application?',
    },
    {
      title: 'Test a crash between commit and reply',
      steps: [
        'Run two API containers against the same local database. Add a test-only pause after commit and before the response. Stop the first worker at the pause.',
        'Retry K7 through the second worker. Compare the database ID, row count and response. Repeat with a failure before commit and check that a retry can create the missing row.',
        'Log creation, replay and conflict counts without application details. Publish a sequence diagram and state how long keys are retained and what happens after expiry.',
      ],
      check: 'A crash after commit yields a replay of 42. A crash before commit in a fresh fixture yields one creation on retry. Both scenarios finish with one durable row.',
      question: 'An AI client generates a fresh random key for each retry. What should change?',
      choices: [
        'Use one fixed key for all jobs across the account.',
        'Generate a key once per intended operation and reuse it for transport retries.',
        'Generate a new key whenever the API worker restarts.',
      ],
      correct: 1,
      explanation: 'A new key looks like a new operation. A key shared by unrelated actions creates false conflicts. Separate business rules are needed if the same job must also be unique across different keys.',
      interview: 'What guarantee can you make about database rows? Would that guarantee extend to a separate email service?',
    },
  ],
  'data-engineer': [
    {
      title: 'Count applications without counting clicks as submissions',
      steps: [
        'Create a CSV with event ID, application ID, event type and event time. Give application A two Apply clicks and two confirmation events with different event IDs. Add a click for B.',
        'Load the five rows with Python. In SQL, group by application and record the earliest confirmation time. Keep every click available in a separate activity count.',
        'For this fixture, define the cohort as distinct applications with a click. Count how many of those applications also have a confirmation. Show the numerator and denominator alongside the percentage.',
      ],
      check: 'You have 3 clicks, 2 confirmation events and 1 confirmed application among 2 clicked applications. The sample share is 50%. An empty cohort displays “No data”.',
      question: 'An AI divides the two confirmation events by three clicks. Why does this answer a different question?',
      choices: [
        'Each application is guaranteed to have a single click.',
        'Repeated events give individual applications different weights.',
        'Removing duplicate event IDs would always give the intended denominator.',
      ],
      correct: 1,
      explanation: 'Each event here has its own ID. The cohort needs one row per application, so A contributes once to each side and B contributes only to the denominator.',
      interview: 'Explain why this sample measures reported submissions among clicked applications. What extra evidence would you need to measure interview outcomes?',
    },
    {
      title: 'Rebuild a cohort when a confirmation arrives late',
      steps: [
        'Put the five events on 4 June in Brisbane time. On 6 June ingest a late confirmation for B that occurred on 4 June. Save raw files by arrival date and retain both timestamps.',
        'Build a dbt staging model that deduplicates by event ID. Recompute the full history for affected application IDs and merge one row per application into the cohort model.',
        'Schedule ingest, transform and test tasks in Airflow. Rerun the 6 June input twice. Test unique application IDs, valid event types and confirmed counts no greater than cohort size.',
      ],
      check: 'The 4 June cohort changes from 1/2 to 2/2 once. Replaying the late file leaves 6 distinct events, 3 clicks and 2 application rows.',
      question: 'An AI filters new files to events that occurred after the last successful run. Which record disappears?',
      choices: [
        'B’s confirmation, because it occurred before the watermark but arrived later.',
        'Every click for A, because it has multiple events.',
        'Only rows whose event ID has already been seen.',
      ],
      correct: 0,
      explanation: 'Track new arrivals using ingestion time, then use event time to update the correct historical cohort. Reprocessing the affected IDs makes the correction repeatable.',
      interview: 'How would you show an analyst why last week’s figure changed? Which raw partitions and run IDs would you retain?',
    },
    {
      title: 'Reconcile a distributed report with a hand count',
      steps: [
        'Split the six events across two files so A is confirmed in both. Run a local Spark job that groups by application across files before counting. Compare with a warehouse SQL query on the same fixture.',
        'Add a later Interview event for A. Keep the first confirmation and latest stage in separate columns. Assign the cohort by first click in Brisbane time.',
        'Scale to 1,000 copies with unique application and event IDs per copy. Compare row counts, bytes scanned and run time. Include the small fixture and query plan in your portfolio.',
      ],
      check: 'Both engines show 2,000 clicked applications, 2,000 confirmed and 1,000 reaching Interview. A keeps its confirmation when the later stage arrives.',
      question: 'An AI adds daily file-level distinct counts to calculate the total confirmed applications. What could go wrong?',
      choices: [
        'The sum always drops applications that appear in one file only.',
        'The sum is exact whenever event IDs are unique.',
        'A appears in both files, so summing their counts can count A twice.',
      ],
      correct: 2,
      explanation: 'Distinct counts are additive only across disjoint sets. Reconcile the global application IDs before aggregating and verify the result against the small known example.',
      interview: 'Show the query plan. Which change reduced data movement, and how did you check that the resulting cohort stayed identical?',
    },
  ],
  devops: [
    {
      title: 'Catch a broken image before release',
      steps: [
        'Build a local container for a sample application tracker. Have /health return 200 when ready and /version identify v1. Verify a synthetic application can be read.',
        'Build v2 with a deliberately missing test configuration. Keep the process running but make /health return 503. Inspect the container logs and compare both versions with curl.',
        'Add a CI smoke test that waits up to 30 seconds for a 200 response, then checks the sample read. Fail the job on timeout, preserve sanitised logs and clean up the container.',
      ],
      check: 'v1 passes. v2 starts and stays running, but CI stops promotion after 30 seconds. The log points to the missing configuration without printing secret values.',
      question: 'An AI script treats any HTTP response as a successful deployment. Which check catches this failure?',
      choices: [
        'Check that the container is running.',
        'Check that the service accepts a TCP connection.',
        'Require the expected health status and verify the sample read.',
      ],
      correct: 2,
      explanation: 'A process can accept requests while returning 503. A bounded readiness check plus a representative read tests whether the tracker can actually serve users.',
      interview: 'Show the failing job. How would you distinguish a slow start from a configuration error without waiting indefinitely?',
    },
    {
      title: 'Rehearse a rollback with live traffic isolated',
      steps: [
        'In a disposable local Kubernetes cluster, deploy two v1 replicas. Use /health for readiness and a separate process check for liveness. Set maxUnavailable to 0 and maxSurge to 1.',
        'Roll out the broken v2 image in this sandbox. Inspect pod readiness, service endpoints and rollout status. Send sample reads through the service while the new pod returns 503.',
        'After a 60-second rollout timeout, explicitly undo the rollout. Confirm both ready pods report v1. Save the manifest diff and sketch which network and compute resources you would manage with Terraform.',
      ],
      check: 'v2 stays out of ready endpoints. Sample reads still reach v1. After rollback, two v1 replicas are ready and the failed revision has no active pods.',
      question: 'An AI suggests restarting the pod on every failed readiness check. What should happen while a required dependency is temporarily unavailable?',
      choices: [
        'Keep the pod out of traffic while it retries the dependency.',
        'Mark the pod ready so requests can test the dependency.',
        'Restart every replica simultaneously to reset all connections.',
      ],
      correct: 0,
      explanation: 'Readiness controls traffic. Restarting healthy processes during a shared dependency failure can increase load and delay recovery. Use a separate signal for a stuck process.',
      interview: 'Explain why the old replicas stayed available. What would you check if the cluster lacked capacity for the extra pod?',
    },
    {
      title: 'Show that the service recovered',
      steps: [
        'Repeat the v2 drill. Chart readiness failures by revision separately from user-facing errors. Tag each deployment and record the first failed check, rollback start and recovery time.',
        'At 10:02 the first probe fails. At 10:04 rollback begins. At 10:05 both v1 replicas are ready. Send 100 synthetic reads through the service during the drill and count failures.',
        'Write a one-page incident report with the configuration change, timeline, measured impact and a pre-deployment validation step. Include the rollback command and a repeatable recovery check.',
      ],
      check: 'The incident timeline shows 3 minutes from first failure to recovery and 1 minute from rollback start. With 100 successful reads, report 0/100 failed synthetic reads and label the sample.',
      question: 'An AI summary claims a three-minute customer outage because the v2 probe returned 503. What evidence would support a customer impact statement?',
      choices: [
        'The number of failed probes on the new pod alone.',
        'Request errors and latency on the serving path, with a time window and request count.',
        'The duration of the deployment job alone.',
      ],
      correct: 1,
      explanation: 'The old replicas may have served every request. A failed candidate and a customer outage are different events. Synthetic checks describe only the traffic they sampled.',
      interview: 'Present your incident report in one minute. What additional monitoring would detect a tracker that answers health checks but fails to save applications?',
    },
  ],
};

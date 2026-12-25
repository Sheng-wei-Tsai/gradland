export type RoleExperiment = {
  title: string;
  prompt: string;
  label: string;
  min: number;
  max: number;
  start: number;
  step: number;
  unit: string;
  presets: readonly [number, number, number];
  format?: (value: number) => string;
  run: (value: number, probesPass?: boolean) => {
    before: readonly [string, string, string];
    after: readonly [string, string, string];
    why: string;
  };
};

type Nodes = readonly [string, string, string];
type RunResult = ReturnType<RoleExperiment['run']>;

function clampInt(value: number, min: number, max: number): number {
  const n = Number.isFinite(value) ? Math.trunc(value) : min;
  return n < min ? min : n > max ? max : n;
}

function nodes(input: string, process: string, outcome: string): Nodes {
  return [input, process, outcome];
}

function result(before: Nodes, after: Nodes, why: string): RunResult {
  return { before, after, why };
}

function hitSave(y: number, top: number): boolean {
  return y >= top && y < top + 40;
}

const SEAT_EXAMPLES = [
  { token: 'false', kind: 'bool', flag: false, count: 0 },
  { token: '"1"', kind: 'str', flag: false, count: 0 },
  { token: 'true', kind: 'bool', flag: true, count: 1 },
  { token: '1', kind: 'int', flag: false, count: 1 },
  { token: '4', kind: 'int', flag: false, count: 4 },
  { token: '5', kind: 'int', flag: false, count: 5 },
] as const;

export const roleExperiments: Record<string, RoleExperiment> = {
  'frontend-0': {
    title: 'Where does the keyboard take you next?',
    prompt: 'Keep Perth selected. Correct the empty keywords first, then replace 12k with 80000. Predict where focus lands each time you press Save.',
    label: 'Fields corrected',
    min: 0, max: 2, start: 0, step: 1, unit: '',
    presets: [0, 1, 2],
    format: n => ['Neither', 'Keywords', 'Both'][n],
    run: value => {
      const n = clampInt(value, 0, 2);
      const input = ['Empty · 12k', 'react · 12k', 'react · 80000'][n];
      const first = n===0 ? 'Keywords' : 'Salary';
      if (n===2) return result(
        nodes(input, 'Checks pass', 'One request'),
        nodes(input, 'Clear errors', 'One request'),
        'Both fields now pass. Remove the error descriptions, then send the form once. Moving focus while the applicant is still typing would interrupt them.',
      );
      return result(
        nodes(input, 'Focus stays on Save', 'Tab skips to results'),
        nodes(input, 'First invalid field', 'Focus: '+first),
        n===0
          ? 'Both fields fail. Keywords comes first in the form, so move focus there and link the message to the input. The user can now Tab through Perth to Salary.'
          : 'Keywords now passes. Remove its stale error and take the applicant straight to Salary. Always jumping to the first input would make them search for the problem again.',
      );
    },
  },

  'frontend-2': {
    title: 'Can you still hit Save after the count appears?',
    prompt: 'Aim inside the 40 px button before the result count arrives. Keep your pointer still. Try 12 px from the top, then move down to 24 px.',
    label: 'Distance from the top of Save',
    min: 0, max: 39, start: 12, step: 1, unit: 'px',
    presets: [0, 24, 39],
    run: value => {
      const offset = clampInt(value, 0, 39);
      const top = 508 + 140;
      const finalTop = top + 24;
      const y = top + offset;
      const stableY = finalTop + offset;
      const hit = hitSave(y, finalTop);
      return result(
        nodes('Aim at y='+y, 'Save moves 24 px', hit ? 'Hit Save' : 'Miss Save'),
        nodes('Aim at y='+stableY, 'Space reserved', 'Hit Save'),
        'Both buttons finish at y=672 through 711. Without reserved space the click at '+y+(hit ? ' still lands inside.' : ' lands above the button.')+
          ' Reserving the count before you aim keeps the same '+offset+' px offset all the way to the click at '+stableY+'.',
      );
    },
  },

  'fullstack-0': {
    title: 'Which status will the next page load show?',
    prompt:
      'PATCH at 10:04:18 stored Applied version 4, but tag app:A17 still held Saved version 3. The applicant reloads 13 seconds later. Assume 60 seconds of cached life remain at the write. Compare waiting for expiry with invalidating just app:A17 immediately.',
    label: 'Seconds from the A17 write to the next GET',
    min: 0,
    max: 90,
    start: 13,
    step: 1,
    unit: 's',
    presets: [0, 13, 90],
    run: value => {
      const seconds = clampInt(value, 0, 90);
      const ttl = 60;
      const stale = seconds < ttl;
      const input = `A17 GET after ${seconds}s`;
      return result(
        nodes(
          input,
          stale ? 'HIT cache Saved v3' : 'TTL 60s expired',
          stale ? 'Paint Saved v3' : 'Paint Applied v4',
        ),
        nodes(input, 'expire tag app:A17', 'Paint Applied v4'),
        stale
          ? `SQL already holds Applied version 4, yet ${seconds}s after the write the tagged read can still HIT Saved version 3. Waiting for the 60 s TTL is the tempting delay, and this reload is still inside that window. Expiring only app:A17 makes the next GET read Applied version 4 at once.`
          : `After ${seconds}s the 60 s TTL has finally dropped the Saved copy, so even the unrepaired cache reads Applied version 4. That late refresh still failed the 13 s hard reload in the incident. Invalidating the tag at the write makes version 4 available immediately.`,
      );
    },
  },

  'fullstack-2': {
    title: 'The Offer write committed, then the acknowledgement vanished. What does a retry do?',
    prompt:
      'The first K7 PATCH stored Offer version 6 and the proxy dropped the response. The default is the incident one retry with K7 and If-Match 5. Compare a versioned UPDATE with no key lookup against replaying the stored K7 body.',
    label: 'Retries of key K7 after the lost Offer acknowledgement',
    min: 0,
    max: 4,
    start: 1,
    step: 1,
    unit: 'retries',
    presets: [0, 1, 4],
    run: value => {
      const retries = clampInt(value, 0, 4);
      if (retries === 0) {
        return result(
          nodes('K7 first Offer', 'Ack dropped, SQL v6', 'Timeout, Interview'),
          nodes('K7 first Offer', 'K7 stored Offer v6', 'Timeout, Interview'),
          'The first PATCH already committed Offer version 6, and the browser still shows Interview because the acknowledgement never arrived. A new key K8 with the updated version could create a second write. Keeping K7 with the stored 200 body is what makes the next retry safe.',
        );
      }
      return result(
        nodes(`K7 retry ${retries} Offer`, 'If-Match 5 vs v6', '412, card stale'),
        nodes(`K7 retry ${retries} Offer`, 'Replay stored K7', '200 Offer v6'),
        `Retry ${retries} still sends If-Match 5 after version 6 is stored, so a bare UPDATE matches zero rows and returns 412 while the card stays Interview. Painting Offer on every 412 would hide a real conflict if the phone had saved Rejected. Looking up K7 replays Offer version 6 and leaves SQL on version 6.`,
      );
    },
  },

  'backend-0': {
    title: 'Which JSON seat values survive a strict integer check?',
    prompt:
      'Choose a JSON value for seats. Compare the Python isinstance check with a rule accepting only whole numbers from 1 to 4. Pay attention to quotation marks.',
    label: 'JSON input',
    min: 0, max: 5, start: 2, step: 1, unit: '',
    format: n => SEAT_EXAMPLES[n].token,
    presets: [1, 2, 3],
    run: value => {
      const index = clampInt(value, 0, 5);
      const example = SEAT_EXAMPLES[index] ?? SEAT_EXAMPLES[2];
      const input = `seats ${example.token}`;
      const looseOk =
        example.kind !== 'str' &&
        (example.kind === 'bool' ? example.flag : example.count >= 1);
      const stored = example.kind === 'bool' ? 1 : example.count;
      const strictOk = example.kind === 'int' && example.count >= 1 && example.count <= 4;
      return result(
        nodes(
          input,
          looseOk ? 'isinstance int >= 1' : 'loose guard rejects',
          looseOk ? `201 stored ${stored}` : '422, zero rows',
        ),
        nodes(
          input,
          strictOk ? 'type int and 1 to 4' : 'strict type or range',
          strictOk ? `201 stored ${example.count}` : '422, zero rows',
        ),
        example.token === 'true'
          ? 'JSON true becomes Python True, and isinstance(True, int) plus True >= 1 stores seats 1 on booking 88. Keeping isinstance, or converting with int(True), still accepts that boolean. Requiring type int rejects request 41 before INSERT, while a later integer 1 still books.'
          : looseOk && !strictOk
            ? `Seats ${example.token} pass isinstance and >= 1, so the loose guard stores ${stored}. The workshop allows one to four seats per booking. Five exceeds that limit. The strict check keeps the type and then applies that inclusive range.`
            : strictOk
              ? `Seats ${example.token} are a real integer inside 1 to 4, so both guards can store ${example.count}. The repair is not a ban on booking. It only refuses booleans, strings and integers outside that range.`
              : `Seats ${example.token} already fail the loose >= 1 or isinstance check, and the strict check rejects them too. The dangerous hole is true, which looks like integer 1 after decoding. Keep type is int so false, "1" and true never share a stored row with seats 1.`,
      );
    },
  },

  'backend-2': {
    title: 'If outbox event 7 is delivered more than once, how many confirmations remain?',
    prompt:
      'Booking 91 writes outbox 7, the consumer inserts confirmation 19, then a crash redelivers event 7. The default 2 is that incident pair of sends. Compare inserting on every delivery with a durable inbox keyed by event id.',
    label: 'Deliveries of outbox event 7 for booking 91',
    min: 0,
    max: 5,
    start: 2,
    step: 1,
    unit: 'sends',
    presets: [0, 2, 5],
    run: value => {
      const sends = clampInt(value, 0, 5);
      const inboxKept = sends === 0 ? 0 : 1;
      const input = `event 7 x ${sends} sends`;
      return result(
        nodes(input, 'Insert each delivery', `${sends} confirmation${sends === 1 ? '' : 's'}`),
        nodes(input, sends === 0 ? 'Inbox still empty' : 'Inbox wins once', `${inboxKept} confirmation${inboxKept === 1 ? '' : 's'}`),
        sends === 0
          ? 'No message has reached the consumer. Marking event 7 as sent before publishing it could lose the notification if the process crashes. Leave it pending until delivery is acknowledged.'
          : `At-least-once delivery sent event 7 ${sends} time${sends === 1 ? '' : 's'}, and a consumer with no inbox writes ${sends} confirmation${sends === 1 ? '' : 's'} for booking 91. A process-local set forgets event 7 after restart, so confirmation 20 can still appear. Inserting event 7 into inbox with UNIQUE(event_id) keeps one confirmation, id 19 on the first win.`,
      );
    },
  },

  'data-engineer-0': {
    title: 'If J10 gains skills, does the Brisbane funnel still count four applications?',
    prompt:
      'On 18 Dec Brisbane, A101 has two confirmations and J10 starts with SQL, Python and dbt. The default 3 is that incident skill count. The broken join copies rows per skill; the repair counts distinct application ids and leaves job_skills out of this rate.',
    label: 'Skill tags on job J10',
    min: 1,
    max: 6,
    start: 3,
    step: 1,
    unit: 'skills',
    presets: [1, 3, 6],
    run: value => {
      const skills = clampInt(value, 1, 6);
      const joinRows = 3 * skills + 3;
      const joinConfirmed = 3 * skills + 2;
      const input = `J10 has ${skills} skills`;
      return result(
        nodes(input, `Fan-out ${joinRows} rows`, `${joinConfirmed}/${joinRows} flagged`),
        nodes(input, 'Distinct 4 apps', '3/4 confirmed'),
        `A101 still has C1 and C2, so ${skills} J10 skills make ${2 * skills} rows for that application and ${joinRows} join rows in total. COUNT(*) then publishes ${joinRows} applications and ${joinConfirmed} confirmed flags, while the hand count stays 4 clicked and 3 confirmed. Distinct ids keep C2 in the raw table and stop the skill join from inflating either side of the rate.`,
      );
    },
  },

  'data-engineer-2': {
    title: 'Brisbane was stored twice and Sydney is missing. What does 18 Dec publish?',
    prompt:
      'Raw 18 Dec is Brisbane clicked 2 confirmed 1 and Sydney clicked 1 confirmed 1. The default 2 is R41 plus R42, with no Sydney row. Compare SUM of stored slices with an atomic rebuild keyed by city and local day.',
    label: 'Stored Brisbane 18 Dec partition copies',
    min: 0,
    max: 4,
    start: 2,
    step: 1,
    unit: 'copies',
    presets: [0, 2, 4],
    run: value => {
      const copies = clampInt(value, 0, 4);
      const sumClicked = 2 * copies;
      const sumConfirmed = copies;
      if (copies===0) return result(
        nodes('No partitions', 'SUM over no rows', 'NULL totals'),
        nodes('No partitions', 'Rebuild from events', '3 clicks · 2 confirmed'),
        'Neither city has a stored row. SQL SUM returns NULL on empty input. Check raw data first. Brisbane contributes two clicks and one confirmation, Sydney one of each.',
      );
      const input = `${copies} Brisbane copies`;
      return result(
        nodes(input, 'SUM skips Sydney', `${sumClicked} clicks · ${sumConfirmed} confirmed`),
        nodes(input, 'Rebuild 2 city rows', '3 clicks · 2 confirmed'),
        copies === 2
          ? 'SUM adds 2 + 2 = 4 clicked and 1 + 1 = 2 confirmed, and confirmed 2 matches the hand count only because Brisbane 1 was doubled and Sydney 1 was missing. A confirmed-only check would ship that coincidence. Replacing each city-day once, then backfilling Sydney from A202, publishes 3 clicked and 2 confirmed.'
          : `With ${copies} Brisbane cop${copies === 1 ? 'y' : 'ies'} and no Sydney row, SUM reports clicked ${sumClicked} and confirmed ${sumConfirmed}. Publishing Sydney as zero would treat a missing partition as an empty day, even though raw events still hold A202. The atomic rebuild writes Brisbane 2 and 1 plus Sydney 1 and 1, then reconciles distinct ids to 3 and 2.`,
      );
    },
  },

  'devops-0': {
    title: 'When is the search index too old to serve?',
    prompt:
      'Readiness allows index_age_s from 0 to 120 inclusive. The default 420 is the 14:08:04Z probe after last_ok 14:01:04Z. /live stays 200. Compare treating liveness as readiness with keeping /ready closed until the age is at most 120.',
    label: 'Search index age',
    min: 0,
    max: 600,
    start: 420,
    step: 1,
    unit: 's',
    presets: [0, 120, 600],
    run: value => {
      const age = clampInt(value, 0, 600);
      const ready = age <= 120;
      const input = `index age ${age} s`;
      return result(
        nodes(input, '/live still 200', ready ? 'Search 200 fresh' : 'Search 200 stale'),
        nodes(input, ready ? `${age} <= max 120` : `${age} > max 120`, ready ? '/ready 200 hits 17' : '503 · No ready pods'),
        ready
          ? `Age ${age}s is inside the inclusive 0 to 120 s gate, so /ready can return 200 and the Perth nurse search can return hits=17. /live was already 200 during the incident, which is why liveness alone is a tempting but weaker check. Keep the age test on /ready so a later stall still removes the pod from the Service.`
          : `Age ${age}s is past 120, so /ready must stay 503 and the endpoint slice stays ready=0. Pointing readiness at /live, or raising max_age_s to 600, would send search traffic at a stale index while last_ok stayed 14:01:04Z. Refresh the indexer until the age is 120 or less, and leave /live as the restart check only.`,
      );
    },
  },

  'devops-2': {
    title: 'Readiness is green. Can v15 stay after these failed searches?',
    prompt:
      'The service has 90 failures left in its budget. Replay 120 requests with two ready pods. Change the failure count and independently rerun the 20 synthetic searches.',
    label: 'Failed requests out of 120',
    min: 0, max: 120, start: 120, step: 1, unit: '',
    presets: [0, 2, 120],
    run: (value, probesPass=false) => {
      const failed = clampInt(value, 0, 120);
      const remaining = 90 - failed;
      const ratio = failed / 120;
      const blockers = [
        ...(!probesPass ? ['the synthetic checks failed'] : []),
        ...(ratio>0.01 ? ['the error rate exceeds 1%'] : []),
        ...(remaining<=0 ? ['no failure budget remains'] : []),
      ];
      const input = failed+'/120 failed';
      return result(
        nodes(input, '2 pods ready', 'Keep v15'),
        nodes(input, (probesPass ? 20 : 0)+'/20 checks pass', blockers.length ? 'Restore v14' : 'Keep v15'),
        'The error rate is '+(ratio*100).toFixed(2)+'% and the budget balance is '+remaining+'. '+
          (blockers.length ? 'Roll back because '+blockers.join(' and ')+'. Readiness alone only tested a database ping.'
            : 'All four checks pass. Two failed requests would raise the rate above 1% even with a healthy budget.'),
      );
    },
  },
};

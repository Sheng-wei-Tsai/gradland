import type { Skill } from '../skill-paths';
import type { SkillContent } from '../skill-content';

type Module = SkillContent & { id: string; name: string; repo: string; project: string };

// All five extensions can be done with local fixtures and recorded outputs.
const modules: Record<string, Module> = {
  'junior-frontend': {
    id: 'ai-interface', name: 'Accessible AI interfaces', repo: 'vercel/ai',
    realWorld: 'A community events site suggests a weekend itinerary. The response arrives in fragments and may contain a cancelled event. A user needs to stop the response, inspect the original source and keep their own edits.',
    takeaways: ['Keep drafts separate from accepted text.', 'Announce a small number of meaningful changes.', 'Render references from the trusted catalogue.'],
    topics: [
      { id: 'stream', text: 'Handle a partial answer', detail: 'Model the response as a sequence of states. A stream can close without completing. Keep the unfinished draft visible with a retry action and a clear label.', example: 'idle → streaming → interrupted → retrying → complete\nFixture: emit “South”, then close. The draft stays incomplete.' },
      { id: 'cancel', text: 'Stop stale chunks', detail: 'Give each request an identity. Stop cancels the request and invalidates its ID. Replay a delayed chunk after the next request has started.', example: 'if (activeId !== chunk.requestId) return;\nsetDraft(old => old + chunk.text);' },
      { id: 'announce', text: 'Test with a screen reader', detail: 'Keep a status region mounted. Update it on start, stop or completion, leaving the streamed prose in a separate reading region. Confirm that keyboard focus stays on the initiating control.', example: '<p role="status">Draft ready. Two events suggested.</p>\n<button>Review draft</button>' },
      { id: 'references', text: 'Check references before linking', detail: 'Resolve returned IDs against known event records. A missing or archived record gets an unavailable label. Do not render generated HTML or invent a destination.', example: 'Known IDs: [12, 18]   Suggested IDs: [18, 31]\nResult: one catalogue link, one unavailable event' },
      {
        format: 'interview',
        id: 'review-edit', text: 'Interview practice · Protect a local edit',
        detail: 'An AI suggests replacing the itinerary whenever the active request finishes. Replay this mock stream with the keyboard and explain why checking the request ID alone would lose an edit.',
        example: `Start A with “Ferry” at revision 1.
Type “Ferry at 9” → revision 2.
A finishes with “Market at 10”.

A is current but used revision 1.
Keep “Ferry at 9” in the editor.
Show “Market at 10” as a draft.
Announce “Draft ready” once.

Record the text and focus after A.
Focus stays in the editor.
What if the user selects Apply?
Replace the text and advance to v3.`,
      },
    ],
    project: 'Record the draft, cancel and retry flows with a mock stream. Include a keyboard walkthrough and a test proving that a late response cannot overwrite an edited itinerary. You could develop this into a specialisation in accessibility for conversational interfaces.',
  },
  'junior-fullstack': {
    id: 'ai-approval', name: 'Human approval for AI actions', repo: 'langchain-ai/langgraph',
    realWorld: 'A booking assistant can suggest a workshop, but the customer must approve the exact session before a seat is reserved. Build the flow with a fake model and an in-memory reservation service.',
    takeaways: ['Keep suggestions separate from writes.', 'Bind approval to a specific version.', 'Recheck availability when committing.'],
    topics: [
      { id: 'proposal', text: 'Extract a typed proposal', detail: 'Limit a proposal to a known session and a small seat count. Reject fractional quantities, unknown fields and invented session IDs. Derive the account from the signed-in session.', example: 'Input: “Two places on Friday”\nDraft: {"sessionId":"F1","seats":2}\nMissing session? Ask which Friday.' },
      { id: 'preview', text: 'Make the decision visible', detail: 'Show the venue, local time, seat count and cancellation terms from the catalogue. A correction produces a new version that needs approval again.', example: 'Preview v3: F1, 2 seats → Edit to 1 seat → v4\nConfirm v3 against v4 → reject and show the new preview' },
      { id: 'commit', text: 'Handle competing customers', detail: 'At confirmation, check ownership, version and capacity in one transaction. Return a fresh availability choice if the last seat was taken.', example: 'Free seats: 1. Two customers confirm simultaneously.\nExpected: one reservation, one unavailable response, zero free seats.' },
      { id: 'repeat', text: 'Replay an interrupted confirmation', detail: 'Persist the outcome against a request key scoped to the account. Reusing that key with different details should surface a conflict.', example: 'Confirm v4 with key K → booking B7\nRepeat the identical request with K → B7\nBooked rows for this request → 1' },
      {
        format: 'interview',
        id: 'review-retry', text: 'Interview practice · Recover a lost receipt',
        detail: 'An AI suggests checking capacity first on every retry. Use a fake booking service to drop the first reply, then explain why a sold-out message would mislead this customer.',
        example: `F1 has one seat. Ana confirms v4.
Key K → B7 booked → reply lost.
Ana repeats v4 with K for F1.

B7 took the last seat. Look up K
for Ana and match the saved input
before checking new availability.
Return B7 again.

Show the booking and seat counts.
1 booking, 0 free, 1 seat taken.
What if Ana reuses K for F2?
Return a conflict. Leave F2 alone.`,
      },
    ],
    project: 'Make a booking preview and an approval endpoint. Demonstrate stale approvals, a lost reply and two users competing for one seat. Publish the state diagram alongside the tests. You could specialise in designing approval flows for AI agents.',
  },
  'junior-backend': {
    id: 'ai-tools', name: 'Reliable tools for AI assistants', repo: 'openai/openai-agents-python',
    realWorld: 'A roster assistant answers availability questions using a read-only service. The service must keep explanations accurate when a shift is ambiguous, full or unavailable.',
    takeaways: ['Give each tool a narrow contract.', 'Distinguish unknown from empty.', 'Test tool selection separately from wording.'],
    topics: [
      { id: 'contract', text: 'Define the smallest useful tool', detail: 'Make the date and location explicit. Resolve relative dates in the venue’s time zone. Ask a question when the site cannot be identified.', example: 'list_shifts(site="BNE", local_date="2026-04-08")\n→ [{"id":"S1","places":2}]' },
      { id: 'boundary', text: 'Keep authority in application code', detail: 'Use synthetic crews A and B. Resolve the caller’s crew on the server and limit the returned fields to the ones needed for the answer.', example: 'Caller belongs to A. Fixtures contain 2 shifts for A and 3 for B.\nExpected: exactly 2 shifts, no names or contact details.' },
      { id: 'timeouts', text: 'Report missing evidence honestly', detail: 'Budget one short retry for a temporary failure of a read-only operation. Return an explicit unavailable outcome when time runs out.', example: '200 + [] → “No shifts available.”\nTimeout + timeout → “Availability could not be checked.”' },
      { id: 'replay', text: 'Evaluate the route and the result', detail: 'Replay a labelled set of questions with fixed service replies. Compare the selected tool and arguments before reading the generated summary. Record unsupported details separately.', example: '10 cases → 9 correct tool choices → 8 correct arguments\nEnd-to-end argument accuracy: 8/10. Inspect both failures.' },
      {
        format: 'interview',
        id: 'review-coverage', text: 'Interview practice · Check a partial roster',
        detail: 'A worker asks about two sites on 8 April 2026. An AI loops over the returned shifts and reports “No shifts at either site”. Stub both calls and show which part of that answer the service can support.',
        example: `Brisbane → 200 with []
Ipswich → timeout twice

Only Brisbane returned a roster.
Keep the outcome for each site
before combining any shift lists.
“No shifts in Brisbane. Could not
check Ipswich.”

Show the call log for 8 April.
Brisbane × 1, Ipswich × 2.
What if the retry finds S2 open?
Report S2 at Ipswich and keep
Brisbane empty.`,
      },
    ],
    project: 'Publish a fake roster service, a ten-case replay file and a failure report. Include at least one question that needs clarification and one unavailable service. You could specialise in testing how AI agents choose and use tools.',
  },
  'junior-data-engineer': {
    id: 'ai-retrieval', name: 'Retrieval quality and data lineage', repo: 'vibrantlabsai/ragas',
    realWorld: 'A retail assistant cites a superseded refund policy. Trace the answer to a specific document version and determine whether the wrong text was retrieved or the right text was misread.',
    takeaways: ['Store provenance with each passage.', 'Separate retrieval failures from answer errors.', 'Include questions with no supported answer.'],
    topics: [
      { id: 'lineage', text: 'Keep versions and effective dates', detail: 'Store the document ID, version, effective date and section beside each passage. Select versions using the purchase date when the policy says that date governs.', example: 'returns-v1: before 1 July, 14 days\nreturns-v2: from 1 July, 30 days\n30 June purchase → v1, even if asked in August' },
      { id: 'gold', text: 'Build a reference set', detail: 'Write questions before choosing a retrieval method. Map answerable questions to acceptable source IDs. Keep unanswerable questions for a separate check.', example: 'Q1 “June return window?” → [returns-v1]\nQ2 “Exchange rules in NZ?” → no source in this AU collection' },
      { id: 'hit-rate', text: 'Measure retrieval at three results', detail: 'For each answerable question, check whether any of the first three results contains an accepted source. Count each question only once.', example: '4 answerable questions. Hits: [true, false, true, true]\nHit rate at 3 = 3/4. Report no-source questions separately.' },
      { id: 'grounding', text: 'Trace a wrong answer', detail: 'Keep the question, retrieved versions, quoted evidence and decision in an evaluation table. If the correct version appears but the number is wrong, test how the answer selects evidence.', example: 'Retrieved: v1 and v2. Answer: 30 days for June.\nRetrieval hit: yes. Supported answer: no. Expected: 14 days.' },
      {
        format: 'interview',
        id: 'review-ranking', text: 'Interview practice · Audit a retrieval score',
        detail: 'An AI counts each matching passage as a hit and claims both test questions passed. Recalculate the hit rate at three results for these fictional returns policies, then show how a duplicate hides a miss.',
        example: `Purchase    Gold   Ranked results
30 Jun      v1     v1a, v1b, v2a
 1 Jul      v2     v1a, v1b, FAQ

Join passages to policy versions.
v1a and v1b both belong to v1.
Count once per question.
30 Jun → hit, 14 days
 1 Jul → miss, no support
Save both rows. Hit rate = 1/2.

What if v2a ranks third for July?
Hit rate = 2/2. Check separately
that the answer gives 30 days.`,
      },
    ],
    project: 'Create two fictional policy versions and ten labelled questions. Compare two passage sizes, record retrieval hits and unsupported answers, then explain the most costly failure. You could specialise in evaluating retrieval for AI search.',
  },
  'junior-devops': {
    id: 'ai-operations', name: 'AI service reliability and cost', repo: 'Arize-ai/phoenix',
    realWorld: 'A model change speeds up the median request but leads to more retries. Use synthetic traces to decide whether to roll out the new version or return to the previous one.',
    takeaways: ['Compare the same workload.', 'Account for failed attempts in cost.', 'Rehearse fallback and rollback separately.'],
    topics: [
      { id: 'trace', text: 'Trace the full request', detail: 'Attach a request ID, model version, timing and outcome to each step. Avoid retaining raw prompts, private documents and credentials.', example: 'request R7 | retrieval 80 ms | inference 900 ms | check 20 ms\nSequential total: 1,000 ms. Longest span: inference.' },
      { id: 'unit-cost', text: 'Price a successful task', detail: 'Sum the cost of all attempts, including retries. Divide by successful tasks. If no tasks succeed, report the incident and leave unit cost undefined.', example: 'Synthetic run: 120 attempts cost $6 for 80 completed tasks.\n$6 / 80 = $0.075 per completed task.' },
      { id: 'gate', text: 'Set release criteria before testing', detail: 'Use a fixed benchmark with a latency budget and a minimum task pass count. A fast response that fails the task still counts as a failure.', example: 'Example policy: at least 48/50 pass and p95 below 2 s.\nCandidate: 46/50 pass, p95 1.3 s → hold release.' },
      { id: 'degrade', text: 'Rehearse a safe fallback', detail: 'Simulate an unavailable model in staging. Keep manual search usable, flag the degraded state and record when the previous version is restored.', example: 'Model unavailable → show catalogue search → alert operator\nRestore previous version → replay benchmark → resume service' },
      {
        format: 'interview',
        id: 'review-latency', text: 'Interview practice · Find the hidden delay',
        detail: 'An AI recommends releasing a model because every attempt took under two seconds. Replay 50 successful mock tasks and calculate the nearest-rank p95 from the time each user waited, including retries.',
        example: `47 tasks × 1 attempt of 0.8 s
 3 tasks × 2 attempts of 1.2 s
No delay between attempts.

Sort the 50 task durations.
Rank = round up(0.95 × 50) = 48
Task at rank 48 took 2.4 s.
Hold release. Budget is p95 < 2 s.

Show 53 spans grouped by task ID
and the 50/50 pass count.
What if only two tasks retry?
Rank 48 takes 0.8 s. Both gates
pass, but two users wait 2.4 s.`,
      },
    ],
    project: 'Compare two recorded model runs in a local dashboard. Add a release decision, a cost calculation and a runbook showing how to return to the last known good version. You could specialise in reliability engineering for model inference.',
  },
};

export function aiSkill(pathId: string): Skill {
  const m = modules[pathId];
  return {
    id: m.id, name: m.name, description: m.realWorld, why: m.takeaways.join(' '),
    topics: m.topics.map(topic => topic.text), project: m.project, estimatedDays: 3,
    resources: [{ title: m.repo + ' on GitHub', url: 'https://github.com/' + m.repo, type: 'practice', free: true }],
  };
}

export const aiLessons: Record<string, SkillContent> = Object.fromEntries(
  Object.values(modules).map(({ id, realWorld, takeaways, topics }) => [id, { realWorld, takeaways, topics }]),
);

export const incidents = [
  {
    title: 'Trace a search 503 from ingress to readiness',
    brief:
      'You are on a local lab copy of the Gradland job search service. Ingress is the edge proxy that accepts GET /v1/jobs. A Service is the stable name that should forward to ready pods. Readiness is the probe that decides whether a pod may receive user traffic. At 14:08:03Z a nurse search in Perth returned 503. The process is still Running. Trace rid js-441 through ingress, the Service endpoints and the readiness probe before you change anything. Use the fixture logs only. Do not restart pods or edit a live cluster.',
    evidence: `14:01:04Z indexer last_ok docs=12840
14:02:51Z ingress rid=js-438 GET /v1/jobs?q=nurse&city=perth status=200 hits=17
14:08:03Z ingress rid=js-441 GET /v1/jobs?q=nurse&city=perth status=503 bytes=0
14:08:03Z ingress upstream=jobs-search:8080 error=no_live_upstreams
14:08:03Z endpointslice jobs-search-k2m selector=app=jobs-search ready=0
14:08:04Z pod jobs-search-6d4b8-p2n phase=Running restarts=0 labels=app=jobs-search
14:08:04Z probe liveness GET /live pod=jobs-search-6d4b8-p2n status=200
14:08:04Z probe readiness GET /ready status=503 index_age_s=420 max_age_s=120`,
    flow: ['ingress 503', 'service empty', 'ready probe 503'],
    trace: [
      'Ingress recorded rid js-441 as status 503 with bytes=0 and error no_live_upstreams for jobs-search:8080.',
      'Endpoint slice jobs-search-k2m kept selector app=jobs-search and showed ready=0, even though rid js-438 had returned 200 at 14:02:51Z.',
      'Readiness GET /ready returned 503 because index_age_s=420 exceeded max_age_s=120, while /live stayed 200.',
    ],
    diagnose: {
      question:
        'At 14:08:04Z the only pod is Running with restarts=0 and /live returns 200. /ready returns 503. A client repeats GET /v1/jobs?q=nurse&city=perth. What do you predict?',
      choices: [
        'Ingress returns 200 from the Running pod because /live already passed.',
        'Ingress returns 503 because jobs-search currently has zero ready endpoints.',
        'Ingress holds the new request until index_age_s falls back to 120.',
      ],
      correct: 1,
      hints: [
        'Separate a process that answers /live from a pod that the Service is willing to use.',
        'Read the endpoint slice line and the ingress error on the same second as rid js-441.',
      ],
      reasons: [
        'A 200 on /live only proves the process answered the liveness probe. Counterexample: at 14:08:04Z /live was 200 and rid js-441 still received 503 with bytes=0.',
        'The slice showed ready=0, ingress logged no_live_upstreams, and js-441 failed immediately. With no ready endpoint, the repeated search takes the same path and returns 503.',
        'Ingress does not park user searches until the index refreshes. Counterexample: js-441 already finished at 14:08:03Z with bytes=0 rather than waiting for a later 200.',
      ],
      explanation:
        'Start with the last good search. At 14:02:51Z rid js-438 returned 200 with hits=17, because 14:02:51Z minus last_ok 14:01:04Z is 107 seconds, still under max_age_s 120. The indexer then stalled. At 14:08:03Z the age was 419 seconds, and the 14:08:04Z probe recorded index_age_s=420. Readiness returned 503, the slice showed ready=0, and ingress had no live upstream. Liveness stayed 200, so the process was up, but search traffic had nowhere safe to go. The next identical GET therefore returns 503 until /ready can return 200.',
    },
    repair: {
      question:
        'Keep stale listings off the search path. Do not restart a process whose /live is 200. Which repair restores search without treating a 420 second index as fresh?',
      choices: [
        'Keep /ready failing and refresh the index until index_age_s is at most 120.',
        'Point the readiness probe at /live so the Running pod rejoins the Service.',
        'Raise max_age_s from 120 to 600 so a 420 second index still looks fresh.',
      ],
      correct: 0,
      hints: [
        'The 503 is the readiness gate doing its job. Ask what must become true before that gate should open.',
        'Compare 420 with max_age_s 120. Ask whether the repair produces a newer last_ok than 14:01:04Z.',
      ],
      reasons: [
        'Refreshing the indexer moves last_ok forward. When index_age_s is 120 or less, /ready returns 200, the slice can show ready=1, and ingress can send search traffic to a current index.',
        'Pointing readiness at /live would mark the pod ready while the index is still 420 seconds old. Counterexample: /live was already 200 at 14:08:04Z, and serving then would have returned stale nurse listings as if they were current.',
        'Raising max_age_s to 600 would make 420 look acceptable without a new indexer write. Counterexample: last_ok would remain 14:01:04Z, so a Perth nurse search could hide roles that closed after that snapshot.',
      ],
      explanation:
        'The repair has to satisfy two facts in the fixture. First, 420 is greater than 120, so /ready must stay 503 until a new indexer success exists. Second, /live is already 200, so a restart does not create a fresher index and would only add downtime. After last_ok moves to within 120 seconds, /ready returns 200 with docs=12840, the endpoint slice can list ready=1, and GET /v1/jobs can return 200 again. Changing the probe path or the age limit would reopen traffic while last_ok stayed 14:01:04Z.',
    },
    patch: `# Local Python fixture. Never mark a failed refresh as fresh.
def refresh(state, rebuild, now):
    docs = rebuild()
    if not docs:
        return state
    return {"docs": docs, "last_ok": now}

def ready(state, now):
    age = now - state["last_ok"]
    return 200 if state["docs"] and 0 <= age <= 120 else 503

old = {"docs": ["stale"], "last_ok": 0}
assert ready(refresh(old, lambda: [], 420), 420) == 503
fixed = refresh(old, lambda: ["Perth"] * 12840, 420)
assert ready(fixed, 420) == 200
assert ready(fixed, 541) == 503`,
    verify:
      'Replay the local fixture only. Input A: last_ok 420 seconds ago, max_age_s 120, query q=nurse and city=perth. Expect GET /ready 503, endpointslice ready=0, and GET /v1/jobs status 503. Input B: last_ok 18 seconds ago, same query. Expect GET /ready 200 with docs=12840, endpointslice ready=1, and GET /v1/jobs status 200 with hits=17. Input C: last_ok 107 seconds ago, matching rid js-438. Expect status 200. If Input A returns 200, the age gate is open too early.',
    stretch:
      'Change the constraint to two replicas. Pod jobs-a has index_age_s=18 and ready=true. Pod jobs-b has index_age_s=420 and ready=false. Send 20 local GET /v1/jobs requests through the Service. Then run a second fixture where both ages are 420.',
    rubric:
      'Pass only if the mixed fixture returns 20/20 status 200, every upstream identity is jobs-a, jobs-b stays ready=false, and the both-stale fixture returns 20/20 status 503 with ready=0. Record last_ok, index_age_s and the 20 status codes. A run that sends any request to jobs-b fails.',
  },
  {
    title: 'Catch memory exhaustion in a rolling surge',
    brief:
      'The indexer recovered and search is serving again. A rolling deployment is now replacing jobs-search v14 with v15. maxSurge is the extra pod count allowed above the desired replicas. maxUnavailable is how many desired pods may be down. The local node lab-worker has 768 MiB allocatable memory, meaning that is the memory pods may use. v15 raises its limit to 384 MiB and loads a larger in-memory cache. Read the surge, the node total and the ready count. Stay on fixture logs. Do not drain the node or apply a live rollout.',
    evidence: `14:31:00Z node lab-worker allocatable_mem_mi=768
14:31:00Z rollout v14 to v15 replicas=2 maxSurge=1 maxUnavailable=0
14:31:01Z pod v14-a rss_mi=241 limit_mi=256 ready=true
14:31:01Z pod v14-b rss_mi=244 limit_mi=256 ready=true
14:31:06Z pod v15-c rss_mi=312 limit_mi=384 ready=false
14:31:07Z node used_mi=797 available_mi=0
14:31:07Z pod v14-b reason=OOMKilled rss_mi=244
14:31:08Z endpointslice jobs-search ready=1 addr=v14-a`,
    outcome: `14:31:09Z ingress js-620 GET /v1/jobs status=200 latency_ms=840
14:31:10Z ingress js-621 GET /v1/jobs status=503 error=upstream_timeout`,
    flow: ['surge starts', 'memory hits cap', 'ready falls to 1'],
    trace: [
      'The 14:31:00Z rollout kept replicas=2 and added surge pod v15-c, so three pods tried to run together.',
      'RSS 241 + 244 + 312 = 797 MiB, which is 29 MiB above allocatable_mem_mi=768, and the node recorded available_mi=0.',
      'After v14-b was OOMKilled, the slice fell to ready=1 addr=v14-a, js-620 returned 200 in 840 ms, and js-621 timed out with 503.',
    ],
    diagnose: {
      question:
        'v14-b is gone, v15-c is Running at rss_mi=312 and still ready=false, and only v14-a is serving. What do you predict if the surge continues on this 768 MiB node?',
      choices: [
        'The Service still has two ready v14 pods because maxUnavailable is 0.',
        'v15-c becomes ready at once because its memory limit is 384 MiB.',
        'Search remains on v14-a alone, and another spike can drop ready to 0.',
      ],
      correct: 2,
      hints: [
        'maxUnavailable describes voluntary rollout steps. It does not replace a pod the kernel already killed.',
        'Add 241 and 312. Then ask what happens to the next request if v14-a stalls while v15-c is still unready.',
      ],
      reasons: [
        'maxUnavailable=0 stops the controller from deleting a healthy v14 pod on purpose. Counterexample: v14-b still shows reason=OOMKilled, and the slice already shows ready=1.',
        'A 384 MiB limit only caps v15-c. It does not make the pod ready, and it does not create node memory. Counterexample: at 14:31:06Z v15-c was already at 312 MiB with ready=false.',
        'Only v14-a is ready, and 241 + 312 = 553 MiB fits for now. If v14-a climbs or stalls, js-621 has already shown a 503, and ready can fall from 1 to 0 because v15-c is not in the serving set.',
      ],
      explanation:
        'Count the surge first. Desired replicas are 2 and maxSurge is 1, so v14-a, v14-b and v15-c ran together. Their RSS values 241, 244 and 312 add to 797 MiB, which is 29 MiB over the 768 MiB node. The kernel killed v14-b at rss_mi=244. The slice then listed ready=1 addr=v14-a. js-620 still returned 200, but latency rose to 840 ms, and js-621 returned 503 with upstream_timeout. v15-c cannot take traffic while ready=false. Search therefore depends on one old pod, and a further stall can remove the last ready endpoint.',
    },
    repair: {
      question:
        'The local node stays at 768 MiB. Keep at least one v14 replica serving, and send no traffic to an unready pod. Which repair lets a later surge fit without repeating the 797 MiB peak?',
      choices: [
        'Raise allocatable memory above 797 MiB so the current surge can finish.',
        'Stop the surge, restore two v14 pods, and cap v15 peak RSS at 240 MiB.',
        'Set maxUnavailable to 1 and delete v14-a to free memory for v15-c.',
      ],
      correct: 1,
      hints: [
        'The constraint freezes the node size, so a repair that needs more than 768 MiB is out of scope for this lab.',
        'Add the two v14 RSS values to the proposed v15 peak, then compare that sum with allocatable_mem_mi=768.',
      ],
      reasons: [
        'A larger node would hide the 797 MiB peak, but this lab keeps allocatable_mem_mi=768. Counterexample: the same 312 MiB cache would still OOM a second 768 MiB worker during the next surge.',
        'Stopping the surge returns the fixture to two v14 pods. A 240 MiB v15 peak makes 241 + 244 + 240 = 725 MiB, which is under 768, and maxUnavailable=0 keeps a v14 pod serving until v15 is ready.',
        'Deleting v14-a frees memory and also removes the last ready endpoint, because v15-c is still ready=false. Counterexample: js-620 was the 200 that v14-a served after v14-b died.',
      ],
      explanation:
        'Work the arithmetic on the whiteboard. The failed surge used 241 + 244 + 312 = 797 MiB and exceeded 768. Restoring v14-a and v14-b returns serving capacity without sending traffic to v15-c. Cap the v15 cache so peak RSS is 240 MiB. Then a legal surge uses 241 + 244 + 240 = 725 MiB, leaving 43 MiB under 768. Keep maxSurge=1 and maxUnavailable=0, and wait for /ready before the controller removes a v14 pod. Raising the node or deleting the last ready v14 pod breaks the lab constraint.',
    },
    patch: `# Deployment spec excerpt for a local rehearsal.
# Restore both v14 replicas first. Measure a 240 MiB peak
# with the smaller cache before trying the surge again.
replicas: 2
strategy:
  type: RollingUpdate
  rollingUpdate: {maxSurge: 1, maxUnavailable: 0}
template:
  spec:
    containers:
      - name: jobs-search
        image: jobs-search:v15
        env:
          - {name: CACHE_MAX_MIB, value: "64"}
        resources:
          requests: {memory: 256Mi}
          limits: {memory: 256Mi}
        readinessProbe:
          httpGet: {path: /ready, port: 8080}
# Assume this app reads CACHE_MAX_MIB. The scheduler uses
# requests, not observed RSS. Three 256 Mi requests exactly
# fit 768 Mi only if no other requests consume that budget.`,
    verify:
      'Replay the local fixture. Input A: RSS 241, 244 and 312 on a 768 MiB node. Expect used_mi=797, v14-b OOMKilled, ready=1, and at least one 503 such as js-621. Input B: same two v14 pods plus a v15 peak of 240. Expect surge_peak_mi=725, available memory above 0, ready count never below 1, and 20/20 GET /v1/jobs status 200 while v15 stays unready. Input C: v15 ready=false. Expect zero search responses with upstream v15-c.',
    stretch:
      'Change the constraint to maxSurge=0 and maxUnavailable=1, still on 768 MiB, with v15 peak RSS 312 MiB. The rollout may run only two pods at a time. One v14 pod must remain ready until the v15 pod passes /ready.',
    rubric:
      'Pass only if the two-pod peak is at most 244 + 312 = 556 MiB, which is under 768, ready stays at 1 or 2, no request is sent to a ready=false pod, and 20/20 searches return 200 during the swap. A plan that starts v15 while both v14 pods remain, using 241 + 244 + 312, fails this stretch.',
  },
  {
    title: 'Roll back v15 with gates and error budget',
    brief:
      'v15 later reached two ready pods, but search broke in a different way. An error budget is the failure count an SLO still allows. Here the SLO is 99.5 percent successful GET /v1/jobs over 80000 requests, so the budget is 400 failures. A rollback gate is the set of checks that must pass before a release may stay. Readiness is green. Compare the schema to the search query and decide whether the release can stay. The 120 incident requests come out of the same fixed budget. Do not migrate the schema or apply a live undo.',
    evidence: `14:39:50Z slo window_requests=80000 failed=310 budget=400 remaining=90
14:40:00Z deploy jobs-search v15 replicas=2 ready=2 image=jobs-search:v15
14:40:02Z probe /ready v15-a status=200 db_ping=ok
14:40:02Z schema jobs columns=id,title,city,q_tsv
14:40:03Z v15-a query SELECT title, work_rights FROM jobs
14:40:03Z ingress js-700 GET /v1/jobs?q=nurse pod=v15-a`,
    outcome: `14:44:00Z window_incident requests=120 failed=120 ready=2/2
14:44:00Z budget remaining=0 overspend=30
14:44:01Z gate ready=pass synthetic=0/20 ratio=1.00 remaining=0`,
    flow: ['v15 takes traffic', 'budget hits zero', 'rollback gate'],
    trace: [
      'At 14:40:00Z v15 was ready=2, so ingress sent js-700 to pod v15-a and recorded status 500.',
      'The incident added 120 failures to the previous 310, remaining fell from 90 to 0, and overspend became 30.',
      'At 14:44:01Z the gate saw ready=pass, synthetic=0/20, ratio=1.00 and remaining=0, so v15 could not stay.',
    ],
    diagnose: {
      question:
        'Both v15 pods return /ready 200 and db_ping=ok. The schema still lists id, title, city and q_tsv. What do you predict for the next 20 GET /v1/jobs searches?',
      choices: [
        'All 20 return 500 because readiness never ran the work_rights query.',
        'All 20 return 200 because both v15 pods already passed /ready.',
        'Ingress retries v14 automatically because the schema is still v14.',
      ],
      correct: 0,
      hints: [
        'Readiness here checks the process and db_ping. Ask whether that SQL path selects work_rights.',
        'Compare each column in the v15 query with the schema at 14:40:02Z. Would repeating the same query change which columns exist?',
      ],
      reasons: [
        'v15-a failed on column jobs.work_rights, and js-700 returned 500 while /ready was 200. The next 20 searches use the same v15 query and the same schema, so they return 500 as well.',
        'A green /ready only shows db_ping=ok. Counterexample: at 14:40:02Z /ready was 200, and one second later js-700 returned 500 on the user route.',
        'Ingress does not infer a schema version and hop back to v14. Counterexample: after 14:40:00Z the ready pods were v15, and the 120 incident requests all failed on that revision.',
      ],
      explanation:
        'Follow the clock. At 14:39:50Z the window had 80000 requests and 310 failures, so remaining budget was 400 minus 310, which is 90. At 14:40:00Z v15 reached ready=2. /ready returned 200 because db_ping=ok, but the schema columns were only id, title, city and q_tsv. v15 selected work_rights, the SQL failed, and js-700 returned 500. From 14:40 to 14:44 the fixture recorded 120 requests and 120 failures. Readiness never ran that query, so the next 20 searches stay on v15 and return 500 until traffic leaves that revision.',
    },
    repair: {
      question:
        'All 120 incident requests failed, and a separate batch of 20 synthetic checks also returned 500. Do not add work_rights during this drill. The gate needs ready pods, 20/20 synthetic 200s, ratio at most 0.01, and remaining budget above 0 to keep a release. Which repair matches those gates?',
      choices: [
        'Add work_rights to the lab schema now so v15 can remain ready=2.',
        'Leave v15 serving and wait until the 500 ratio falls by itself.',
        'Fail the gate, restore v14, and keep the current schema unchanged.',
      ],
      correct: 2,
      hints: [
        'A release may stay only if every gate line passes. Look at synthetic=0/20 and remaining=0 together.',
        'The 14:40:02Z schema line still lists the same four columns that served the earlier 200 searches.',
      ],
      reasons: [
        'Adding work_rights would be a schema change, which this drill does not allow, and it would spend more failed requests first. Counterexample: remaining is already 0, so extra 500s only increase overspend past 30.',
        'The 500s come from a missing column, not from a brief blip. Counterexample: 120 of 120 incident requests failed, so waiting keeps ratio=1.00 and synthetic=0/20.',
        'The gate already failed on synthetic, ratio and remaining budget. Restoring v14 returns search to the last revision that served this schema, and leaving columns unchanged matches the drill constraint.',
      ],
      explanation:
        'Apply the gate in order. Ready is pass, but that line is not enough. Synthetic checks are 0/20, ratio is 120/120 = 1.00, and remaining budget is 0 after 90 minus 120. Any failed line blocks the release. The allowed repair is to restore v14 and keep columns id, title, city and q_tsv. Then rerun 20 synthetic searches and require 20/20 status 200. A schema migration is outside this drill, and leaving v15 in place continues the 500s that already overspent the budget by 30.',
    },
    patch: `# Python rehearsal. Return a decision without touching a cluster.
def release(window, prior_failures, requests, failed,
            ready, synthetic_ok, allowed_per_thousand=5):
    budget = window * allowed_per_thousand // 1000
    remaining = budget - prior_failures - failed
    passes = (ready == 2 and synthetic_ok == 20
              and requests > 0 and failed / requests <= 0.01
              and remaining > 0)
    return ("keep v15" if passes else "restore v14", remaining)

assert release(80000, 310, 120, 120, 2, 0) == ("restore v14", -30)
assert release(80000, 310, 120, 0, 2, 20) == ("keep v15", 90)
# After restoring v14, repeat all 20 searches and check each status.`,
    verify:
      'Replay the local fixture. Input A: window_requests=80000, failed=310, SLO 99.5 percent. Expect budget=400 and remaining=90. Input B: keep the 120 incident requests as the budget sample, then send 20 synthetic GET /v1/jobs to ready v15 with the schema missing work_rights. Expect 20/20 status 500, ratio=1.00, remaining=0 and overspend=30. Do not add the 20 synthetic checks into the 120. Input C: restore v14 on the same schema and repeat 20 synthetic searches. Expect 20/20 status 200, gate_ready pass, and work_rights still absent. If Input C needs a new column, the rollback did not restore compatibility.',
    stretch:
      'Change the SLO to 99.9 percent on the same 80000 requests, with failed still 310 before any v15 traffic. Recompute the budget and remaining value, then decide whether the 14:40:00Z rollout may start.',
    rubric:
      'Pass only if the new budget is 80000 * 0.001 = 80, remaining is 80 - 310 = -230, the gate marks budget fail before v15 takes traffic, and the fixture keeps image jobs-search:v14 with 20/20 status 200. A plan that starts v15 because /ready is 200 fails this stretch.',
  },
] as const;

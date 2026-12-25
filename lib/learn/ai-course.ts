export type CourseLesson = {
  id: string;
  name: string;
  hook: string;
  concept: string;
  example: string;
  task: string;
  question: string;
  choices: [string, string, string];
  correct: number;
  hints: [string, string];
  reasons: [string, string, string];
  answer: string;
  transfer: string;
  flow: [string, string, string];
};

export const courseLessons: CourseLesson[] = [
  {
    id: 'ai-input',
    name: 'Validate advert data first',
    hook: 'A graduate sees zero pay on Job 42 and a blank city on Job 43. The scraper sent one salary as text and left out one city. Which mistake can you repair without guessing?',
    concept:
      'Before an AI model reads a single word, your code should check that incoming JSON has the right fields and types. JSON (JavaScript Object Notation) is structured key-value data, and schema validation acts like a bouncer checking IDs at the door so broken records never sneak inside. Catching missing fields, stray text types, or out-of-range numbers early keeps every prompt and filter reliable.',
    example: `import json

raw = """[
  {"id": 42, "title": "Junior AI Engineer", "city": "Sydney", "salary_aud": "95000"},
  {"id": 43, "title": "Graduate Backend Dev", "salary_aud": 88000},
  {"id": 44, "title": "Data Analyst", "city": "Melbourne", "salary_aud": 82000}
]"""

valid, rejected = [], []
for ad in json.loads(raw):
    if not ad.get("city"):
        rejected.append((ad["id"], "missing city"))
        continue
    salary = str(ad.get("salary_aud", ""))
    if not salary.isascii() or not salary.isdigit() or len(salary) > 6 or not (40000 <= int(salary) <= 400000):
        rejected.append((ad["id"], "invalid salary"))
        continue
    valid.append({**ad, "salary_aud": int(salary)})

job_42 = next(ad for ad in valid if ad["id"] == 42)
print(f"Valid: {len(valid)} | Rejected: {rejected}")
print(f"Job 42: {job_42['title']} ({job_42['city']}) AUD {job_42['salary_aud']:,}")

# Output:
# Valid: 2 | Rejected: [(43, 'missing city')]
# Job 42: Junior AI Engineer (Sydney) AUD 95,000`,
    task: 'Build a Python validation script for your job advert assistant that checks 10 sample JSON adverts for required fields and sensible AUD salary bounds, writes valid adverts to a clean JSON file, and logs every rejected advert ID with its exact reason.',
    question:
      'Tonight your scraper pulls 5 adverts. Job 42 arrives with id 42, title Junior AI Engineer, city Sydney, and salary_aud stored as the text string 95000 instead of an integer, while Job 43 arrives with city missing altogether. Which validation rule handles both safely?',
    choices: [
      'Pass all 5 raw adverts straight to the language model and ask it in the prompt to fix number formats and infer any missing cities.',
      'Convert unambiguous numeric strings like 95000 into integer 95000 within your allowed salary bounds, quarantine Job 43 for missing a required city, and pass only validated adverts downstream.',
      'Replace missing cities with Sydney and non-integer salaries with 0 so all 5 adverts appear in candidate searches.',
    ],
    correct: 1,
    hints: [
      'Separate a harmless format mismatch from a genuinely missing fact.',
      'Ask what happens to a student filtering for Sydney roles or sorting by pay when a default value pretends to be real data.',
    ],
    reasons: [
      'Asking a language model to patch broken JSON spends extra tokens and risks inventing a city for Job 43 that the employer never stated.',
      'Normalising a clean numeric string preserves valid Job 42 data, while quarantining Job 43 keeps incomplete records from misleading applicants.',
      'Substituting Sydney or 0 quietly corrupts search filters and disguises missing data as a confirmed advert detail.',
    ],
    answer:
      'Start by splitting format issues from missing facts. Job 42 already contains every required detail, just with salary_aud stored as text 95000, so checking digits and bounds (40,000 to 400,000 AUD) safely recovers integer 95,000 without guessing. Job 43 has no city at all, so guessing Sydney or asking a model to fill it in would fabricate location data. Quarantining Job 43 leaves 4 clean adverts (including Job 42) ready for downstream steps and 1 logged error for scraper repair.',
    transfer:
      'Add a duplicate-ID guard to your validator so that if Job 42 appears twice in one batch with different updated_at dates, only the newer record survives and the older copy is logged as superseded. Self-check: pass two copies of Job 42 dated 2026-05-04 and 2026-05-18 and confirm the clean output holds 1 Job 42 dated 2026-05-18 plus 1 logged duplicate.',
    flow: ['5 raw adverts', 'Validate schema', 'Job 42 ready'],
  },
  {
    id: 'ai-prompt',
    name: 'Shape prompts and unknown fields',
    hook: 'An advert says competitive salary plus super, so an eager assistant invents AUD 110,000 just to keep the salary box filled.',
    concept:
      'A clear prompt reads like a practical work brief: it defines the task, the exact JSON fields to return, and the fallback value when a detail is absent. Asking for structured output—a predictable JSON shape with fixed types—lets your code verify answers automatically instead of hoping prose parses cleanly. Giving the model explicit permission to return null for unknown values removes the pressure to guess numbers just to look helpful.',
    example: `import json
import re

def build_prompt(advert_text):
    return (
        "Extract JSON with keys role, city, salary_aud (int or null). "
        "Return null if salary is not stated.\\nAdvert: " + advert_text
    )

def verify_extraction(advert_text, model_json):
    data = json.loads(model_json)
    salary = data.get("salary_aud")
    if salary is not None:
        numbers = {int(n.replace(",", "")) for n in re.findall(r"\\d[\\d,]{3,}", advert_text)}
        if salary not in numbers:
            data["salary_aud"] = None
            data["salary_note"] = "reset: not found in advert"
    return data

ad = "Job 42: Junior AI Engineer in Sydney. Competitive salary plus super."
stub_reply = '{"role": "Junior AI Engineer", "city": "Sydney", "salary_aud": 110000}'
print(build_prompt(ad).splitlines()[0])
print(verify_extraction(ad, stub_reply))

# Output:
# Extract JSON with keys role, city, salary_aud (int or null). Return null if salary is not stated.
# {'role': 'Junior AI Engineer', 'city': 'Sydney', 'salary_aud': None, 'salary_note': 'reset: not found in advert'}`,
    task: 'Write a prompt builder and strict JSON verifier for your job advert assistant that extracts role, city, visa_sponsorship, and nullable salary_aud, testing it across 5 adverts including at least 2 that omit pay.',
    question:
      'Your assistant extracts structured job cards from 5 raw adverts. Three state exact pay and two say competitive remuneration. In testing, the model invents 95000 for one unlisted advert because your JSON schema marks salary_aud as a required integer. What is the cleanest fix?',
    choices: [
      'Keep salary_aud as a required integer and add DO NOT GUESS in capital letters at the end of the prompt.',
      'Drop structured JSON output and let the model write a short summary paragraph so it can describe pay in plain words.',
      'Allow salary_aud to be integer or null, include one example showing null for unlisted pay, and verify any returned salary appears in the advert text.',
    ],
    correct: 2,
    hints: [
      'Notice the contradiction between telling a model not to guess and forcing a field to always be an integer.',
      'Pairing a nullable contract with one worked example and a deterministic post-check fixes both the cause and the safety net.',
    ],
    reasons: [
      'Telling the model not to guess still leaves it trapped by a schema that forbids null, so it will keep inventing integers to obey the format.',
      'Switching to free paragraphs avoids the integer constraint, but breaks downstream filtering, sorting, and automated checks in your app.',
      'Allowing null removes the pressure to fabricate, the example shows the exact fallback shape, and the source-text check catches any stray number.',
    ],
    answer:
      'Spot the contract conflict first: if salary_aud must be an integer, a rule-following model has no valid way to represent unlisted pay. Changing salary_aud to integer or null lets the 2 unlisted adverts return null while the 3 listed adverts stay numeric. Adding one worked example for competitive remuneration shows the exact fallback output, and checking that any extracted integer appears in the source advert catches unsupported amounts without a second model call. Matching a number alone is only a first check. A signing bonus can also appear in the text, so check the surrounding words before displaying a base salary.',
    transfer:
      'Extend your extractor to classify visa_sponsorship using an explicit allowlist of three strings: available, not_available, or unknown, rejecting anything outside that set. Self-check: run your verifier on an advert that never mentions visas and confirm it returns unknown rather than not_available.',
    flow: ['Advert text', 'Typed schema', 'Null if unknown'],
  },
  {
    id: 'ai-baseline',
    name: 'Build a non-LLM baseline first',
    hook: 'Before you spend a cent on AI calls, a 15-line keyword script already sorts 18 out of 20 job adverts in one millisecond.',
    concept:
      'A baseline is the simplest non-AI solution that solves your task reasonably well, scored against a small labelled set where you already know the right answers. Think of timing your walk to the station before paying for a cab—without a reference number, you cannot tell whether the fancier option is worth the fare. Measuring a deterministic rule baseline first reveals which adverts are straightforward and which genuinely need a language model.',
    example: `labelled = [
    (41, "Graduate Python Engineer, 0-1 years experience", True),
    (42, "Junior AI Engineer, recent graduates welcome", True),
    (43, "Senior ML Architect, 7+ years leading teams", False),
    (44, "Platform Engineer mentoring junior developers", False),
    (45, "Associate Data Engineer, bootcamp grads encouraged", True),
    (46, "Lead Platform Engineer, own production clusters", False),
]

def rule_entry_level(text):
    low = text.lower()
    senior = any(w in low for w in ("senior", "staff", "lead", "7+"))
    junior = any(w in low for w in ("junior", "graduate", "grad", "associate"))
    return junior and not senior

correct = 0
misses = []
for job_id, text, truth in labelled:
    pred = rule_entry_level(text)
    correct += pred == truth
    if pred != truth:
        misses.append((job_id, pred, truth))

print(f"Baseline accuracy: {correct}/{len(labelled)} ({correct / len(labelled):.0%})")
print(f"Misses: {misses}")

# Output:
# Baseline accuracy: 5/6 (83%)
# Misses: [(44, True, False)]`,
    task: 'Create a 20-advert labelled JSON file marking each role as entry_level true or false, write a non-LLM baseline script to score it, and record the baseline accuracy plus every misclassified advert ID.',
    question:
      'You want to tag adverts as visa_friendly or not_stated. On your 20-advert labelled set, a simple keyword baseline scores 18/20 (90%) in 1 millisecond at zero API cost, missing only two adverts with subtle wording about working rights. What should you do next?',
    choices: [
      'Keep the 20-advert labelled set and 18/20 baseline as your yardstick, inspect those 2 misses, and only add an LLM if it clearly beats 18/20 enough to justify its speed and cost.',
      'Delete the keyword script and route every advert to an LLM straight away because language models handle nuance better than rules.',
      'Ship the keyword script immediately without inspecting the 2 errors because 90% already sounds high enough.',
    ],
    correct: 0,
    hints: [
      'Think about what the baseline gives you once you start testing a prompt or model.',
      'Inspecting just 2 errors takes minutes and shows whether a tiny rule fix or an LLM is actually needed.',
    ],
    reasons: [
      'Keeping the labelled set and 18/20 score lets you check whether a small phrasing rule solves the 2 misses or whether an LLM delivers a measurable, worthwhile gain.',
      'Discarding the baseline leaves you blind to whether an LLM actually beats 18/20 or accidentally breaks some of the 18 easy cases.',
      'Shipping without reading the 2 errors hides a repeatable phrasing pattern that could mislead international graduates about visa eligibility.',
    ],
    answer:
      'Your baseline gives you a concrete benchmark: 18/20 (90%) in 1 millisecond at zero cost. Reading the 2 failed adverts takes two minutes and might reveal a clean negation phrase that lifts the rule script to 19/20 or 20/20 with no model spend at all. If the wording varies too wildly for rules, you still have the exact 18/20 bar to prove an LLM earns its latency and API bill on the same 20 cases.',
    transfer:
      'Assemble a 12-advert labelled set for work arrangement (remote, hybrid, onsite, or unknown) and write a rule baseline that prints per-class accuracy alongside every missed advert ID. Self-check: include at least one onsite advert mentioning a remote team and confirm your report flags that exact false match.',
    flow: ['20 labelled ads', 'Rule baseline', 'Compare vs LLM'],
  },
  {
    id: 'ai-retrieve',
    name: 'Chunk adverts and measure recall',
    hook: 'Your assistant misses a Melbourne graduate rotation because the key sentence sat buried at the bottom of a long advert and fell outside the top 3 search results.',
    concept:
      'Retrieval fetches the most relevant slices of your advert catalogue before asking the model to answer. Breaking long adverts into smaller chunks—like indexing individual sections of a handbook instead of handing over the whole binder—sharpens matching, while ranking orders those chunks by how strongly they fit the query. Recall@k simply measures how often the right chunk appears anywhere inside the top k results sent to the model.',
    example: `import math
import re
from collections import Counter

chunks = [
    ("42-role", "Job 42 Junior AI Engineer Sydney build evaluation harnesses"),
    ("42-work", "Job 42 hybrid policy two remote days per week from Sydney office"),
    ("45-visa", "Job 45 Graduate Data Engineer Brisbane 485 visa holders welcome"),
    ("48-grad", "Job 48 Melbourne rotation programme across platform and ML teams"),
]

def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower())

doc_freq = Counter(t for _, text in chunks for t in set(tokens(text)))
n_docs = len(chunks)

def search(query, k=2):
    q_terms = tokens(query)
    scored = []
    for cid, text in chunks:
        words = set(tokens(text))
        score = sum(math.log((n_docs + 1) / (doc_freq[t] + 1)) + 1 for t in q_terms if t in words)
        scored.append((round(score, 2), cid))
    return [cid for _, cid in sorted(scored, reverse=True)[:k]]

queries = [
    ("Job 42 remote days policy", "42-work"),
    ("Brisbane 485 visa graduate", "45-visa"),
    ("graduate engineer ML", "48-grad"),
]
hits_at_1 = sum(search(q, 1)[0] == gold for q, gold in queries)
hits_at_2 = sum(gold in search(q, 2) for q, gold in queries)
print("Top-2 for query 1:", search(queries[0][0], 2))
print(f"Recall@1: {hits_at_1}/{len(queries)} | Recall@2: {hits_at_2}/{len(queries)}")

# Output:
# Top-2 for query 1: ['42-work', '42-role']
# Recall@1: 2/3 | Recall@2: 3/3`,
    task: 'Write a section-based chunker and keyword ranker for your job advert set, create a 10-query evaluation list with gold chunk IDs, and compare recall@1 and recall@3 against naive fixed-length character splitting.',
    question:
      'You run 10 candidate questions against your advert retriever with k set to 3. The gold chunk lands in the top 3 for 6 questions, at rank 4 for 2 questions, and outside the top 10 for 2 questions. What is your recall@3, and what does that breakdown tell you?',
    choices: [
      'Recall@3 is 80% because 8 out of 10 questions placed the right chunk near the top.',
      'Recall@3 is 60%, so you should jump straight to k equals 20 and pass all 20 chunks to the prompt.',
      'Recall@3 is 60% (6/10); the 2 rank-4 near-misses suggest testing a ranking tweak or k equals 5, while the 2 absent chunks point to a chunking or vocabulary gap.',
    ],
    correct: 2,
    hints: [
      'Count only the queries where the gold chunk reached rank 1, 2, or 3.',
      'Notice that sitting just outside the cut-off at rank 4 is a different bug from missing the top 10 altogether.',
    ],
    reasons: [
      'Counting rank 4 overstates recall@3; when the prompt only receives 3 chunks, any chunk at rank 4 never reaches the model.',
      'Jumping to k equals 20 still misses the 2 absent chunks while flooding the prompt with unrelated adverts that raise cost and confuse answers.',
      'Recall@3 is strictly 6/10 (60%), and separating near-misses from total misses points you to ranking fixes for one pair and chunking or synonym fixes for the other.',
    ],
    answer:
      'Recall@3 counts only queries whose gold chunk lands in positions 1 through 3: 6 divided by 10 equals 60%. The 2 queries sitting at rank 4 are ranking near-misses—boosting section headings or testing k equals 5 can pull them into view. The 2 queries missing from the top 10 are retrieval blind spots, often caused by splitting a heading away from its bullets or missing synonyms like WFH versus remote, which need chunking or query-term fixes before touching the model.',
    transfer:
      'Add a compact synonym map to your local retriever (for example expanding wfh to remote and grad to graduate) and re-score your query list. Self-check: verify recall@3 rises on at least one synonym query without lowering recall@3 on your original queries.',
    flow: ['Split into chunks', 'Rank top 3', 'Score recall@3'],
  },
  {
    id: 'ai-ground',
    name: 'Ground answers with live citations',
    hook: 'Job 42 archived on 4 May promised 5 remote days, while the current 18 May advert offers 2 days—and your assistant just quoted the stale listing to an applicant moving to Adelaide.',
    concept:
      'RAG (Retrieval-Augmented Generation) asks the model to answer strictly from retrieved passages rather than memory, attaching citations that point to the exact source record. Think of a careful journalist quoting the latest official statement with its date instead of an old draft. Because similarity search cannot tell fresh facts from stale ones on its own, filtering out archived adverts before generation is essential for honest grounding.',
    example: `chunks = [
    {"id": "42-v1", "job_id": 42, "status": "archived", "updated": "4 May",
     "text": "Job 42 offers 5 remote days per week.", "score": 0.91},
    {"id": "42-v2", "job_id": 42, "status": "current", "updated": "18 May",
     "text": "Job 42 offers 2 remote days per week.", "score": 0.87},
]

def ground_answer(job_id, records):
    live = [r for r in records if r["job_id"] == job_id and r["status"] == "current"]
    if not live:
        return {"answer": "No current advert found.", "citations": []}
    best = max(live, key=lambda r: r["score"])
    return {
        "answer": best["text"],
        "citations": [{"chunk_id": best["id"], "updated": best["updated"]}],
    }

result = ground_answer(42, chunks)
valid_ids = {r["id"] for r in chunks if r["status"] == "current"}
verified = all(c["chunk_id"] in valid_ids for c in result["citations"])
print(result["answer"])
print("Citation:", result["citations"])
print("Verified current citation:", verified)

# Output:
# Job 42 offers 2 remote days per week.
# Citation: [{'chunk_id': '42-v2', 'updated': '18 May'}]
# Verified current citation: True`,
    task: 'Update your job advert assistant so every factual answer carries a chunk ID and updated_at date, excludes archived advert versions by default, and replies that no current source exists when only archived records match.',
    question:
      'A graduate asks how many remote days Job 42 offers. Your search index holds two chunks for Job 42: chunk 42-v1 (archived, updated 4 May, 5 remote days per week) with similarity 0.91, and chunk 42-v2 (current, updated 18 May, 2 remote days per week) with similarity 0.87. How should your RAG pipeline respond?',
    choices: [
      'Filter retrieval to status current so only chunk 42-v2 reaches the prompt, answer 2 remote days per week, and cite Job 42 updated 18 May.',
      'Pass both chunks to the model and rely on the higher 0.91 similarity score to select the right answer.',
      'Average the two passages and tell the applicant Job 42 offers roughly 3 to 4 remote days depending on the team.',
    ],
    correct: 0,
    hints: [
      'Check whether a higher text-similarity score proves a passage is more recent or still valid.',
      'Think about what belongs in a deterministic metadata filter before the model writes a single word.',
    ],
    reasons: [
      'Filtering to current records ensures only the live 18 May policy reaches the model, giving an accurate 2-day answer with a verifiable date citation.',
      'Similarity measures wording overlap rather than freshness, so trusting 0.91 surfaces the superseded 4 May policy and misleads the candidate.',
      'Averaging an archived policy with a live one invents a 3-to-4-day claim that appears in neither advert and cannot be cited truthfully.',
    ],
    answer:
      'Similarity scores rank wording overlap, not whether a listing is still live—chunk 42-v1 scored 0.91 despite being archived on 4 May. Applying a metadata filter (status equals current) before ranking removes 42-v1 completely, leaving chunk 42-v2 (updated 18 May, 2 remote days per week) as the sole source. Your assistant then answers 2 remote days per week with citation Job 42, chunk 42-v2, updated 18 May, and a post-check confirms that cited chunk ID belongs to the active set.',
    transfer:
      'Write two automated grounding tests: one for Job 42 containing both the 4 May archived chunk and the 18 May current chunk, and one for Job 99 containing only an archived chunk. Self-check: confirm Job 42 reports 2 remote days citing 18 May, while Job 99 refuses to state stale terms as live and reports that the advert is archived.',
    flow: ['Current chunks', 'Cite source date', 'Verified answer'],
  },
  {
    id: 'ai-draft-approval',
    name: 'Gate side-effect tools with approval',
    hook: 'A candidate asks the assistant to follow up on Job 42, and an unchecked tool call emails the wrong recruiter with a half-baked note.',
    concept:
      'Tool use lets an AI assistant call real functions—such as saving an application tracker row or sending an email—instead of only replying with text. Read-only lookups are safe, but actions that change external state need a human approval gate, like a pilot reading back a clearance before entering a runway. Binding approval to a hash of the exact draft ensures the tool sends only the message the user checked, never a silently altered version.',
    example: `import hashlib
import json

def draft_hash(draft):
    blob = json.dumps(draft, sort_keys=True).encode()
    return hashlib.sha256(blob).hexdigest()

sent_log = []

def send_followup(draft, approved_hash, seen_hashes):
    current = draft_hash(draft)
    if current != approved_hash:
        return "BLOCKED: draft changed after approval"
    if current in seen_hashes:
        return "SKIPPED: already sent"
    seen_hashes.add(current)
    sent_log.append(draft["subject"])
    return f"SENT: {draft['subject']}"

v1 = {"job_id": 42, "to": "careers@example.com", "subject": "Follow-up: Job 42", "body": "May I check the timeline?"}
token = draft_hash(v1)
v2 = {**v1, "subject": "URGENT: Follow-up Job 42"}

seen = set()
print(send_followup(v2, token, seen))
print(send_followup(v1, token, seen))
print(send_followup(v1, token, seen))
print("Total sent:", len(sent_log))

# Output:
# BLOCKED: draft changed after approval
# SENT: Follow-up: Job 42
# SKIPPED: already sent
# Total sent: 1`,
    task: 'Build a preview-and-confirm tool wrapper for your job advert assistant follow-up action that hashes the exact draft payload, blocks unapproved or edited drafts, prevents duplicate sends, and writes an audit log.',
    question:
      'A user approves Draft v1 of a follow-up email for Job 42 addressed to careers@example.com. Before the tool runs, the assistant quietly changes the subject line to add URGENT and tweaks the body, creating Draft v2. Should the tool runner proceed using the earlier approval?',
    choices: [
      'Yes, because the user already approved emailing careers@example.com about Job 42 and the recipient stayed the same.',
      'No; block execution because Draft v2 hashes differently from the approved Draft v1, and show Draft v2 for fresh approval.',
      'Yes, provided the tool logs the sent message afterwards so the user can review what went out.',
    ],
    correct: 1,
    hints: [
      'Ask whether the user approved a general idea or a specific message word for word.',
      'Consider how comparing a SHA-256 hash of the payload catches any edit made after approval.',
    ],
    reasons: [
      'Approving a recipient is not approving arbitrary wording; an unreviewed URGENT subject line can hurt a graduate applicant with a hiring team.',
      'Checking the payload hash binds consent to the exact recipient, subject, and body reviewed, so any edit invalidates the old token and prompts a fresh check.',
      'Logging an outbound email after it leaves your server cannot pull it back; an audit trail supports debugging but never replaces pre-send consent.',
    ],
    answer:
      "External side effects must tie consent to an immutable snapshot of every argument (job_id, recipient, subject, and body). When the user confirms Draft v1, your app stores Draft v1's SHA-256 hash as the approval token. Changing the subject to URGENT produces a different hash for Draft v2, so the tool gate detects the mismatch, blocks execution (0 emails sent), and renders Draft v2 so the user can review and approve or reject it explicitly.",
    transfer:
      'Add a one-time idempotency guard to your tool runner so that if a user taps Confirm twice on a slow mobile link for approved Draft v1, the email sends once and the duplicate request returns the original receipt. Self-check: invoke execute twice with the same Draft v1 token and verify the sent log count remains 1.',
    flow: ['Build exact draft', 'Human approves', 'Run tool once'],
  },
  {
    id: 'ai-evaluate',
    name: 'Balance thresholds and false positives',
    hook: 'Your new visa-ineligible advert filter catches 19 out of 20 restricted roles, until you realise it also hides 15 genuine Sydney graduate jobs from international students.',
    concept:
      'Whenever a model turns a confidence score into a yes-or-no action, you pick a threshold—a cut-off that trades off two kinds of mistakes. A false positive cries wolf on a valid role, while a false negative lets an unwanted role slip past; it is like tuning a smoke alarm so toast does not soak the kitchen while a real fire still rings. Tracking precision (share of flagged adverts that were truly positive) alongside recall (share of true positives caught) lets you align the cut-off with real user harm.',
    example: `# (job_id, risk_score, truly_ineligible)
cases = [
    (41, 0.92, True),  (42, 0.15, False), (43, 0.81, True),  (44, 0.62, False),
    (45, 0.78, True),  (46, 0.51, False), (47, 0.35, False), (48, 0.88, True),
    (49, 0.44, True),  (50, 0.22, False), (51, 0.71, False), (52, 0.10, False),
]

for cutoff in (0.40, 0.75):
    tp = sum(s >= cutoff and y for _, s, y in cases)
    fp = sum(s >= cutoff and not y for _, s, y in cases)
    fn = sum(s < cutoff and y for _, s, y in cases)
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    print(f"cutoff={cutoff:.2f} -> TP={tp} FP={fp} FN={fn} | prec={precision:.1%} rec={recall:.1%}")

# Output:
# cutoff=0.40 -> TP=5 FP=3 FN=0 | prec=62.5% rec=100.0%
# cutoff=0.75 -> TP=4 FP=0 FN=1 | prec=100.0% rec=80.0%`,
    task: 'Write an evaluation script for your advert classifier that sweeps 5 thresholds across at least 30 labelled adverts, prints precision, recall, and false positives for each cut-off, and documents why you chose your production threshold.',
    question:
      'Your assistant auto-hides adverts predicted as visa-ineligible. On 100 labelled adverts (20 truly ineligible, 80 eligible), Threshold A (0.40) hides 34 adverts: 19 truly ineligible and 15 eligible. Threshold B (0.75) hides 17 adverts: 16 truly ineligible and 1 eligible. Because hiding an eligible job costs a graduate an application, which policy is strongest?',
    choices: [
      'Use Threshold B (0.75) for auto-hiding (1 false positive, 94% precision), and show a visible check-visa badge for scores between 0.40 (inclusive) and 0.75 (exclusive) instead of hiding those roles.',
      'Use Threshold A (0.40) for auto-hiding because catching 19/20 ineligible adverts is always better than catching 16/20.',
      'Judge purely by overall accuracy, since 15 wrongly hidden jobs out of 100 still gives 84% accuracy.',
    ],
    correct: 0,
    hints: [
      'Weigh the cost of silently hiding 15 real opportunities against showing 4 extra adverts a student can scan past.',
      'Ask whether the product has to choose only hide or show, or whether medium scores can carry a helpful warning label.',
    ],
    reasons: [
      'Threshold B cuts false positives from 15 to 1 (lifting precision from 56% to 94%), protecting real jobs while a middle-band badge still prompts students to check visa terms.',
      'Catching 3 extra ineligible adverts comes at the steep cost of erasing 15 real eligible jobs—meaning 44% of hidden listings were wrong.',
      'Overall accuracy hides uneven error costs; 84% looks comfortable on paper while quietly removing almost a fifth of eligible roles.',
    ],
    answer:
      'Compare both metrics directly. At Threshold A (0.40), recall is 19/20 (95%), but precision drops to 19/34 (55.9%) with 15 eligible adverts wrongly hidden. At Threshold B (0.75), recall is 16/20 (80%), while precision climbs to 16/17 (94.1%) with just 1 false positive. Because auto-hiding has a high user cost, B is safer among these options. A visible badge from 0.40 up to (but excluding) 0.75 flags three more restricted roles for review. One still slips through below 0.40. Keep the filter reversible.',
    transfer:
      'Update your threshold script to apply a three-tier policy: scores at or above 0.75 auto-hide, scores from 0.45 to 0.74 receive a review badge, and scores below 0.45 display normally. Self-check: verify the three bucket counts sum to your dataset size and compute precision for the auto-hide bucket alone.',
    flow: ['Score 100 ads', 'Tune threshold', 'Check false alerts'],
  },
  {
    id: 'ai-monitor',
    name: 'Track latency, cost, and privacy',
    hook: "Your advert assistant passes every local test, then a busy weekend racks up an unexpected bill and writes a student's phone number straight into plain-text logs.",
    concept:
      'Running an AI feature safely in production means watching speed, spend, and privacy every day. Engineers track p95 latency—the response time beaten by 95% of requests—because averages hide slow tail spikes that drive users away, while simple token arithmetic turns usage into dollars before the invoice arrives. Stripping personally identifiable information (PII) like emails and mobile numbers before writing logs protects candidate trust and keeps telemetry safe to inspect.',
    example: `import math
import re

def redact_pii(text):
    text = re.sub(r"[\\w.+-]+@[\\w-]+\\.[\\w.-]+", "[EMAIL]", text)
    return re.sub(r"\\b04\\d{2}[\\s-]?\\d{3}[\\s-]?\\d{3}\\b", "[PHONE]", text)

def daily_cost_usd(reqs, in_tok, out_tok, in_rate=3.0, out_rate=15.0):
    return (reqs * in_tok / 1_000_000) * in_rate + (reqs * out_tok / 1_000_000) * out_rate

def p95(values):
    ordered = sorted(values)
    idx = math.ceil(0.95 * len(ordered)) - 1
    return ordered[idx]

note = "Job 42 note: call Maya on 0412 345 678 or maya@example.edu.au"
latencies_ms = [600] * 18 + [4800] * 2
print("Safe log:", redact_pii(note))
print(f"Daily cost: \${daily_cost_usd(4000, 1500, 400):.2f}")
print(f"Mean: {sum(latencies_ms) / len(latencies_ms):.0f} ms | p95: {p95(latencies_ms)} ms")

# Output:
# Safe log: Job 42 note: call Maya on [PHONE] or [EMAIL]
# Daily cost: $42.00
# Mean: 1020 ms | p95: 4800 ms`,
    task: 'Add a telemetry helper to your job advert assistant that redacts emails and Australian mobile numbers before writing structured logs, computes per-request token cost, and prints a daily summary of total cost and p95 latency.',
    question:
      'Your advert assistant handles 4,000 requests per day, averaging 1,500 input tokens at $3.00 per million tokens and 400 output tokens at $15.00 per million tokens. Meanwhile, 18 out of 20 requests finish in 600 ms, while 2 out of 20 stall for 4,800 ms. What is the daily model cost, and what does the latency split reveal?',
    choices: [
      'Daily cost is $4.20, and a 1,020 ms average latency confirms the assistant feels fast for every candidate.',
      'Daily cost is $420.00, so you should disable request logging to bring expenses down.',
      'Daily cost is $42.00 ($18.00 input plus $24.00 output), and p95 latency is 4,800 ms—showing 1 in 10 users waits nearly five seconds despite a 1,020 ms mean.',
    ],
    correct: 2,
    hints: [
      'Multiply requests by tokens per request first, then divide by 1,000,000 before applying each per-million rate.',
      'Check both the sum of input plus output cost and where the 95th percentile lands when 10% of requests take 4,800 ms.',
    ],
    reasons: [
      'This drops a factor of 10 on the token bill, and relying on the 1,020 ms mean hides the 10% of requests stalling for nearly five seconds.',
      'This overstates token spend by a factor of 10, and switching off logs removes the visibility needed to diagnose slow tail requests.',
      'The arithmetic matches 6 million input tokens ($18.00) plus 1.6 million output tokens ($24.00) for $42.00 per day, and p95 exposes the 4,800 ms cliff hidden by the average.',
    ],
    answer:
      'Work through the token arithmetic first. Input tokens: 4,000 x 1,500 = 6,000,000 (6 million) x $3.00 = $18.00. Output tokens: 4,000 x 400 = 1,600,000 (1.6 million) x $15.00 = $24.00. Combined daily cost is $18.00 + $24.00 = $42.00 (about $1,260 per 30-day month). For latency, 18 requests at 600 ms plus 2 at 4,800 ms average (10,800 + 9,600) / 20 = 1,020 ms, yet the 95th percentile lands right on 4,800 ms—signalling you should trace timeouts or slow retries on that tail rather than trusting the mean.',
    transfer:
      'Extend your redactor to mask email addresses, Australian 04xx mobile numbers, and 9-digit Tax File Numbers before writing JSON logs. Self-check: pass a synthetic note containing all three alongside Job 42 and confirm the output preserves Job 42 while replacing all three personal details with placeholders.',
    flow: ['Redact PII first', 'Log ms & cost', 'Check budget cap'],
  },
  {
    id: 'ai-capstone',
    name: 'Make a ship-or-hold release call',
    hook: "At 4 pm Friday before Monday's career fair, a prompt tweak lifts summary scores from 82% to 91%—but quietly brings back invented salaries on 3 of 20 tests.",
    concept:
      'A disciplined AI engineer does not ship simply because one headline metric went up; they ship only when every safety and regression gate stays green. A release gate works like a pre-flight check—you would not fly a faster engine if the brakes started slipping—so a tidy quality boost never smuggles a trust-breaking bug into production. In job interviews, explaining why you held a release, fixed the regression, and re-verified the numbers demonstrates real engineering judgement.',
    example: `def release_gate(build):
    checks = {
        "summary_score": build["summary_pct"] >= 85,
        "zero_fake_salary": build["invented_salaries"] == 0,
        "zero_stale_cite": build["stale_citations"] == 0,
        "p95_under_2s": build["p95_ms"] <= 2000,
    }
    failed = [name for name, ok in checks.items() if not ok]
    return ("SHIP" if not failed else "HOLD"), failed

builds = [
    {"name": "v2.0", "summary_pct": 91, "invented_salaries": 3, "stale_citations": 1, "p95_ms": 1450},
    {"name": "v2.1", "summary_pct": 89, "invented_salaries": 0, "stale_citations": 0, "p95_ms": 1420},
]

for b in builds:
    decision, failed = release_gate(b)
    print(f"{b['name']}: {decision} | failed={failed}")

# Output:
# v2.0: HOLD | failed=['zero_fake_salary', 'zero_stale_cite']
# v2.1: SHIP | failed=[]`,
    task: 'Assemble your job advert assistant portfolio pack: one runnable evaluation script checking schema validation, recall@3, live citations, tool approval, and latency/cost limits, paired with a one-page design note defending a hold decision and regression fix.',
    question:
      "Candidate build v2.0 raises advert summary quality from 82% to 91% and keeps p95 latency at 1,450 ms (inside your 2,000 ms budget), but invents salaries on 3 of 20 regression tests and lets 1 archived Job 42 chunk slip into a citation. A stakeholder asks to ship before Monday's career fair. What is the right call?",
    choices: [
      'Ship v2.0 today because a 9-point summary lift outweighs 3 salary bugs, and schedule a patch for next week.',
      'Hold v2.0, keep stable v1.0 live for Monday, fix the nullable-salary check and archived-status filter with permanent regression tests, and ship v2.1 once every gate passes.',
      'Relax the release gate to allow up to 15% invented salaries so the pipeline turns green in time for Monday.',
    ],
    correct: 1,
    hints: [
      'Separate a welcome readability gain from a trust-breaking factual regression.',
      'Think about how you would defend this exact decision to a senior engineer in an interview.',
    ],
    reasons: [
      "Shipping known fabricated salaries and stale remote policies breaks candidate trust immediately, and promising a patch next week still harms every student at Monday's fair.",
      'Holding v2.0 keeps accurate v1.0 running for the event while you fix both root causes, lock them into regression tests, and ship v2.1 on verified numbers.',
      'Lowering a safety gate just to force a green build defeats the purpose of evaluation and normalises shipping known defects under deadline pressure.',
    ],
    answer:
      'Check hard safety gates before celebrating averages. Build v2.0 passes latency (1,450 ms versus 2,000 ms) and lifts summary quality by 9 points (82% to 91%), yet fails two critical accuracy gates: 3/20 (15%) invented salaries and 1 stale citation on Job 42. Holding v2.0 lets stable v1.0 serve truthful facts on Monday while you restore the nullable-salary post-check and current-only metadata filter, lock both failures as permanent regression tests, and ship v2.1 once every gate reports zero critical failures.',
    transfer:
      'Write a 90-second portfolio defence script for an Australian junior AI engineer interview covering your non-LLM baseline score, one real regression your harness caught, and the before-and-after metrics proving your fix held. Self-check: read it aloud with a timer (under 90 seconds) and verify it cites at least three concrete numbers from your own run.',
    flow: ['Run release gate', 'Fix regression', 'Defend trade-offs'],
  },
];

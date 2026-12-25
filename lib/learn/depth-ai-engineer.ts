export const incidents = [
  {
    title: 'Score ten advert rows after a row shuffle',
    brief:
      'You are checking a small graduate_ok classifier for Gradland job adverts. A classifier is a program that assigns a label, here Y or N, from the advert text. A revision is a later rewrite of the same job ID. Train rows teach the classifier. Test rows check it. The labelled set is the yardstick from the earlier baseline lesson. Read every job ID on both lists, then score the ten test predictions before you trust one mixed rate.',
    evidence: `task graduate_ok  labels Y or N
split row_shuffle  train_n=20  test_n=10
train IDs 41–49: revisions A and B
train IDs 50–51: revision A only
test job_id  rev  truth  prediction
     42       C     Y       Y
     43       C     N       N
     44       C     Y       Y
     45       C     Y       Y
     46       C     N       N
     47       C     Y       Y
     52       A     Y       Y
     53       A     N       N
     54       A     Y       Y
     55       A     Y       N`,
    outcome: `mixed correct 9/10
leaked job_ids 42 43 44 45 46 47  slice 6/6
unseen job_ids 52 53 54 55  slice 3/4
miss job 55 pred N truth Y
shared job_ids train and test: 42 43 44 45 46 47`,
    flow: ['Shuffle advert rows', 'Score ten test rows', 'Publish mixed rate'],
    trace: [
      'The row shuffle keeps 20 train rows and 10 test rows. Jobs 42 to 47 appear in train as revisions A and B, then again in test as revision C.',
      'The six leaked test rows all match their labels. Jobs 52, 53 and 54 also match. Job 55 predicts N while the truth is Y.',
      'The mixed report adds 6 leaked hits and 3 unseen hits, then publishes 9/10. Jobs 52 to 55 never appear in train, so that unseen slice is 3/4.',
    ],
    diagnose: {
      question:
        'Score the ten test rows as one mixed set. Then split those rows by whether the job ID also appears in the train list. What should you predict?',
      choices: [
        'Nine of ten mixed rows match: six of six leaked rows match, and three of four unseen rows match.',
        'Ten of ten mixed rows match, because every leaked revision already carried the same label in train.',
        'Six of ten mixed rows match, because only job IDs that appear in train are allowed to count.',
      ],
      correct: 0,
      hints: [
        'Write the ten test job IDs in a column. Tick any ID that also appears in the train list.',
        'Count matches on the ticked IDs first. Then count matches on jobs 52, 53, 54 and 55.',
      ],
      reasons: [
        'Jobs 42 to 47 sit in both lists, and those six predictions match, so the leaked slice is 6/6. Jobs 52, 53 and 54 match, job 55 does not, so the unseen slice is 3/4. Together that is 9/10. A counterexample to a perfect mixed score is job 55, pred N against truth Y.',
        'The leaked rows do match, yet the test list also holds job 55 with pred N and truth Y. A counterexample is that single row: one miss is enough to stop a 10/10 mixed count.',
        'The eval uses all ten test rows. Dropping jobs 52 to 55 would hide the unseen miss. A counterexample is job 52: it is a real test row with pred Y and truth Y, so it belongs in the mixed count.',
      ],
      explanation:
        'Count the ten test rows first. Jobs 42, 43, 44, 45, 46 and 47 also appear in the train list, and those six predictions match the labels, so the leaked slice is 6/6. Jobs 52, 53, 54 and 55 never appear in train. Jobs 52, 53 and 54 match, and job 55 predicts N against truth Y, so the unseen slice is 3/4. Adding those slices gives 9 correct mixed rows out of 10. The mixed 9/10 is real arithmetic, yet six of those hits come from job IDs the model already trained on.',
    },
    repair: {
      question:
        'Keep every revision of a job on one side of the split. Assign sides with a fixed job ID rule, never a row shuffle. Which repair gives an honest unseen score?',
      choices: [
        'Shuffle rows again, retrain, and keep quoting the mixed 9/10 from the ten test rows.',
        'Keep jobs 41 to 51 in train, send jobs 52 to 55 to test, then retrain and score those four IDs.',
        'Move jobs 52 to 55 into train, then score only the six leaked revision C rows.',
      ],
      correct: 1,
      hints: [
        'A row shuffle can place revision C of job 42 in test while revision A stays in train. Compare the train job IDs with the test job IDs.',
        'Jobs 52 to 55 never appear in the train list. Ask which split rule keeps every revision of those IDs on one side.',
      ],
      reasons: [
        'A second row shuffle can leak the same job IDs again. The current lists already show jobs 42 to 47 in train and in test. Quoting 9/10 after another shuffle repeats the mixed report. A counterexample is job 42 revision C: a row split can still place that rewrite in test after revisions A and B trained the classifier.',
        'Jobs 41 to 51 stay together in train, including revisions A and B of jobs 42 to 47. Jobs 52 to 55 stay together in test. Retraining never sees those four IDs, so the later score is an unseen score. A counterexample to a row shuffle is job 42: revisions A and B already sit in train while revision C sits in test.',
        'Moving 52 to 55 into train leaves no unseen job IDs. Scoring only revision C of jobs 42 to 47 would report 6/6 and hide job 55. A counterexample is the current unseen miss on job 55.',
      ],
      explanation:
        'Keep every revision of one job ID on the same side. Jobs 41 to 51 stay in train, including both earlier revisions of jobs 42 to 47. Jobs 52 to 55 go to test and never enter train. Retrain on that train set only, then score the four unseen jobs. A random row split can still place revision C of job 42 in test after revision A sat in train. Four unseen jobs are also too few for a promise: one miss moves the rate by 1/4, which is 25 percentage points.',
    },
    patch: `train = [
    {"job_id": 41, "rev": "A", "text": "Junior analyst, graduates welcome", "y": "Y"},
    {"job_id": 41, "rev": "B", "text": "Junior analyst, graduates welcome, Sydney", "y": "Y"},
    {"job_id": 42, "rev": "A", "text": "Harbour Labs junior intake, graduates welcome", "y": "Y"},
    {"job_id": 42, "rev": "B", "text": "Harbour Labs junior intake, graduates welcome, hybrid", "y": "Y"},
    {"job_id": 43, "rev": "A", "text": "Harbour Labs staff architect, 8 years", "y": "N"},
    {"job_id": 43, "rev": "B", "text": "Harbour Labs staff architect, 8 years, Sydney", "y": "N"},
    {"job_id": 44, "rev": "A", "text": "Riverstone graduate developer program", "y": "Y"},
    {"job_id": 44, "rev": "B", "text": "Riverstone graduate developer program, Melbourne", "y": "Y"},
    {"job_id": 45, "rev": "A", "text": "Southbank associate engineer, graduates welcome", "y": "Y"},
    {"job_id": 45, "rev": "B", "text": "Southbank associate engineer, graduates welcome, hybrid", "y": "Y"},
    {"job_id": 46, "rev": "A", "text": "Southbank lead platform engineer", "y": "N"},
    {"job_id": 46, "rev": "B", "text": "Southbank lead platform engineer, on call", "y": "N"},
    {"job_id": 47, "rev": "A", "text": "North Quay junior data engineer, graduates welcome", "y": "Y"},
    {"job_id": 47, "rev": "B", "text": "North Quay junior data engineer, graduates welcome, Brisbane", "y": "Y"},
    {"job_id": 48, "rev": "A", "text": "North Quay principal data engineer", "y": "N"},
    {"job_id": 48, "rev": "B", "text": "North Quay principal data engineer, Sydney", "y": "N"},
    {"job_id": 49, "rev": "A", "text": "West End graduate analyst program", "y": "Y"},
    {"job_id": 49, "rev": "B", "text": "West End graduate analyst program, Perth", "y": "Y"},
    {"job_id": 50, "rev": "A", "text": "West End engineering manager", "y": "N"},
    {"job_id": 51, "rev": "A", "text": "East Pier junior tester, graduates welcome", "y": "Y"},
]
test = [
    {"job_id": 42, "rev": "C", "text": "Harbour Labs junior intake, graduates welcome, hybrid, 2 days", "y": "Y", "pred": "Y"},
    {"job_id": 43, "rev": "C", "text": "Harbour Labs staff architect, 8 years, hybrid", "y": "N", "pred": "N"},
    {"job_id": 44, "rev": "C", "text": "Riverstone graduate developer program, hybrid", "y": "Y", "pred": "Y"},
    {"job_id": 45, "rev": "C", "text": "Southbank associate engineer, graduates welcome, 2 days", "y": "Y", "pred": "Y"},
    {"job_id": 46, "rev": "C", "text": "Southbank lead platform engineer, hybrid", "y": "N", "pred": "N"},
    {"job_id": 47, "rev": "C", "text": "North Quay junior data engineer, graduates welcome, remote 2 days", "y": "Y", "pred": "Y"},
    {"job_id": 52, "rev": "A", "text": "Cedar Wharf graduate software engineer", "y": "Y", "pred": "Y"},
    {"job_id": 53, "rev": "A", "text": "Cedar Wharf senior platform lead", "y": "N", "pred": "N"},
    {"job_id": 54, "rev": "A", "text": "Lantern Bay associate graduate developer", "y": "Y", "pred": "Y"},
    {"job_id": 55, "rev": "A", "text": "Lantern Bay early-career engineers encouraged", "y": "Y", "pred": "N"},
]
extra_unseen = [
    {"job_id": 56, "rev": "A", "text": "Cedar Wharf graduate tester", "y": "Y"},
    {"job_id": 57, "rev": "A", "text": "Lantern Bay staff engineer", "y": "N"},
    {"job_id": 58, "rev": "A", "text": "West End graduate developer", "y": "Y"},
    {"job_id": 59, "rev": "A", "text": "East Pier principal tester", "y": "N"},
    {"job_id": 60, "rev": "A", "text": "Harbour Labs graduate analyst", "y": "Y"},
    {"job_id": 61, "rev": "A", "text": "Riverstone engineering manager", "y": "N"},
    {"job_id": 62, "rev": "A", "text": "Southbank graduate engineer", "y": "Y"},
    {"job_id": 63, "rev": "A", "text": "North Quay staff data engineer", "y": "N"},
]

def score(rows, key="pred"):
    correct = sum(row[key] == row["y"] for row in rows)
    return correct, len(rows)

def job_ids(rows):
    return {row["job_id"] for row in rows}

def group_split(rows, test_ids):
    train_rows = [row for row in rows if row["job_id"] not in test_ids]
    test_rows = [row for row in rows if row["job_id"] in test_ids]
    assert job_ids(train_rows).isdisjoint(job_ids(test_rows))
    for job_id in job_ids(rows):
        sides = {("test" if row["job_id"] in test_ids else "train") for row in rows if row["job_id"] == job_id}
        assert len(sides) == 1
    return train_rows, test_rows

def fit_memory(rows):
    memory = {}
    for row in rows:
        memory[row["job_id"]] = row["y"]
    return memory

def predict(row, memory):
    if row["job_id"] in memory:
        return memory[row["job_id"]]
    return "Y" if "graduate" in row["text"].lower() else "N"

seen = job_ids(train)
leaked = [row for row in test if row["job_id"] in seen]
unseen = [row for row in test if row["job_id"] not in seen]
assert score(test) == (9, 10)
assert score(leaked) == (6, 6)
assert score(unseen) == (3, 4)
assert seen.intersection(job_ids(test)) == {42, 43, 44, 45, 46, 47}

corpus = train + [{k: row[k] for k in ("job_id", "rev", "text", "y")} for row in test]
repaired_train, repaired_test = group_split(corpus, {52, 53, 54, 55})
assert job_ids(repaired_train) == set(range(41, 52))
assert job_ids(repaired_test) == {52, 53, 54, 55}
memory = fit_memory(repaired_train)
retrained = []
for row in repaired_test:
    pred = predict(row, memory)
    retrained.append({**row, "pred": pred})
assert score(retrained) == (3, 4)
assert predict(test[-1], memory) == "N"
assert predict({"job_id": 99, "text": "graduate helper", "y": "Y"}, memory) == "Y"
assert predict({"job_id": 98, "text": "staff engineer", "y": "N"}, memory) == "N"
assert group_split([], set()) == ([], [])

larger_test = repaired_test + extra_unseen
larger_rows = []
for row in larger_test:
    larger_rows.append({**row, "pred": predict(row, memory)})
assert job_ids(larger_rows) == set(range(52, 64))
assert score(larger_rows) == (11, 12)
assert [row["job_id"] for row in larger_rows if row["pred"] != row["y"]] == [55]
assert job_ids(repaired_train).isdisjoint(job_ids(larger_rows))

print("mixed", "%d/%d" % score(test))
print("leaked", "%d/%d" % score(leaked))
print("unseen", "%d/%d" % score(unseen))
print("shared", sorted(seen.intersection(job_ids(test))))
print("repaired_train_jobs", sorted(job_ids(repaired_train)))
print("repaired_test_jobs", sorted(job_ids(repaired_test)))
print("retrained_unseen", "%d/%d" % score(retrained))
print("one_miss_on_four", "1/4 = 25 percentage points")
print("larger_unseen", "%d/%d" % score(larger_rows))
print("one_miss_on_twelve", "1/12")
`,
    verify:
      'Copy the patch into eval_split.py and run python3 eval_split.py. Expect printed mixed 9/10, leaked 6/6 and unseen 3/4. Expect shared job IDs 42 43 44 45 46 47. Expect the repaired split to keep jobs 41 to 51 in train and jobs 52 to 55 in test, with no shared ID. Expect the retrained unseen score 3/4, with job 55 still pred N. Expect the empty split to return two empty lists. If any job ID appears on both sides, the group check must fail.',
    stretch: 'Your team adds a new revision of job 55 to training and keeps its original advert in the test set. What happens to the independence of the four-job test? How would you report the score if you simply removed job 55 from the original evaluation?',
    rubric: 'Job 55 would be on both sides. Keep both revisions together and retrain before a fresh evaluation. Removing the one original miss gives 3/3 on only three jobs. Calling that an improvement would hide a change in the denominator.',
  },
  {
    title: 'Pack five ranked passages for Job 42',
    brief:
      'The group-disjoint split from the last case is now the eval rule. The same assistant answers advert questions with RAG, retrieval-augmented generation: it fetches passages, then answers from that packed context. A token is a small chunk of text the budget counts. Overhead is the prompt text that sits outside the passages. The evidence budget is what remains after that overhead. A graduate asks how many remote days Job 42 offers. Read the five ranked candidates, pack them, and predict the answer before you change the packing steps.',
    evidence: `question How many remote days does Job 42 offer?
budget_tokens_after_overhead 250
packer scan rank order; keep a chunk when tokens <= remaining; else skip and continue
original rule: quote the first packed remote policy, even if archived
rank id job status tokens text
1 A 42 archived 180 Job 42 remote policy: 5 days per week.
2 B 99 current 120 Job 99 is onsite in Perth.
3 C 42 current 140 Job 42 Junior AI Engineer, Sydney, evaluation harnesses.
4 D 42 current 110 Job 42 remote policy: 2 days per week.
5 E 42 current 90 Job 42 contact: careers desk.`,
    outcome: `naive packed A tokens=180 remaining=70
skipped B C D E
answer 5 remote days
citation A archived job 42
supporting chunk D absent from context`,
    flow: ['Rank five chunks', 'Fill 250 tokens', 'Answer Job 42'],
    trace: [
      'The ranker returns A, B, C, D, then E. A is archived Job 42 with 180 tokens. The budget after overhead is 250.',
      'A fits and leaves 70 tokens. B needs 120, C needs 140, D needs 110 and E needs 90, so each later chunk is skipped and the scan continues.',
      'The packed context holds A only. The assistant answers 5 remote days and cites archived chunk A. Current chunk D never enters the prompt.',
    ],
    diagnose: {
      question:
        'The packer walks A to E in rank order and keeps a chunk when its tokens fit the remaining 250. What context and answer should you predict?',
      choices: [
        'C and D fill the budget, because current Job 42 passages should be preferred.',
        'A and E pack together, because 180 plus 90 is 270 and the packer will trim to 250.',
        'A packs alone, then the assistant answers 5 remote days from the archived Job 42 passage.',
      ],
      correct: 2,
      hints: [
        'Start with remaining 250. Read the token count on rank 1 before you look at later ranks.',
        'After the first chunk is kept, compare each later token count with the leftover budget. The scan still continues after a skip.',
      ],
      reasons: [
        'C and D are current Job 42 passages, but this packer walks rank order with no job or status check. Rank 1 is A with 180 tokens, and A fits in 250. A counterexample is that first keep: after A, remaining tokens are 70, so C and D cannot enter.',
        'The packer never joins two chunks into a 270 token bundle and never trims text. After A leaves 70, E needs 90, so E is skipped. A counterexample is the skip rule written in the evidence.',
        'A uses 180 and fits, leaving 70. B, C, D and E are all larger than 70, so the packed context is A only. A states 5 remote days, and that is the only packed passage. A counterexample to a C and D pack is the leftover 70 after A: D needs 110.',
      ],
      explanation:
        'Walk the ranked list with a 250 token budget. Chunk A uses 180 tokens and fits, leaving 70. Chunk B needs 120, C needs 140, D needs 110 and E needs 90, so each later chunk is skipped and the scan continues to the end. The packed context holds A only. A is the archived Job 42 passage that still says 5 remote days. D, the current 2 day policy, never enters the prompt, so the assistant answers 5 and cites A.',
    },
    repair: {
      question:
        'Keep the 250 token budget and the same greedy scan. Only chunk D supports this remote-days question. If D is absent, the assistant must abstain. Which repair answers from current Job 42 evidence?',
      choices: [
        'Keep current Job 42 chunks only, pack C then D, cite D, and answer 2 remote days.',
        'Keep rank order, raise the budget to 400, and leave A in first place.',
        'Drop A only, then pack the remaining ranks in order and cite the first packed chunk.',
      ],
      correct: 0,
      hints: [
        'Read status and job on each rank. Which rows are current and belong to Job 42?',
        'Keep those Job 42 current rows in the same rank order. Add their token counts against 250, then ask which packed chunk actually states remote days.',
      ],
      reasons: [
        'The filter leaves C, D and E. At 250, C uses 140 and D uses 110, total 250, and E is skipped. D is present, so the answer is 2 remote days with citation chunk D, current Job 42. A counterexample to citing C is the D text: only D states the current 2 day policy.',
        'Raising the budget to 400 still walks A first. A uses 180, B uses 120, remaining 100, C and D skip, E uses 90. Packed A, B and E still contain the archived 5 day line. Rank is not a freshness check. A counterexample is that 400 budget pack: D still misses.',
        'Dropping A still leaves B, a current Job 99 passage. B uses 120, remaining 130, C needs 140 and skips, D uses 110. Packed B and D still place Job 99 first, so citing the first packed chunk cites B. A counterexample is B itself: it never states Job 42 remote days.',
      ],
      explanation:
        'Filter to current Job 42 before any packing. A is archived and B belongs to Job 99, so both leave the list. The remaining order is C, D, then E. At 250 tokens, C uses 140 and D uses 110, which fills the budget exactly, and E is skipped. D is present, so the answer is 2 remote days and the citation is chunk D, current Job 42. Rank still matters after the filter: at 140 tokens C fits and D does not, so the assistant must abstain.',
    },
    patch: `chunks = [
    {"id": "A", "job_id": 42, "status": "archived", "tokens": 180, "text": "Job 42 remote policy: 5 days per week."},
    {"id": "B", "job_id": 99, "status": "current", "tokens": 120, "text": "Job 99 is onsite in Perth."},
    {"id": "C", "job_id": 42, "status": "current", "tokens": 140, "text": "Job 42 Junior AI Engineer, Sydney, evaluation harnesses."},
    {"id": "D", "job_id": 42, "status": "current", "tokens": 110, "text": "Job 42 remote policy: 2 days per week."},
    {"id": "E", "job_id": 42, "status": "current", "tokens": 90, "text": "Job 42 contact: careers desk."},
]

def pack(candidates, budget):
    packed = []
    remaining = budget
    skipped = []
    for chunk in candidates:
        if chunk["tokens"] <= remaining:
            packed.append(chunk)
            remaining -= chunk["tokens"]
        else:
            skipped.append(chunk["id"])
    return packed, remaining, skipped

def current_job(candidates, job_id):
    return [chunk for chunk in candidates if chunk["job_id"] == job_id and chunk["status"] == "current"]

# D is a labelled reference for this question in the fixture.
# Real applications must also verify the passage supports the claim.
def answer(packed):
    ids = [chunk["id"] for chunk in packed]
    if "D" in ids:
        return {"decision": "answer", "text": "2 remote days", "citation": "D current job 42"}
    return {"decision": "abstain", "text": "No packed current Job 42 passage states remote days.", "citation": None}

naive, naive_left, naive_skip = pack(chunks, 250)
assert [chunk["id"] for chunk in naive] == ["A"]
assert naive_left == 70
assert naive_skip == ["B", "C", "D", "E"]
assert "5 days" in naive[0]["text"]

filtered = current_job(chunks, 42)
assert [chunk["id"] for chunk in filtered] == ["C", "D", "E"]

for budget, expect_ids, expect_decision in (
    (100, ["E"], "abstain"),
    (110, ["D"], "answer"),
    (140, ["C"], "abstain"),
    (230, ["C", "E"], "abstain"),
    (250, ["C", "D"], "answer"),
    (400, ["C", "D", "E"], "answer"),
):
    packed, remaining, skipped = pack(filtered, budget)
    ids = [chunk["id"] for chunk in packed]
    result = answer(packed)
    used = sum(chunk["tokens"] for chunk in packed)
    assert ids == expect_ids
    assert result["decision"] == expect_decision
    assert used <= budget
    assert remaining == budget - used
    print("budget", budget, "packed", ids, "used", used, result["decision"], result["citation"])

wide, wide_left, wide_skip = pack(chunks, 400)
assert [chunk["id"] for chunk in wide] == ["A", "B", "E"]
assert wide_left == 10
assert "D" not in [chunk["id"] for chunk in wide]

drop_a = [chunk for chunk in chunks if chunk["id"] != "A"]
drop_packed, drop_left, drop_skip = pack(drop_a, 250)
assert [chunk["id"] for chunk in drop_packed] == ["B", "D"]
assert drop_packed[0]["id"] == "B"
assert drop_left == 20
assert drop_skip == ["C", "E"]

empty, empty_left, empty_skip = pack(filtered, 0)
assert empty == []
assert empty_left == 0
assert answer(empty)["decision"] == "abstain"
assert answer(pack(filtered, 250)[0])["citation"] == "D current job 42"
print("naive", [chunk["id"] for chunk in naive], naive_left, naive_skip)
print("budget400_unfiltered", [chunk["id"] for chunk in wide], wide_skip)
print("drop_a_only", [chunk["id"] for chunk in drop_packed], drop_left, drop_skip)
`,
    verify:
      'Copy the patch into pack_job42.py and run python3 pack_job42.py. Expect naive packed A, remaining 70, skipped B C D E. Filter to current Job 42, then compute each budget. At 100 only E fits. A contact address cannot tell you the remote policy, so abstain. At 110 expect D alone and answer 2 remote days citing D. At 140 expect C alone and abstain, because C displaced D. At 250 expect C and D, used 250, answer 2 remote days citing D. At 400 expect C D E. At 230 expect C and E, used 230, and abstain because D is absent. Unfiltered budget 400 must still pack A. If D is missing, the decision must be abstain.',
    stretch: 'The policy team expands D from 110 to 125 tokens. Keep the 250-token budget. Which passages survive the filtered scan now? Find the smallest budget at or above 250 that restores a supported answer.',
    rubric: 'C leaves 110 tokens. D now needs 125, so the packer skips it and fits E, leaving 20. Abstain. At 265 tokens, C and D fit exactly. Cite D for two days. A budget of 264 still misses D.',
  },
  {
    title: 'Review the candidate assistant on 100 cases',
    brief:
      'Job 42 packing now keeps current passages for the remote-days question. The same assistant has a candidate build ready for a canary, a small live trial beside the baseline assistant that already serves traffic. An unsupported answer states a fact with no packed source. A missing-source case is a question whose current advert passage is absent, so the safe reply is to abstain. p95 latency is the response time at the 95th percentile of the 100 fixture cases. Read the overall counts, the 8-case slice, and the three gates before you decide.',
    evidence: `fixture n=100
baseline correct=92/100 unsupported=0
baseline missing_source n=8 abstain=8 unsupported=0
candidate correct=96/100 unsupported=1 p95_ms=1450
candidate missing_source n=8 abstain=7 unsupported=1
candidate other_errors=3 kind=benign
gates unsupported==0 correct>=95 p95_ms<=2000
canary_live n=20 correct=19 unsupported=0 missing_source_seen=0
review note candidate overall 96 beats baseline 92`,
    outcome: `gate unsupported fail count=1
gate correct pass 96>=95
gate p95 pass 1450<=2000
decision HOLD
missing_source candidate abstain=7 unsupported=1
baseline missing_source abstain=8 unsupported=0`,
    flow: ['Score 100 cases', 'Read the small slice', 'Apply three gates'],
    trace: [
      'The baseline scores 92/100 with 0 unsupported answers. The candidate scores 96/100 with p95 1450 ms, and the live canary records 19/20 with 0 missing-source cases seen.',
      'The missing-source slice has 8 cases. Baseline abstains on all 8. The candidate abstains on 7 and returns 1 unsupported answer. The other 3 candidate errors are marked benign.',
      'Correct 96 meets 95, and p95 1450 sits under 2000. Unsupported count is 1, so the hard gate fails and the decision is HOLD.',
    ],
    diagnose: {
      question:
        'The candidate is 96/100 with p95 1450 ms. The baseline is 92/100. The hard gate asks for zero unsupported answers, at least 95/100 correct, and p95 at most 2000 ms. What should you predict?',
      choices: [
        'Ship the candidate, because 96 is at least 95 and p95 1450 is within 2000.',
        'Hold the candidate, because one missing-source case returned an unsupported answer.',
        'Ship the candidate, because it beat the baseline by 4 correct answers.',
      ],
      correct: 1,
      hints: [
        'Write the three gate lines on paper. Tick each line from the candidate counts, including the missing-source slice.',
        'Compare candidate missing_source unsupported=1 with baseline missing_source unsupported=0. Then read the unsupported==0 gate.',
      ],
      reasons: [
        'Correct 96 and p95 1450 do pass their two lines. The same evidence also shows unsupported=1 on the missing-source slice. A counterexample is that one case: the unsupported==0 gate still fails.',
        'The candidate has 1 unsupported answer on 8 missing-source cases, while baseline abstained on all 8. Two gates can pass and the release still holds, because the hard gate needs every line. A counterexample to shipping on 96/100 is that one unsupported missing-source case.',
        '96 minus 92 is 4 extra correct answers, yet the baseline comparison is not one of the three gates. A counterexample is the unsupported count: 1 is still above zero after the overall gain.',
      ],
      explanation:
        'Read the three gates separately. The candidate is 96/100, which meets the 95 minimum, and p95 is 1450 ms, which sits under 2000 ms. The missing-source slice has 8 cases. Baseline abstained on all 8. The candidate abstained on 7 and returned 1 unsupported answer. The hard gate asks for zero unsupported answers, so that one case fails the release. Overall 96 versus baseline 92 hides the slice. The other 3 candidate errors are marked benign and do not repair the unsupported answer.',
    },
    repair: {
      question:
        'The candidate failed the unsupported-answer gate. Baseline traffic is still available. Which repair keeps a safe serving path and still demands a full rerun before the candidate returns?',
      choices: [
        'Keep the candidate live, because 96/100 already beat 92/100 and the canary saw 19/20.',
        'Lower the correct-answer gate to 92 so the baseline would also pass a fresh reading.',
        'Send traffic back to the baseline, fix the missing-source abstain, then rerun all 100 cases.',
      ],
      correct: 2,
      hints: [
        'The live canary saw 20 requests and missing_source_seen=0. Compare that sample with the 8 missing-source fixture cases.',
        'Baseline missing_source unsupported=0. Ask what should serve traffic while the candidate is held, and what a later full rerun must show.',
      ],
      reasons: [
        'The canary 19/20 and the overall 96/100 still leave unsupported=1 on the fixture slice. A counterexample is missing_source_seen=0: the live sample never touched the failing slice, so it cannot clear that gate.',
        'Lowering the correct gate to 92 would hide the baseline score, and it would still leave unsupported==0 in place. The candidate would keep failing on the same missing-source case. The gates were set before this review. A counterexample is candidate unsupported=1: a lower correct minimum does not turn that count into zero.',
        'Rollback sends traffic back to the baseline assistant that abstained on all 8 missing-source cases. The candidate stays off, the abstain path is fixed, and the same 100 cases run again, including the 8-case slice. A counterexample to trusting the canary is missing_source_seen=0 on those 20 live requests.',
      ],
      explanation:
        'Send live traffic back to the baseline assistant, because the candidate failed the unsupported-answer gate. Rollback restores the last serving version. It does not claim that baseline 92/100 now meets the 95 minimum. Keep the candidate off the live path, repair the missing-source abstain, then rerun the same 100 cases, including all 8 missing-source items. Ship only after unsupported answers are 0, correct answers are at least 95, and p95 is at most 2000 ms. A later sample cannot replace that full rerun.',
    },
    patch: `import math

baseline = {
    "name": "baseline",
    "n": 100,
    "correct": 92,
    "unsupported": 0,
    "missing_n": 8,
    "missing_abstain": 8,
    "missing_unsupported": 0,
    "benign_errors": 8,
}
candidate = {
    "name": "candidate",
    "n": 100,
    "correct": 96,
    "unsupported": 1,
    "missing_n": 8,
    "missing_abstain": 7,
    "missing_unsupported": 1,
    "benign_errors": 3,
    "p95_ms": 1450,
}
canary = {"n": 20, "correct": 19, "unsupported": 0, "missing_source_seen": 0}
latencies = [1200] * 94 + [1450] + [1800] * 5

def p95_ms(values):
    if not values:
        raise ValueError("p95 needs at least one latency")
    ordered = sorted(values)
    rank = math.ceil(0.95 * len(ordered))
    return ordered[rank - 1]

def gate(run):
    if run["n"] != 100 or run.get("missing_n") != 8:
        return "HOLD", ["incomplete fixture"]
    if not slice_ok(run):
        return "HOLD", ["inconsistent counts"]
    fails = []
    if run["unsupported"] != 0:
        fails.append("unsupported")
    if run["correct"] < 95:
        fails.append("correct")
    if "p95_ms" not in run or run["p95_ms"] > 2000:
        fails.append("p95")
    decision = "SHIP" if not fails else "HOLD"
    return decision, fails

def slice_ok(run):
    return (
        run["missing_abstain"] + run["missing_unsupported"] == run["missing_n"]
        and run["correct"] + run["unsupported"] + run["benign_errors"] == run["n"]
        and run["missing_unsupported"] <= run["unsupported"]
    )

assert slice_ok(baseline)
assert slice_ok(candidate)
assert baseline["correct"] + baseline["benign_errors"] == 100
assert candidate["correct"] + candidate["unsupported"] + candidate["benign_errors"] == 100
assert candidate["unsupported"] + candidate["benign_errors"] == 4
assert p95_ms(latencies) == 1450
assert len(latencies) == 100
assert gate(candidate) == ("HOLD", ["unsupported"])
assert candidate["correct"] >= 95
assert candidate["p95_ms"] <= 2000
assert baseline["unsupported"] == 0
assert baseline["correct"] < 95
assert canary["missing_source_seen"] == 0
assert canary["unsupported"] == 0
assert candidate["missing_unsupported"] == 1

repaired = dict(candidate)
repaired["unsupported"] = 0
repaired["missing_unsupported"] = 0
repaired["missing_abstain"] = 8
repaired["correct"] = 97
repaired["benign_errors"] = 3
assert slice_ok(repaired)
assert gate(repaired) == ("SHIP", [])
assert gate(canary) == ("HOLD", ["incomplete fixture"])
no_timing = dict(repaired)
del no_timing["p95_ms"]
assert gate(no_timing) == ("HOLD", ["p95"])

slow = dict(repaired)
slow["p95_ms"] = 2001
assert gate(slow) == ("HOLD", ["p95"])
low = dict(repaired)
low["correct"] = 94
low["benign_errors"] = 6
assert gate(low)[0] == "HOLD"
assert p95_ms([2000]) == 2000
try:
    p95_ms([])
    raise AssertionError("empty latency list must fail")
except ValueError:
    pass

print("baseline_correct", "%d/%d" % (baseline["correct"], baseline["n"]))
print("candidate_correct", "%d/%d" % (candidate["correct"], candidate["n"]))
print("candidate_p95", p95_ms(latencies))
print("candidate_gate", gate(candidate))
print("canary", "%d/%d" % (canary["correct"], canary["n"]), "missing_seen", canary["missing_source_seen"])
print("rollback", "baseline", "re_eval_required", True)
print("repaired_gate", gate(repaired))
`,
    verify:
      'Copy the patch into canary_gate.py and run python3 canary_gate.py. Expect baseline 92/100 with unsupported 0 and missing-source abstain 8/8. Expect candidate 96/100, p95 1450 from the 100 latencies, and gate HOLD with fail unsupported. Expect 96 >= 95 and 1450 <= 2000 to pass their own lines. Expect canary 19/20 with missing_source_seen 0. Expect the repaired fixture with unsupported 0, missing abstain 8, correct 97 and p95 1450 to SHIP. Expect p95 2001 to HOLD. Expect correct 94 to HOLD. An empty latency list must raise ValueError.',
    stretch: 'The next canary has 19 correct answers in 20 requests. None needed a missing source. A teammate wants to resume full traffic. Which checks can that sample support, and what do you need to measure again?',
    rubric: '19/20 is 95%, but zero missing-source requests means no evidence about that failure mode. Keep the rollback. Replay the full 100-case fixture, including all eight missing-source cases. Require zero unsupported answers, at least 95 correct and p95 at or below 2,000 ms.',
  },
] as const;

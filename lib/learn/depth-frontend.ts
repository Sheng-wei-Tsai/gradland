export const incidents = [
  {
    title: 'Recover focus after a failed job-alert submit',
    brief: 'You are reviewing a graduate job-search page. Save this search should store keywords, city and an optional minimum salary in AUD. A keyboard user presses Enter on Save with empty keywords and salary 12k. This form uses novalidate for custom checks. Red error text appears, and the user presses Tab. Read the log, predict where focus goes, then repair the submit path without moving focus while someone is still typing.',
    evidence: `form novalidate · DOM order #alert-q, #alert-city, #alert-salary, #save-alert, #job-results
t=0ms  Enter  activeElement=#save-alert  q=""  city="Perth"  salary="12k"
t=1ms  submit handler preventDefault  no POST /api/alerts
t=2ms  paint #err-q "Enter keywords"
t=2ms  paint #err-salary "Use a whole number from 20000 to 1000000"
t=3ms  activeElement=#save-alert
t=4ms  #alert-q aria-invalid=null  aria-describedby=null`,
    outcome: `t=5ms  Tab  activeElement=#job-results
VO     "Save this search, button" then "Results"`,
    flow: ['Enter on Save', 'Errors painted', 'Tab leaves form'],
    trace: [
      'At t=0ms Enter submits from #save-alert with q empty and salary 12k. At t=1ms preventDefault cancels the browser default, so no POST leaves the page.',
      'At t=2ms the two error strings paint. At t=3ms activeElement is still #save-alert. At t=4ms #alert-q has aria-invalid null and aria-describedby null.',
      'At t=5ms Tab moves focus to #job-results. VoiceOver names Save this search, then Results, and never names #alert-q or either error.',
    ],
    diagnose: {
      question: 'After Enter at t=0ms, what does the next Tab at t=5ms do, and what does the keyboard user miss?',
      choices: [
        'Tab leaves Save for Results. Keywords stays unfocused, and neither error is named.',
        'Focus jumps to Keywords, because it is the first empty required field on the form.',
        'Tab lands on Keywords, then skips both error strings because those nodes cannot take focus.',
      ],
      correct: 0,
      hints: [
        'Find activeElement at t=3ms, then look one position ahead in the DOM order.',
        'The form uses novalidate. Who needs to move focus when the browser leaves the checks to your script?',
      ],
      reasons: [
        'With novalidate and no explicit focus call, t=3ms still shows #save-alert. Tab then follows DOM order from the button to #job-results, leaving the empty keywords field behind.',
        'That jump is what a native required field does. The t=3ms log is a counterexample: activeElement is still #save-alert, so the browser never moved focus to Keywords.',
        'Error paragraphs are usually not tab stops, but that is not this failure. Tab at t=5ms lands on #job-results, not #alert-q, so the user never even reaches the invalid field.',
      ],
      explanation: 'Enter at t=0ms submits Save this search. The form uses novalidate. Normally the browser would check required fields before dispatching submit. Here the handler runs and preventDefault stops navigation. The script must move focus itself. Keywords are empty and salary is 12k, so two error strings paint at t=2ms. The t=3ms log still shows activeElement, the focused node, on the Save button. At t=4ms Keywords has no aria-invalid flag and no aria-describedby link to its error. Tab at t=5ms therefore leaves the button and lands on Results. The empty field and both errors stay unnamed.',
    },
    repair: {
      question: 'Keep the custom submit handler that validates salary before sending. Which repair lets a keyboard user recover after this failed submit, without moving focus on each keystroke?',
      choices: [
        'Put role=alert on both error nodes and leave focus on Save so the live text announces.',
        'Set aria-invalid on Keywords, City and salary, then move focus to the first field.',
        'Mark only the invalid fields, point each at its error, then focus Keywords.',
      ],
      correct: 2,
      hints: [
        'City is valid. A repair that flags every control will make a screen reader report a false error on Perth.',
        'Count the failed fields in the t=2ms paints, then walk DOM order from the top of the form. Each error still needs a link from its input.',
      ],
      reasons: [
        'A live alert can speak the text, but t=5ms already showed Tab leaving Save. A counterexample: the user still has to hunt backward for Keywords, and the error is still unconnected to the field.',
        'City held Perth and did not fail. Marking it aria-invalid is a false error. Focus on the first field happens to match Keywords here, but the invalid flags would still lie about City.',
        'Keywords and salary failed, City did not. Link each invalid input to its error id, set aria-invalid only on those two, then focus Keywords, the first invalid control in DOM order.',
      ],
      explanation: 'Keywords is first in DOM order and empty, City is valid, and salary 12k is third. Mark only the two failed inputs aria-invalid true, keep each aria-describedby pointing at its error id, unhide the two error nodes, then call focus on Keywords. A keyboard user lands on the first problem and hears the field name plus Enter keywords. After they type react and submit again, Keywords is valid, so focus moves to salary. City never needs a false invalid flag, and focus does not jump while the graduate is still typing.',
    },
    patch: `// save-alert.js. The form has labelled inputs and hidden
// error paragraphs #err-q and #err-salary with the messages above.
form.noValidate = true; // run our checks on submit
form.addEventListener('submit', event => {
  event.preventDefault();
  const pay = salaryInput.value.trim();
  const invalidPay = pay !== '' && (!/^[0-9]+$/.test(pay)
    || Number(pay) < 20000 || Number(pay) > 1000000);
  let first;
  for (const [field, error, bad] of [
    [qInput, errQ, !qInput.value.trim()],
    [salaryInput, errSalary, invalidPay]
  ]) {
    error.hidden = !bad;
    if (bad) {
      first ??= field;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }
  if (first) first.focus();
  else saveAlert(new FormData(form));
});`,
    verify: 'Load the form. Leave keywords empty, type 12k in salary, press Enter on Save. Expect activeElement #alert-q, aria-invalid true, aria-describedby err-q, and #err-q text Enter keywords. Tab once: expect #alert-city. Tab again: expect #alert-salary. Type react in keywords, submit again: expect focus on #alert-salary and #alert-q aria-invalid removed. Type 80000, submit: expect one POST /api/alerts and no error nodes visible. Repeat the first submit with a mouse click on Save: same focus target #alert-q.',
    stretch: 'The client now accepts salary 15000, but POST /api/alerts returns 400 with field alert-salary and message Minimum salary is 20000. Keywords are react. Keep the typed values. Move focus to the field named in the response, attach that server message, and do not send a second POST until the graduate edits and submits again.',
    rubric: 'Pass if a 400 for alert-salary leaves q as react and salary as 15000, sets focus to #alert-salary, exposes the server message through aria-describedby, and records zero extra POST calls before the next submit. Fail if focus stays on Save, if the message is only a toast, or if the client retries on its own.',
  },
  {
    title: 'Drop a late Perth page after the city changes',
    brief: 'The same graduate job-search page lists 10 Perth cards of 11 matches. The graduate clicks Load more, then quickly sets city to Melbourne. Melbourne returns 4 jobs. A moment later the old Perth page-2 reply arrives. A stale response is a reply to an older request that arrives after a newer one. A request id is a counter that names each fetch. Trace the request ids, predict the final list, then repair Load more so a late page cannot rewrite a newer city.',
    evidence: `t=0ms    req 41 Perth p1  200  cards=10 total=11 hasMore=true
t=120ms  click Load more  requestId stays 41  fetch Perth p2
t=200ms  city=Melbourne   requestId 41 to 42  fetch Melbourne p1
t=340ms  req 42           200  MEL-8 MEL-3 MEL-1 MEL-9 total=4
t=340ms  UI               4 cards  "4 jobs found"
t=510ms  Perth p2         200  PER-10 total=11
t=510ms  loadMore appends PER-10  setTotal 11  (no id check)`,
    outcome: `t=510ms  UI               5 cards  last=PER-10 Perth  "11 jobs found"`,
    flow: ['Load more Perth', 'Melbourne wins', 'Stale page add'],
    trace: [
      'At t=0ms request 41 has painted 10 Perth cards of total 11. At t=120ms Load more fetches Perth page 2 and leaves requestId at 41.',
      'At t=200ms city becomes Melbourne and requestId moves from 41 to 42. At t=340ms request 42 returns MEL-8, MEL-3, MEL-1, MEL-9 and total 4.',
      'At t=510ms Perth page 2 returns PER-10 and total 11. loadMore skips the id check, appends PER-10, and the UI shows 5 cards with count 11.',
    ],
    diagnose: {
      question: 'Melbourne has already painted 4 cards at t=340ms. What is on screen after the Perth page-2 reply at t=510ms, and why?',
      choices: [
        'Four Melbourne cards stay, because request 42 already replaced request 41.',
        'Five cards show, last card PER-10 in Perth, and the live count reads 11.',
        'The list empties into an error, because Perth page 2 reused request id 41.',
      ],
      correct: 1,
      hints: [
        'Load more at t=120ms did not change requestId. Read the loadMore line at t=510ms before you trust the Melbourne paint.',
        'The t=340ms paint is not the last write. Read both t=510ms lines, including the handler note beside the Perth page-2 reply.',
      ],
      reasons: [
        'Request 42 did replace the list at t=340ms. The t=510ms log is the counterexample: loadMore appends PER-10 anyway, because that path never compares request ids.',
        'At t=340ms the UI holds MEL-8, MEL-3, MEL-1 and MEL-9. At t=510ms loadMore appends PER-10 and setTotal writes 11, so five cards remain and the count no longer matches Melbourne.',
        'A reused id would matter only if loadMore checked it. The t=510ms handler appends and sets total 11. No error line appears in the evidence.',
      ],
      explanation: 'At t=0ms request 41 has already painted 10 Perth cards of total 11. Load more at t=120ms starts Perth page 2 but leaves the id at 41. City change at t=200ms starts request 42 for Melbourne page 1. At t=340ms request 42 wins: four Melbourne ids MEL-8, MEL-3, MEL-1 and MEL-9, total 4. At t=510ms Perth page 2 returns PER-10 with total 11. The loader still appends because loadMore never checks the id, then writes total 11. The list is five cards, last card Perth, count 11.',
    },
    repair: {
      question: 'Keep Load more. The test double ignores AbortController, the browser API that cancels fetch, and still delivers Perth page 2. Melbourne may finish first or last. Which repair keeps the list honest?',
      choices: [
        'Give Load more the next request id, and ignore any reply whose id is stale.',
        'Abort the Perth page-2 fetch as soon as the city select changes to Melbourne.',
        'Append page-2 jobs only when every returned card city matches the select.',
      ],
      correct: 0,
      hints: [
        'The regression double still delivers Perth page 2 after cancel. A repair that only aborts cannot be the whole guard.',
        'PER-10 is a real Perth job. Matching city text does not tell you whether that page belongs to the search now on screen.',
      ],
      reasons: [
        'Load more and the Melbourne change both call load, so each takes the next id. When Perth page 2 returns, its id is no longer current, and the handler returns before append or setTotal.',
        'Abort is useful cleanup, but the question says the double ignores cancel and still delivers PER-10. Without an id check, that late delivery still appends after Melbourne.',
        'City matching looks tidy until Melbourne page 2 returns a remote card whose city string is not Melbourne. A counterexample: that valid card would be dropped, while a late Perth page could still match an old Perth select.',
      ],
      explanation: 'Load more and the Melbourne change both call load, so each must take the next request id. Perth page 2 becomes 42, Melbourne page 1 becomes 43. When Perth page 2 returns, 42 is not 43, so the handler returns before append or setTotal. Melbourne paints MEL-8, MEL-3, MEL-1, MEL-9 and total 4. If Melbourne is slower, page 2 still fails the id check after 43 starts. Abort alone is not enough here: the regression double ignores cancel and still delivers Perth page 2.',
    },
    patch: `excerpt: jobs-load.js  Load more and city change both call load
let requestId = 0;
async function load(filters, page) {
  const id = ++requestId;
  let data;
  try {
    const res = await fetch(jobsUrl(filters, page));
    if (!res.ok) throw Error('Search failed');
    data = await res.json();
  } catch {
    if (id === requestId) showSearchError();
    return;
  }
  if (id !== requestId) return;
  setJobs(prev => page === 1 ? data.jobs : appendNew(prev, data.jobs));
  setPage(page);
  setTotal(data.total);
  setHasMore(data.hasMore);
}
onCityChange(city => load({ ...currentFilters(), city }, 1));
onLoadMore(() => load(currentFilters(), currentPage() + 1));`,
    verify: 'Seed Perth page 1 with 10 cards and total 11. Click Load more, then set city to Melbourne before either reply. Resolve Melbourne page 1 first: expect cards MEL-8, MEL-3, MEL-1, MEL-9, total 4, PER-10 absent. Resolve Perth page 2: expect the same 4 cards and total 4. Repeat with Perth page 2 rejecting: expect no error banner and the same 4 Melbourne cards. Confirm the late Perth reply never changes total from 4 to 11.',
    stretch: 'Melbourne now has total 14 and hasMore true, with 10 cards on page 1. Perth page 2 is still ignored. After that, Load more must request Melbourne page 2, keep the 10 Melbourne cards, and append only the new Melbourne ids. Give every fetch a fresh ID, including Load more.',
    rubric: 'Pass if the ignored Perth page 2 leaves 10 Melbourne cards, the next Load more URL contains city=Melbourne and page=2, and the appended ids are absent from the first Melbourne page. Fail if the request asks for Perth, if page stays 1, or if PER-10 appears in the list or the count.',
  },
  {
    title: 'Stop the Save button moving under the pointer',
    brief: 'The same job-search page now paints a featured banner and a visible result count. On a 375 px wide phone, the graduate aims at Save on card J19. The banner then decodes, the count node is inserted, and the graduate clicks. A layout shift is visible content moving between frames. PerformanceObserver is the browser API that reports those layout-shift entries. A live region is a node whose text changes can be announced without moving focus. Measure both shifts from the log, including the hadRecentInput flag, then reserve space so the button stays put.',
    evidence: `viewport 375x667  banner file 750x280  first paint h=0  save-J19 y=508
PerformanceObserver layout-shift entries are listed with each move
t=180ms  banner decoded  used h=140  save-J19 y=648  shift=0.184 hadRecentInput=false
t=200ms  click Graduate chip
t=400ms  pointer y=660  hit save-J19  button box 648-688
t=420ms  fetch done  total=7  list includes J19
t=421ms  insert #job-count h=24  save-J19 y=672  shift=0.028 hadRecentInput=true`,
    outcome: `t=430ms  click y=660  miss save-J19  button box now 672-712
CLS reported 0.184  counted sum would be 0.184+0.028=0.212`,
    flow: ['Banner decode', 'Count inserted', 'Click misses Save'],
    trace: [
      'At first paint the banner height is 0 and save-J19 sits at y=508. At t=180ms the banner used height becomes 140, save-J19 moves to y=648, and the shift scores 0.184.',
      'At t=200ms the Graduate chip is clicked. At t=421ms #job-count is inserted with height 24, save-J19 moves from y=648 to y=672, and hadRecentInput is true.',
      'At t=400ms y=660 hits save-J19 in box 648-688. At t=430ms the same y=660 misses the button, now in box 672-712. Reported CLS stays 0.184.',
    ],
    diagnose: {
      question: 'The pointer waits at y=660 from t=400ms and clicks at t=430ms. What does the browser report, and what does the click hit?',
      choices: [
        'CLS is 0.212, and the click still hits Save because 0.028 sits inside 500ms.',
        'CLS is 0.028, and the click hits Apply, because the banner shift is excluded.',
        'CLS reports 0.184, and the click at y=660 misses Save after the 24 px move.',
      ],
      correct: 2,
      hints: [
        'CLS, Cumulative Layout Shift, drops a shift when hadRecentInput is true. Check that flag on the t=421ms entry.',
        'At t=400ms the Save box is 648-688. Add the 24 px shift at t=421ms to both edges. Does y=660 still fall inside?',
      ],
      reasons: [
        'Adding 0.184 and 0.028 does give 0.212, but the t=421ms entry has hadRecentInput true, so reported CLS keeps only 0.184. The click still misses: y=660 is outside 672-712.',
        'The banner shift at t=180ms has hadRecentInput false, so it is the value CLS keeps. Apply is not in this log. The miss is Save moving from box 648-688 to 672-712.',
        'The Graduate click at t=200ms starts a 500ms window, and 421 minus 200 is 221, so the 0.028 shift is excluded and CLS reports 0.184. After the 24 px move, y=660 sits above Save.',
      ],
      explanation: 'The banner box is height 0 until t=180ms, then 140 px, and save-J19 moves down 140 px. That shift scores 0.184 with hadRecentInput false, so CLS keeps it. The Graduate click at t=200ms starts a 500 ms input window. The count node is inserted at t=421ms, 221 ms later, moves save-J19 from y=648 to y=672, and scores 0.028 with hadRecentInput true, so reported CLS stays 0.184. The pointer at y=660 was on Save at t=400ms. After the 24 px move, y=660 sits above the button.',
    },
    repair: {
      question: 'Keep the visible count. Image bytes may still arrive late. The reserved box must exist before decode, and the live update must not wait. Which repair holds Save still?',
      choices: [
        'Fade the banner in after decode, and hide the count until the click finishes.',
        'Give the banner width and height, and update a reserved polite status slot.',
        'Lazy-load the banner, and move the count below the last card after results.',
      ],
      correct: 1,
      hints: [
        'Hiding or delaying the count fails the constraint that the live update must not wait. The banner still needs a box at first paint.',
        'The file is 750 by 280. At 375 px width that scale is one half, so the reserved height is 140 px before decode.',
      ],
      reasons: [
        'A fade does not reserve the 140 px hole, so cards still jump when the bitmap arrives. Hiding the count until click also breaks the live update the brief asked you to keep.',
        'Width 750 and height 280 reserve 140 px at a 375 px column. A status node with min-height 24 px can change from empty to 7 jobs found without inserting a new row, so save-J19 stays at y=672 from first paint.',
        'Lazy-load still leaves height 0 until the banner nears the viewport, which is the t=180ms jump. Moving the count below the last card still inserts 24 px and can shove later controls.',
      ],
      explanation: 'The image is 750 by 280. At a 375 px wide column that ratio is half, so the reserved height is 140 px before any bytes decode. Give the img width 750 and height 280, and CSS aspect-ratio 750 / 280. Keep one status node with min-height 24 px and aria-live polite, present from first paint. Those two reservations move save-J19 from the broken first-paint y=508 to y=672, because 508+140+24=672. When total becomes 7, replace the status text in place. Cards do not move, a click at y=684 hits Save, and the count stays visible.',
    },
    patch: `excerpt: results.html
<img class="banner" src="/featured-j19.jpg" width="750" height="280"
     alt="Hiring team outside the J19 Melbourne office" />
<p id="job-count" role="status" aria-live="polite"></p>
excerpt: results.css
.banner { width: 100%; height: auto; aspect-ratio: 750 / 280; }
#job-count { line-height: 1.5rem; min-height: 1.5rem; }
excerpt: results.js  update text in the reserved node
countNode.textContent = total + ' jobs found';`,
    verify: 'Open the page at 375 px width with the banner cache disabled. Assume a 16 px root so 1.5 rem is 24 px. Before decode, expect the banner box height 140, #job-count min-height 24, and save-J19 y=672. After total=7, expect #job-count text 7 jobs found in the same node, not a newly inserted paragraph, and save-J19 still at y=672. Click Graduate, wait for results, then click y=684: expect the event target id save-J19. Collect layout-shift entries after first paint of the reserved boxes: expect no extra shift from the banner or the count. Confirm a polite announcement of 7 jobs found.',
    stretch: 'At 200 percent text zoom the status sentence wraps onto two lines, so the slot grows from one 48 px line to two lines totalling 96 px (32 px root, 1.5 line-height) and Save moves again. Keep the visible count. Reserve enough min-height for two lines at that zoom, remeasure save-J19 before and after total=7, and keep the live region polite.',
    rubric: 'Pass if at 200 percent zoom the status slot is at least 96 px (3rem at a 32 px root) before results arrive, save-J19 y is unchanged after 7 jobs found, and the click target remains save-J19. Fail if the node is still only 48 px, if the count is visually hidden to dodge the wrap, or if a new paragraph is inserted above the cards.',
  },
] as const;

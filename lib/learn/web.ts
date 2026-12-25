import type { SkillContent } from '../skill-content';

export const webLessons: Record<string, SkillContent> = {
  'tailwind-css': {
    realWorld: 'A community venue wants the same workshop card on a phone and a reception display. Build a small Tailwind example and check how it handles a long title, keyboard focus and a dark colour scheme.',
    takeaways: [
      'Start with a layout that works at the narrowest width.',
      'Use complete class names that the build can discover.',
      'Extract a component when repeated markup and behaviour need to change together.',
    ],
    topics: [
      {
        id: 'card-grid',
        text: 'Read a mobile-first grid',
        detail: 'The unprefixed rule applies at every width until another rule overrides it. The md prefix takes effect at the configured medium breakpoint and continues above it.',
        example: `<ul class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  <li class="min-w-0 p-4">West End pottery workshop</li>
</ul>
<!-- Add five more items. Resize across both breakpoints. -->`,
      },
      {
        id: 'status-colours',
        text: 'Map data to complete utilities',
        detail: 'An assistant may build a class by joining a colour name to a prefix. Tailwind scans source text, so keep each possible utility intact and test both outcomes in a production build.',
        example: `const status = {
  open: 'bg-green-100 text-green-900',
  full: 'bg-slate-100 text-slate-900',
} as const
function Status({ full }: { full: boolean }) {
  return <span className={full ? status.full : status.open}>
    {full ? 'Full' : 'Places available'}
  </span>
}`,
      },
      {
        id: 'button-states',
        text: 'Check focus in both themes',
        detail: 'Share one button style across all cards. Put the focus indicator outside the button and check that a parent with hidden overflow does not clip it.',
        example: `<button type="button" class="rounded bg-slate-900 px-4 py-2 text-white
  dark:bg-white dark:text-slate-900
  focus-visible:outline-2 focus-visible:outline-offset-4
  focus-visible:outline-blue-600 dark:focus-visible:outline-blue-300">
  View session
</button>`,
      },
      {
        id: 'theme-token',
        text: 'Name a shared design decision',
        detail: 'In a Tailwind v4 stylesheet, a theme variable can supply a utility across components. Reserve @apply for a selector that needs a consistent group of utilities, such as headings inside imported article content.',
        example: `@import "tailwindcss";
@theme { --color-venue: #115e59; }
.workshop-copy h2 { @apply text-venue text-xl font-semibold; }`,
      },
    ],
  },
  'react-hooks-advanced': {
    realWorld: 'A suburb picker appears in both a toolbar and a mobile filter panel. Changing the suburb must reset pagination everywhere without making a second request for the old page.',
    takeaways: [
      'Group changes that must happen together in one reducer action.',
      'Share state at the closest common parent and keep transient values local.',
      'Measure a slow interaction before adding memoisation.',
    ],
    topics: [
      {
        id: 'atomic-change',
        text: 'Reset pagination with a reducer',
        detail: 'If the user is on page six and picks a suburb with one page, update both values together. A separate effect to reset the page would allow an intermediate render with the wrong page.',
        example: `type Query = { suburb: string; page: number }
type Action = { type: 'pick'; suburb: string } | { type: 'next' }
function reduce(q: Query, a: Action): Query {
  return a.type === 'pick'
    ? { suburb: a.suburb, page: 1 }
    : { ...q, page: q.page + 1 }
}
// reduce({ suburb: 'Milton', page: 6 }, { type: 'pick', suburb: 'Toowong' })`,
      },
      {
        id: 'query-context',
        text: 'Expose a small custom hook',
        detail: 'Supply the current query from a provider around both panels. A guarded hook makes a missing provider obvious during development instead of silently showing default results.',
        example: `const QueryContext = createContext<Query | null>(null)
function useQueryState() {
  const value = useContext(QueryContext)
  if (value === null) throw new Error('Missing query provider')
  return value
}
// In the parent with const [query, dispatch] = useReducer(reduce, initial):
// <QueryContext.Provider value={query}>{children}</QueryContext.Provider>`,
      },
      {
        id: 'ref-focus',
        text: 'Restore focus with a ref',
        detail: 'Use a ref to reach a mounted button without triggering a render. Keep the panel’s visibility in state because it changes what the visitor sees.',
        example: `const trigger = useRef<HTMLButtonElement>(null)
function closePanel() {
  setOpen(false)
  trigger.current?.focus()
}
// <button ref={trigger} onClick={() => setOpen(true)}>Filters</button>
// Check that the trigger stays mounted and focusable while the panel closes.`,
      },
      {
        id: 'profile-list',
        text: 'Profile a filter before caching it',
        detail: 'Record five identical panel toggles with the React Profiler. A stable rows array lets useMemo reuse the filtered result, while useCallback can preserve a function passed to a memoised child.',
        example: `const visible = useMemo(
  () => rows.filter(row => row.suburb === suburb),
  [rows, suburb]
)
const nextPage = useCallback(() => dispatch({ type: 'next' }), [dispatch])
// Repeat the recording. If the parent rebuilds rows each render, inspect that first.`,
      },
    ],
  },
  'testing-basics': {
    realWorld: 'A release shows a booking button for a sold-out class. Reproduce the error with a tiny Jest test, then check that a visitor sees the correct action when the server reports a late change.',
    takeaways: [
      'Write an expected outcome before asking AI to generate test cases.',
      'Find controls by role and accessible name so a label change is visible.',
      'Force a failure and check the recovery path as well as the happy path.',
    ],
    topics: [
      {
        id: 'seat-boundary',
        text: 'Test both sides of a boundary',
        detail: 'One remaining seat is bookable and zero is full. Temporarily change the comparison to >= and see which case catches the bug.',
        example: `const canBook = (seats: number) => seats > 0
test.each([[0, false], [1, true], [-1, false]] as const)(
  'availability for %i seats', (seats, expected) => {
    expect(canBook(seats)).toBe(expected)
  }
)`,
      },
      {
        id: 'user-action',
        text: 'Exercise the control a visitor uses',
        detail: 'With React Testing Library, user-event and jest-dom configured, check the visible result after a user action. An asynchronous query waits for the component to display the confirmation.',
        example: `test('displays the returned booking number', async () => {
  const user = userEvent.setup()
  render(<Booking reserve={async () => ({ id: 'B7' })} />)
  await user.click(screen.getByRole('button', { name: 'Book' }))
  expect(await screen.findByText('Confirmed B7')).toBeVisible()
})`,
      },
      {
        id: 'retry-mock',
        text: 'Simulate a failure and a retry',
        detail: 'Inject a mock service at the network boundary and let the real component manage its own state. Check that a successful retry removes the old error.',
        example: `const reserve = jest.fn<() => Promise<{ id: string }>>()
  .mockRejectedValueOnce(new Error('Offline'))
  .mockResolvedValueOnce({ id: 'B8' })
const user = userEvent.setup()
render(<Booking reserve={reserve} />)
await user.click(screen.getByRole('button', { name: 'Book' }))
await user.click(await screen.findByRole('button', { name: 'Retry' }))
expect(await screen.findByText('Confirmed B8')).toBeVisible()
expect(screen.queryByRole('alert')).toBeNull()`,
      },
      {
        id: 'coverage-gaps',
        text: 'Use coverage to find missing questions',
        detail: 'A line can run without its result being checked. Read the uncovered branches, then break a behaviour deliberately to see whether an assertion notices.',
        example: `npx jest --coverage
# If the sold-out branch runs, replace “Full” with “Book” locally.
# A useful test should now fail. Restore the code and rerun it.`,
      },
    ],
  },
  'web-performance': {
    realWorld: 'A workshop page feels slow on a phone. Separate how long visitors wait for the main content, whether controls move under their fingers and how quickly a filter responds.',
    takeaways: [
      'Record build, device, throttling and cache settings alongside measurements.',
      'Match the change to the bottleneck shown in the trace.',
      'Report local experiments separately from real visitor measurements.',
    ],
    topics: [
      {
        id: 'baseline',
        text: 'Identify the slow part of the page',
        detail: 'Largest Contentful Paint (LCP) tracks when the largest eligible visible content is painted. Use Lighthouse to identify that element, then inspect its timing in the browser performance trace.',
        example: 'Example cold loads of 2.9 s, 2.1 s and 2.4 s have a median LCP of 2.4 s. If the hero request only starts at 1.8 s, investigate how the browser discovers the image before compressing it again.',
      },
      {
        id: 'layout-shift',
        text: 'Reserve image space',
        detail: 'Cumulative Layout Shift (CLS) measures unexpected movement. Give the browser an aspect ratio before the image arrives and match it to the actual file.',
        example: `<img src="/hall-800.webp" width="800" height="450"
  srcset="/hall-400.webp 400w, /hall-800.webp 800w"
  sizes="(max-width: 800px) 100vw, 800px"
  style="width:100%;max-width:800px;height:auto"
  alt="Step-free entrance beside the hall car park">
<!-- Throttle the network. Watch whether the button below changes position. -->`,
      },
      {
        id: 'slow-click',
        text: 'Trace a slow interaction',
        detail: 'Interaction to Next Paint (INP) reflects responsiveness across interactions during a visit. Inspect a slow click for input delay, handler work and time until paint. A single lab click cannot establish field INP.',
        example: 'Record a filter click on 5,000 mock rows. If the handler takes 8 ms but layout takes 140 ms, display 25 rows per page and repeat the trace. Check that pagination still reaches the last result.',
      },
      {
        id: 'split-map',
        text: 'Move optional code off the initial route',
        detail: 'Read the bundle report to locate the map library. Use a dynamic import inside the activation path and inspect both first load and first use for extra requests.',
        example: `async function showMap() {
  try {
    const { mountMap } = await import('./map')
    mountMap()
  } catch {
    setMessage('Map unavailable. The address is shown below.')
  }
}
// Block the map chunk in DevTools and confirm the address remains readable.`,
      },
    ],
  },
  'portfolio-project': {
    realWorld: 'A reviewer has a few minutes to decide what to ask about your project. Make one useful outcome easy to reproduce through a browser or an API client, then show how you investigated a failure.',
    takeaways: [
      'Choose a user, a task and a condition that makes the task difficult.',
      'Supply synthetic data and a repeatable demonstration from a clean checkout.',
      'Link every result to a test, trace or recording and credit collaborators.',
    ],
    topics: [
      {
        id: 'project-scope',
        text: 'Write a one-paragraph brief',
        detail: 'Pick a task you can demonstrate end to end. State what is outside the project so a reviewer can tell a deliberate limit from a missing feature.',
        example: 'A volunteer needs to find a free workshop near Milton. Given four seeded events, filtering by Milton and free should return only W2 and W4. A visitor can clear both filters. Ticket payments and email reminders are outside this demo.',
      },
      {
        id: 'demo-data',
        text: 'Make the result reproducible',
        detail: 'Include a fixture, the expected IDs and a reset command. Try the README in a fresh directory with example configuration and without any personal credentials.',
        example: `# Example README for a local demo with a seeded API
docker compose up --build -d --wait
curl -fsS 'http://localhost:3000/events?suburb=Milton&free=true'
# Expected IDs: W2 and W4. Clearing both filters returns four IDs.
# Browser equivalent: select Milton, tick Free, then clear filters.`,
      },
      {
        id: 'review-ai',
        text: 'Document a decision you can defend',
        detail: 'Keep a small diff and explain how you verified an assistant’s suggestion. Show the smallest input that distinguishes the options and link the regression test.',
        example: 'An AI suggestion used a truthiness check for price. With zero, null and 12 as inputs, both zero and null looked free. I changed the rule to price === 0 and added a test that an unknown price stays out of the free list.',
      },
      {
        id: 'release-proof',
        text: 'Check the published demo',
        detail: 'Use a preview with synthetic data. Open it in a fresh session, repeat the task and record a fallback demonstration for reviewers who cannot reach it.',
        example: 'For a UI, capture the filtered list at 375 px and show keyboard navigation. For an API, include a redacted request and response plus the expected status for an invalid filter. Record the tested revision and date beside the demo link.',
      },
    ],
  },
  'interview-prep': {
    realWorld: 'Use one Australian role description and your own project history to prepare for a phone screen, a technical exercise and a discussion with the team. Check the interview rules before using an assistant.',
    takeaways: [
      'Separate eligibility, required skills and preferences when reading an advert.',
      'State your own contribution and how you verified the result.',
      'Practise changing a solution aloud when the interviewer adds a constraint.',
    ],
    topics: [
      {
        id: 'role-evidence',
        text: 'Match a requirement to a specific artefact',
        detail: 'Copy one requirement into a private preparation sheet. Link a genuine example and identify what you have yet to try. Check location, start date and work rights wording separately.',
        example: '“Support production software” → I can show a local outage simulation, a recovery guide and a passing retry test. I have not been on call. I would ask how graduates shadow incidents and who reviews their first fixes.',
      },
      {
        id: 'star-review',
        text: 'Rehearse a behavioural answer',
        detail: 'Use situation, task, action and result (STAR). Ask AI to challenge vague claims in a de-identified draft. Verify each detail against your own records and keep the answer in your own words.',
        example: 'Practice scenario — Two volunteers saw different event counts. I owned the filter. I compared their requests with a teammate and found that one excluded zero prices. I added a fixture and corrected the predicate. Both paths then returned W2 and W4 in the test.',
      },
      {
        id: 'live-change',
        text: 'Explain a small coding change aloud',
        detail: 'Clarify whether order matters and whether duplicate IDs are case-sensitive. Write a small example before coding and explain the extra memory used to track seen IDs.',
        example: `// Keep the first occurrence of each exact ID, in input order.
const uniqueIds = (ids: string[]) => [...new Set(ids)]
// ['B', 'A', 'B', 'b'] → ['B', 'A', 'b']
// Follow-up: if 'B' and 'b' match, how would you keep the first spelling?`,
      },
      {
        id: 'screen-questions',
        text: 'Prepare questions for the recruiter and team',
        detail: 'Clarify the salary basis before comparing Australian offers. Ask the engineering team about a recent junior task and the review process for AI-assisted changes.',
        example: 'Recruiter — “Is the advertised range base salary plus super, or a total package including super?” Team — “Could you walk me through a graduate’s first change, what they tested and how the reviewer checked it?”',
      },
    ],
  },
};

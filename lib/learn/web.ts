import type { SkillContent } from '../skill-content';

export const webLessons: Record<string, SkillContent> = {
  'html-basics': {
    realWorld: 'A West End pottery studio takes workshop bookings on a public HTML form. The page looks complete, but Enter skips the required email, the fields have no accessible names, and a keyboard user cannot see where focus is. Inspect the rendered HTML, submit with the keyboard only, and compare what a screen reader announces with the visible labels.',
    takeaways: [
      'A native form with labels, required fields and a submit button already gives keyboard users a path. Custom click handlers on a div do not.',
      'Constraint validation can move focus to the first invalid control. Cancelling the invalid event without moving focus leaves the error silent.',
      'Browser checks help people, but the server still has to reject the same bad input. Anyone can edit the HTML or post the form by hand.',
    ],
    topics: [
      {
        id: 'document-structure',
        text: 'Document structure',
        detail: 'A valid HTML page starts with <!DOCTYPE html>, then <html lang="en-AU">, a <head> for metadata and a <body> for visible content. The lang attribute helps a screen reader choose pronunciation. The viewport meta tag keeps a phone layout from shrinking the whole page.',
        example: `<!DOCTYPE html>
<html lang="en-AU">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>West End pottery workshop</title>
  </head>
  <body>
    <h1>Book a Saturday wheel class</h1>
  </body>
</html>`,
      },
      {
        id: 'semantic-elements',
        text: 'Semantic elements (nav, main, article, section)',
        detail: 'Semantic tags describe purpose. A screen reader announcing <nav> can jump to navigation. A <div> gives no landmark. Keep one h1, then nest h2 and h3 in order so the heading list matches the page.',
        example: `<header>
  <nav aria-label="Studio">
    <a href="/">Home</a>
    <a href="/workshops">Workshops</a>
  </nav>
</header>
<main>
  <article>
    <h1>Saturday wheel class</h1>
    <p>Two hours, clay included, West End studio.</p>
  </article>
</main>`,
      },
      {
        id: 'forms',
        text: 'Forms, inputs, and labels',
        detail: 'Every control needs a visible label whose for attribute matches the input id. Placeholder text is not a label. Use type="email" and required so the browser can reject an empty or malformed address before the request leaves the page. Keep a real submit button so Enter works.',
        example: `<!-- Broken: no label, placeholder only, click handler on a div -->
<input type="email" placeholder="Email" />
<div onclick="send()">Book</div>

<!-- Worked form -->
<form id="booking" action="/book" method="post">
  <label for="email">Email address</label>
  <input type="email" id="email" name="email" required autocomplete="email" />
  <label for="seats">Seats</label>
  <input type="number" id="seats" name="seats" min="1" max="4" value="1" required />
  <button type="submit">Request a place</button>
</form>`,
      },
      {
        id: 'accessibility-attrs',
        text: 'Accessibility attributes (alt, aria-label, role)',
        detail: 'Give informative images alt text that names the useful content. Use alt="" for decoration. Icon-only buttons need an accessible name. Do not add role="button" to a native button, and do not use aria-label to hide a missing visible label on a text field.',
        example: `<img src="wheel.jpg" alt="Student centring clay on a pottery wheel" width="800" height="450" />
<img src="divider.svg" alt="" />
<button type="button" aria-label="Close workshop details">
  <svg aria-hidden="true">...</svg>
</button>`,
      },
      {
        id: 'meta-seo',
        text: 'Meta tags and SEO basics',
        detail: 'The title and meta description are what people see in search results. Open Graph tags control the preview when someone shares the workshop link. Write the actual class name and suburb; do not invent a ranking claim.',
        example: `<title>Saturday pottery workshop in West End</title>
<meta name="description" content="Book a two-hour wheel class at the West End studio. Clay included." />
<meta property="og:title" content="Saturday pottery workshop in West End" />
<meta property="og:description" content="Two-hour wheel class. Clay included." />`,
      },
      {
        id: 'worked-practice',
        text: 'Worked practice · Keyboard booking form',
        detail: 'Treat this as a junior ticket: make the studio form usable without a mouse, then prove the empty email cannot sneak through. Keep the HTML fixture, the keyboard notes and the failing case in the repository.',
        example: `Task
A volunteer pastes this form into the studio page. Fix labels, native validation and keyboard submit.

Sample input
<form id="booking">
  <input id="email" type="email" placeholder="Email" />
  <div id="go">Request a place</div>
</form>
Keyboard: Tab to Email, leave it empty, press Enter.

Worked solution
<form id="booking" action="/book" method="post">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" required autocomplete="email" />
  <button type="submit">Request a place</button>
</form>
On submit, the browser runs constraint validation. An empty required email fires invalid and, unless that event is cancelled, focus moves to #email. Source: MDN Constraint Validation and HTMLFormElement.reportValidity().

Expected output
Empty email → no POST. Focus stays on Email address. A screen reader can announce the label.
Valid email priya@example.test → POST /book.

Subtle failure
A patch adds onInvalid={(e) => e.preventDefault()} and never calls focus(). Enter now does nothing visible. The volunteer thinks the button is broken.

Check the fix
1. Tab through the form. Each stop has a visible focus ring.
2. Submit empty. document.activeElement.id === "email".
3. Submit priya@example.test and confirm one POST.
4. Repeat with JavaScript disabled. Native validation still blocks the empty field.

Portfolio artefact
Save booking-form.html, a 20-second keyboard recording, and a note: "Cancelled invalid without moving focus. Restored native reportValidity path."

Trade-off
Custom error text can match the studio brand, but you then own focus movement and announcements. Native validation is less styled and still needs a matching server check. For a junior booking form, native labels plus required fields are the safer first fix.`,
      },
    ],
  },

  'css-fundamentals': {
    realWorld: 'A design review flags cramped workshop labels when text is enlarged to 200%. The helper text sits on top of the input. Use the computed styles panel to find the winning rule, then compare spacing at the default font size and at 200% zoom.',
    takeaways: [
      'The box model is content + padding + border + margin. box-sizing: border-box makes width include padding and border.',
      'Specificity beats source order. An ID selector overrides a class. Avoid !important unless you are undoing it.',
      'rem follows the root font size, so 200% zoom or a larger browser default still scales spacing and type together.',
    ],
    topics: [
      {
        id: 'box-model',
        text: 'The box model',
        detail: 'Every element is a box. Width without border-box is content only, so padding and border make the rendered box wider than the number you wrote. That is a common cause of a form that overflows a 375 px phone.',
        example: `/* Default — width is content only */
.field { width: 200px; padding: 20px; border: 2px solid; }
/* Rendered width: 244px */

* { box-sizing: border-box; }
.field { width: 200px; padding: 20px; border: 2px solid; }
/* Rendered width: 200px */`,
      },
      {
        id: 'specificity',
        text: 'Selectors and specificity',
        detail: 'When two rules conflict, the more specific selector wins even if it appears earlier. In DevTools, a struck-through declaration is the one that lost. Prefer a class over an ID so later components can still override it.',
        example: `p { color: var(--text-secondary); }     /* (0, 0, 1) */
.help { color: var(--text-muted); }    /* (0, 1, 0) wins over p */
#email-help { color: var(--ink); }     /* (1, 0, 0) wins over .help */`,
      },
      {
        id: 'units',
        text: 'CSS units (rem, em, px, %, vw)',
        detail: 'px stays fixed when the user enlarges text. rem follows the root font size. Use rem for type and spacing so a 200% zoom does not clip labels. Use % or minmax for widths that must follow the parent.',
        example: `html { font-size: 100%; }
label { font-size: 1rem; }
.stack { display: grid; gap: 0.75rem; }
h1 { font-size: clamp(1.5rem, 4vw, 2.25rem); }`,
      },
      {
        id: 'pseudo-classes',
        text: 'Pseudo-classes and pseudo-elements',
        detail: ':focus-visible shows a keyboard ring without forcing the same ring on every mouse click. :invalid can highlight a field after the user has tried to submit. Do not remove the outline unless you replace it with a visible alternative.',
        example: `input:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}
input:user-invalid { border-color: var(--vermilion); }
.help::before { content: "Note: "; }`,
      },
      {
        id: 'css-variables',
        text: 'CSS custom properties (variables)',
        detail: 'Define tokens on :root and override them in a dark theme. Components then read var(--text-primary) instead of a hex value, so one theme change updates the whole form.',
        example: `:root { --text-primary: #140a05; --panel-border: 1px solid #e8d5a8; }
[data-theme="dark"] { --text-primary: #f0e6d0; }
label { color: var(--text-primary); }
input { border: var(--panel-border); }`,
      },
    ],
  },

  'css-layout': {
    realWorld: 'An events grid has to fit long venue names such as "Queensland Multicultural Centre hall B" and a 375 px phone. Use Grid for the page columns and Flexbox for actions inside a card. Try a single very long word before accepting the layout.',
    takeaways: [
      'Flexbox works on one axis. Grid places items in rows and columns. Use each for the job it is good at.',
      'minmax(0, 1fr) lets a grid track shrink below the longest word. Without it, a long venue name can force horizontal scroll.',
      'There is one project breakpoint at 640 px. Check 375 px and 641 px rather than inventing extra widths.',
    ],
    topics: [
      {
        id: 'flexbox',
        text: 'Flexbox — axes, alignment, wrapping',
        detail: 'The flex container controls its children. justify-content aligns the main axis, align-items the cross axis. flex-wrap lets actions drop under a long title instead of crushing the button.',
        example: `.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}
.card-actions .title { flex: 1 1 12rem; min-width: 0; }`,
      },
      {
        id: 'grid',
        text: 'CSS Grid — template columns, areas, auto-fill',
        detail: 'repeat(auto-fill, minmax(16rem, 1fr)) builds a responsive card grid without a media query. Use minmax(0, 1fr) when a track must shrink. fr shares leftover space after gaps.',
        example: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
.cards > * { min-width: 0; }`,
      },
      {
        id: 'responsive-layout',
        text: 'Responsive layout patterns',
        detail: 'Write the narrow layout first. At max-width 640 px, stack the filters above the results. At 641 px, place them side by side. Check both sides of that breakpoint.',
        example: `.page { display: grid; gap: 1rem; }
@media (max-width: 640px) {
  .page { grid-template-columns: 1fr; }
}
@media (min-width: 641px) {
  .page { grid-template-columns: 16rem minmax(0, 1fr); }
}`,
      },
      {
        id: 'positioning',
        text: 'Position — relative, absolute, sticky, fixed',
        detail: 'Sticky keeps a filter heading visible inside its scroll container. Fixed pins to the viewport and can cover the last card on a phone. Prefer sticky for in-page tools.',
        example: `.filters { position: sticky; top: 0; }
.badge { position: absolute; top: 0.5rem; right: 0.5rem; }
.card { position: relative; }`,
      },
    ],
  },

  'javascript-basics': {
    realWorld: 'A suburb filter on a workshop list returns stale matches after the volunteer changes the query. Follow the event handler through the array transformations and the later render before changing CSS. Keep the full list intact so deleting letters restores matches.',
    takeaways: [
      'const freezes the binding, not the array. Pushing to a const array still mutates it. Copy before you filter if the original list must stay intact.',
      'filter returns a new array. Rendering from the original list after filtering is a common reason the screen ignores the query.',
      'A later keystroke can finish after an earlier one. Keep the latest query, not the latest response that happens to arrive.',
    ],
    topics: [
      {
        id: 'variables',
        text: 'let, const, var and when to use each',
        detail: 'Use const by default. Use let when the binding must change, such as a request counter. Avoid var: it is function-scoped and leaks out of blocks.',
        example: `const workshops = [{ id: 'W2', suburb: 'Milton' }];
workshops.push({ id: 'W4', suburb: 'Milton' }); // allowed
// workshops = []  // TypeError

let latestQuery = '';
latestQuery = 'milton';`,
      },
      {
        id: 'array-methods',
        text: 'Array methods — map, filter, reduce, find',
        detail: 'filter keeps matching rows. map turns those rows into titles or list items. Compare suburb names after trim and toLowerCase so " Milton " still matches Milton.',
        example: `const workshops = [
  { id: 'W2', title: 'Family clay', suburb: 'Milton', free: true },
  { id: 'W3', title: 'Glaze night', suburb: 'West End', free: false },
  { id: 'W4', title: 'Family clay', suburb: 'Milton', free: true },
];
const q = ' milton '.trim().toLowerCase();
const matches = workshops.filter(w => w.suburb.toLowerCase() === q);
// Expected IDs: W2, W4
const titles = matches.map(w => w.title);`,
      },
      {
        id: 'destructuring',
        text: 'Destructuring and spread operator',
        detail: 'Destructure the fields you render. Copy objects with spread when you need a new record. Do not mutate the fixture that tests still need.',
        example: `const { id, title, suburb } = workshops[0];
const labelled = { ...workshops[0], label: title + ' · ' + suburb };`,
      },
      {
        id: 'async-await',
        text: 'Promises and async/await',
        detail: 'await pauses that function until the Promise settles. It does not freeze the page. If two searches overlap, store a request number and ignore any response whose number is no longer current.',
        example: `let current = 0;
async function search(query) {
  const requestId = ++current;
  const res = await fetch('/workshops?suburb=' + encodeURIComponent(query));
  const data = await res.json();
  if (requestId !== current) return; // stale response
  render(data);
}`,
      },
      {
        id: 'dom-events',
        text: 'DOM manipulation and events',
        detail: 'Listen for input on the search field and submit on the form. preventDefault on submit if you are filtering in the page. Keep focus in the field so the volunteer can finish typing.',
        example: `const form = document.querySelector('#filters');
form.addEventListener('submit', event => {
  event.preventDefault();
  search(form.suburb.value);
});
form.suburb.addEventListener('input', () => search(form.suburb.value));`,
      },
    ],
  },

  'react-fundamentals': {
    realWorld: 'When a workshop list changes order, the expanded details should stay with the selected workshop. Decide which component owns the selected ID and check how stable keys affect local state.',
    takeaways: [
      'A component re-renders when its state or props change. If the screen looks stale, ask which state failed to update.',
      'useEffect runs after render. An empty dependency list is not a licence to ignore a changing workshop ID.',
      'Keys tell React which row is which. An index key reuses the wrong expanded state after a sort.',
    ],
    topics: [
      {
        id: 'jsx',
        text: 'JSX — what it actually is',
        detail: 'JSX compiles to function calls. Use className, htmlFor and closed tags. Return one parent or a fragment.',
        example: `function WorkshopTitle({ title }: { title: string }) {
  return <h2>{title}</h2>;
}`,
      },
      {
        id: 'state-props',
        text: 'Props vs state — the core distinction',
        detail: 'Props are inputs. State is owned by the component. Lift the selected workshop ID to the list so sorting cannot attach details to the wrong row.',
        example: `function WorkshopList({ workshops }: { workshops: { id: string; title: string }[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return workshops.map(w => (
    <WorkshopRow
      key={w.id}
      workshop={w}
      expanded={w.id === selectedId}
      onSelect={() => setSelectedId(w.id)}
    />
  ));
}`,
      },
      {
        id: 'use-effect',
        text: 'useEffect — side effects and cleanup',
        detail: 'Fetch when the selected ID changes. Abort or ignore the previous request in cleanup so a slow Milton response cannot overwrite West End.',
        example: `useEffect(() => {
  const controller = new AbortController();
  fetch('/workshops/' + selectedId, { signal: controller.signal })
    .then(res => res.json())
    .then(setDetail)
    .catch(err => { if (err.name !== 'AbortError') setError(true); });
  return () => controller.abort();
}, [selectedId]);`,
      },
      {
        id: 'lists-and-keys',
        text: 'Rendering lists and keys',
        detail: 'Use the stable workshop ID as the key. Index keys look fine until the list is filtered or sorted, then expanded state jumps to a neighbour.',
        example: `{workshops.map(workshop => (
  <li key={workshop.id}>{workshop.title}</li>
))}
// Sample: sort by title after expanding W4.
// Expected: W4 stays expanded. Index keys would expand whichever row is now in that slot.`,
      },
      {
        id: 'component-composition',
        text: 'Component composition and children',
        detail: 'Keep the card layout separate from the booking button. children lets the list pass different actions without copying markup.',
        example: `function Card({ children }: { children: React.ReactNode }) {
  return <article className="card">{children}</article>;
}`,
      },
    ],
  },

  'typescript-basics': {
    realWorld: 'A workshops API sometimes returns a null venue. TypeScript can check your handling of a declared union, but you still need to validate unfamiliar JSON at runtime before you render it.',
    takeaways: [
      'TypeScript disappears at runtime. A type assertion on res.json() does not check the payload.',
      'Model missing data as a union, then narrow it before reading venue.name.',
      'Validate at the boundary: fetch, form submit, localStorage. Inside a function, let inference work.',
    ],
    topics: [
      {
        id: 'basic-types',
        text: 'Primitive types and arrays',
        detail: 'Annotate function parameters and empty arrays. Let TypeScript infer locals. A workshop ID from a URL is a string until you parse it.',
        example: `function seatsLeft(capacity: number, booked: number): number {
  return Math.max(0, capacity - booked);
}
const ids: string[] = [];`,
      },
      {
        id: 'interfaces',
        text: 'Interfaces and type aliases',
        detail: 'Describe the workshop record once. Use a union for status. Optional venue means the UI must handle a missing hall name.',
        example: `type Venue = { name: string; suburb: string };
interface Workshop {
  id: string;
  title: string;
  venue: Venue | null;
  status: 'open' | 'full';
}`,
      },
      {
        id: 'generics',
        text: 'Generics — writing reusable typed functions',
        detail: 'A generic keeps the item type through a helper. Do not use any to silence a fetch. Parse unknown JSON, then narrow.',
        example: `function first<T>(rows: T[]): T | undefined { return rows[0]; }

function isWorkshop(value: unknown): value is Workshop {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === 'string' && typeof row.title === 'string';
}`,
      },
      {
        id: 'utility-types',
        text: 'Utility types (Partial, Pick, Omit)',
        detail: 'Pick the fields a card needs. Partial is for a draft edit, not for a stored workshop. Omit id when creating a record the server will number.',
        example: `type WorkshopCard = Pick<Workshop, 'id' | 'title' | 'status'>;
type WorkshopDraft = Partial<Pick<Workshop, 'title' | 'status'>>;`,
      },
    ],
  },

  'git-basics': {
    realWorld: 'Make a change on a branch, inspect the staged patch for unrelated files and write a pull request that explains how another developer can reproduce the original booking-form bug.',
    takeaways: [
      'Keep main reviewable. Branch, commit a focused change, then open a pull request.',
      'Stage hunks, not the whole tree, so a local experiment does not ride along.',
      'A conflict is two edits to the same lines. Read both sides, keep the intended behaviour, then run the form check again.',
    ],
    topics: [
      {
        id: 'core-commands',
        text: 'Core workflow: init, add, commit, push, pull',
        detail: 'git add chooses what enters the next snapshot. Prefer naming the files you mean. git status and git diff --staged show whether a fixture or a secret is about to be committed.',
        example: `git switch -c fix/booking-label
git add booking-form.html booking-form.test.js
git diff --staged
git commit -m "fix(html): label the workshop email field"
git push -u origin fix/booking-label`,
      },
      {
        id: 'branching',
        text: 'Branching and merging',
        detail: 'Create a branch for the form fix. After review, merge through a pull request. Pull main before you start so the conflict surface stays small.',
        example: `git switch main
git pull origin main
git switch -c fix/booking-label
# after the PR merges
git switch main
git pull origin main
git branch -d fix/booking-label`,
      },
      {
        id: 'merge-conflicts',
        text: 'Resolving merge conflicts',
        detail: 'Git marks both versions. Keep the labelled input and the required attribute if both sides were trying to fix the same field. Then run the keyboard check before you commit the merge.',
        example: `<<<<<<< HEAD
<label for="email">Email address</label>
\x3d======
<input id="email" type="email" required />
\x3e>>>>>> main

<!-- Keep both: the label and the required input. -->
<label for="email">Email address</label>
<input id="email" name="email" type="email" required />`,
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
  'rest-apis': {
    realWorld: 'A saved workshop search needs separate states for a successful empty response, a server error and a slow connection. The volunteer types West End, then Milton, and the slower West End response must not replace Milton. Design the response contract and test each state with fixtures.',
    takeaways: [
      'Treat loading, empty, error and success as different screens. An empty array is not a failed request.',
      'Give every in-flight search an identity. AbortController can cancel the fetch, but you still ignore a response whose ID is stale. Source: MDN AbortController.',
      'Keep API keys on the server. A key in client JavaScript is a public key.',
    ],
    topics: [
      {
        id: 'http-methods',
        text: 'HTTP methods and status codes',
        detail: 'GET reads. POST creates. Check res.ok before reading JSON. 200 with [] means no workshops. 500 means the search failed. Those two screens need different copy and a retry only on the error.',
        example: `GET /api/workshops?suburb=Milton
// 200 → [{ "id": "W2" }, { "id": "W4" }]
GET /api/workshops?suburb=Paddington
// 200 → []          empty, not an error
GET /api/workshops?suburb=Milton
// 500 → { "error": "Search unavailable" }

const res = await fetch('/api/workshops?suburb=Milton');
if (!res.ok) throw new Error('Search unavailable');`,
      },
      {
        id: 'fetch-patterns',
        text: 'fetch() with loading and error states',
        detail: 'Start a request ID, show loading, then apply the result only if that ID is still current. On failure of the current request, show an error and keep the previous successful list off the screen so the volunteer does not book from stale rows.',
        example: `let current = 0;
async function load(suburb: string) {
  const requestId = ++current;
  setState({ status: 'loading' });
  try {
    const res = await fetch('/api/workshops?suburb=' + encodeURIComponent(suburb));
    if (!res.ok) throw new Error('Search unavailable');
    const rows = await res.json();
    if (requestId !== current) return;
    setState(rows.length ? { status: 'success', rows } : { status: 'empty' });
  } catch {
    if (requestId !== current) return;
    setState({ status: 'error' });
  }
}`,
      },
      {
        id: 'worked-practice',
        text: 'Worked practice · Latest suburb search wins',
        detail: 'Reproduce the overlapping searches with timed fixtures. The lab race drill uses a different job-search story; this lesson uses the workshop catalogue and a saved-search contract.',
        example: `Task
Search West End (800 ms, two rows) then Milton (100 ms, W2 and W4). Show Milton and keep it after the late West End reply.

Sample input
t=0 ms    query "West End"  → resolves at 800 ms with [W1, W3]
t=50 ms   query "Milton"    → resolves at 150 ms with [W2, W4]
Fixture file: workshops.json

Worked solution
Increment requestId on every query. Capture it before await. After the response, return early if requestId !== current. Optionally abort the previous fetch. Do not key only on the query text: West End → Milton → West End can still apply the first West End payload to the third request.

Expected output
At 150 ms the list is W2, W4 and the status is success.
At 800 ms the list is still W2, W4.
Paddington with 200 and [] shows "No workshops in Paddington".
A 500 shows "Search unavailable" and a Retry button.

Subtle failure
The UI checks that response.suburb === input.value. The volunteer types West End, Milton, then West End again. The first West End response matches the current text and overwrites the later West End result, which had already included a newly opened class.

Check the fix
Replay the three-query fixture. After all promises settle, the list matches the third request ID, not the first. Force the current request to 500 and confirm Retry starts a new ID.

Portfolio artefact
A short screen recording of the overlapping searches, the fixture JSON, and a test that fails if the stale-only workshop W1 remains after Milton wins.

Trade-off
Debouncing waits for typing to pause and cuts requests. It does not stop two in-flight searches from finishing out of order. Use both: debounce to reduce traffic, request IDs to keep the latest result.`,
      },
    ],
  },

  'nextjs': {
    realWorld: 'A public workshop description can render on the server. Saving a workshop needs a button, a pending state and a recovery path when the save fails. Keep the interactive control small, pass serialisable data into it, and reload the saved list from the server after a confirmed write.',
    takeaways: [
      'Server Components are the default in the App Router. Add "use client" only for state, effects or browser APIs.',
      'params and searchParams are async in this Next.js version. Await them before reading a slug.',
      'A failed save must leave the previous saved state on screen. Optimistic UI without a rollback lies to the volunteer.',
    ],
    topics: [
      {
        id: 'app-router',
        text: 'App Router — file-based routing',
        detail: 'Folders define URLs. A dynamic workshop page awaits params. A route handler under app/api can serve the catalogue to the client search.',
        example: `app/
├── workshops/
│   ├── page.tsx
│   └── [id]/
│       └── page.tsx
└── api/workshops/route.ts

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params;
  return <h1>{slug}</h1>;
}`,
      },
      {
        id: 'server-vs-client',
        text: 'Server vs Client Components',
        detail: 'Load the public workshop on the server. Pass the id and title into a small client button that saves. After a successful POST, refresh the saved list from the server rather than trusting a local guess.',
        example: `// Server Component
export default async function WorkshopPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workshop = await readWorkshop(id);
  return (
    <>
      <h1>{workshop.title}</h1>
      <SaveWorkshop id={workshop.id} initiallySaved={workshop.saved} />
    </>
  );
}

// Client Component
'use client';
export function SaveWorkshop({ id, initiallySaved }: { id: string; initiallySaved: boolean }) {
  const [saved, setSaved] = useState(initiallySaved);
  const [error, setError] = useState(false);
  // POST, then setSaved from the response. On failure keep the previous saved value.
}`,
      },
      {
        id: 'worked-practice',
        text: 'Worked practice · Recover a failed save',
        detail: 'Walk the save path from button to route handler and back. The fullstack labs cover application-status versions; this lesson stays on a public workshop page and a saved flag.',
        example: `Task
On /workshops/W2 the volunteer taps Save. The first POST returns 500. The page must still show Save, keep the error visible, and succeed on retry.

Sample input
GET /workshops/W2 → { id: "W2", title: "Family clay", saved: false }
POST /api/saved { id: "W2" } → first 500, then 201 { id: "W2", saved: true }

Worked solution
Render the title on the server. The client button starts as Save. On click, disable the button, POST, and only then set saved true from the JSON body. On 500, set error, re-enable the button, and leave saved false. Retry repeats the POST. After 201, show Saved.

Expected output
After the 500: button label Save, alert "Could not save W2", saved count unchanged.
After retry 201: button label Saved, alert gone.

Subtle failure
The button sets saved true before the fetch. The 500 arrives, the UI still says Saved, and a reload shows the workshop unsaved. The volunteer thinks the studio lost the booking.

Check the fix
Mock the first POST as 500. Assert the alert and the Save label. Mock the second POST as 201. Reload the server component fixture and confirm saved true only after the successful body.

Portfolio artefact
A failing test for the optimistic bug, the passing retry test, and a note of the Next.js 16 await params change on the workshop page.

Trade-off
Optimistic Saved feels faster on a slow phone. It needs a rollback and a clear error. Waiting for the server is slower and honest. For a saved-workshop flag, wait for 201 unless you also implement rollback.`,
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
    realWorld: 'A workshop page feels slow on a phone. Separate how long visitors wait for the main content, whether controls move under their fingers and how quickly a filter responds. Record the device width, throttling and cache state beside every measurement.',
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
        detail: 'Cumulative Layout Shift (CLS) measures unexpected movement. Give the browser width and height, or an aspect ratio, before the image arrives. A good CLS target is 0.1 or less at the 75th percentile. Source: web.dev CLS.',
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
      {
        id: 'worked-practice',
        text: 'Worked practice · Stop the Book button jumping',
        detail: 'Use a local HTML fixture at 375 px. Measure whether the Book button moves when the hall photo arrives, then reserve space and measure again.',
        example: `Task
On a 375 px viewport with Slow 3G, the hall photo loads late and the Book button jumps down. Reserve space so the button stays put.

Sample input
<img src="hall-800.webp" alt="Hall entrance">
<button>Book</button>
Photo intrinsic size: 800 × 450. Viewport: 375 × 667.

Worked solution
Set width="800" height="450" and CSS width:100%; height:auto. The browser can compute the aspect ratio before the bytes arrive, so the button’s start position does not change when the photo paints. Source: web.dev CLS — images without dimensions are a common cause of unexpected shift.

Expected output
Before: the Book button’s top increases after the image loads.
After: the button’s top stays the same between first paint and image load. Layout shift entries for that image are absent or near zero in a lab trace.

Subtle failure
A patch fixes the height at 200px and stretches the photo to full width. The button stays still, but the image looks distorted. Add object-fit: cover and the distortion disappears at the cost of cropping the entrance. Compare both widths before accepting the fix.

Check the fix
Throttle the network, reload, and record getBoundingClientRect().top of Book before and after the image load. Repeat at 641 px. Confirm the photo is not cropped.

Portfolio artefact
Before/after screenshots at 375 px, the two top values, and a note that lab CLS is not field data.

Trade-off
A fixed height stops the jump and can crop the photo. Intrinsic width and height preserve the ratio and need CSS height:auto. Prefer the ratio unless the design truly requires a crop.`,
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

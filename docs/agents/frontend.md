# Frontend rules — performance, styling, components, UX

> Detail file referenced from `AGENTS.md`. Section numbers match the original AGENTS.md so older references still resolve.

## 6. Performance Rules

### 6.1 Static vs Dynamic — default to static

- Homepage reads only filesystem markdown — it must be **statically generated** (or ISR)
- **Never** add `export const dynamic = 'force-dynamic'` to a page that only reads static content
- Use `export const revalidate = 3600` (ISR) for pages that need periodic freshness
- Only use `force-dynamic` for pages that read live database data per-user (dashboard, admin)

### 6.2 Font loading

**Only use `next/font`** — never `@import` from Google Fonts in CSS files.

```ts
// ✅ In app/layout.tsx
import { Space_Grotesk, Lora, Caveat } from 'next/font/google';
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' });
```

### 6.3 Images

- Use `<Image>` from `next/image` for ALL images — never raw `<img>` tags
- Always set explicit `width` and `height` on `<Image>` to prevent CLS
- New external hostnames must be added to `remotePatterns` in `next.config.ts` (see §15 for the anti-pattern to avoid)

### 6.4 Client vs Server Components

- Default to **Server Components** — add `'use client'` only when you need browser APIs, state, or event handlers
- Never fetch data inside a `'use client'` component on mount when a Server Component parent can pass it as props
- Do not waterfall client-side fetches — parallel fetch or use a single aggregation endpoint (see `/api/dashboard/summary`)

---

## 7. Styling Rules

This codebase uses **CSS custom properties + inline styles**. There is no Tailwind, no CSS Modules, no styled-components.

### 7.1 Always use design tokens

```ts
// ✅ Correct — uses design tokens
<div style={{ color: 'var(--text-primary)', background: 'var(--warm-white)' }}>

// ❌ Wrong — hardcoded colour breaks dark mode
<div style={{ color: '#140a05', background: '#fffef6' }}>
```

Full token reference: `app/globals.css` — all variables defined in `:root` and `[data-theme="dark"]`.

### 7.2 Core design tokens to memorise

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--cream` | `#fdf5e4` | `#07050f` | Page background |
| `--warm-white` | `#fffef6` | `#0f0b1a` | Cards, surfaces |
| `--parchment` | `#e8d5a8` | `#1a1430` | Dividers, borders |
| `--ink` | `#140a05` | `#f0e6d0` | Primary text, borders |
| `--vermilion` | `#c0281c` | `#e84040` | CTAs, accents |
| `--gold` | `#c88a14` | `#f0b830` | Secondary accent |
| `--jade` | `#1e7a52` | `#3ec880` | Success, positive |
| `--text-primary` | `#140a05` | `#f0e6d0` | Body text |
| `--text-secondary` | `#3d1c0e` | `#c8b090` | Subtext |
| `--text-muted` | `#7a5030` | `#a09080` | Captions, hints |
| `--panel-shadow` | `4px 4px 0 #140a05` | `4px 4px 0 rgba(232,64,64,0.6)` | Comic card shadow |
| `--panel-border` | `3px solid #140a05` | `3px solid rgba(240,230,208,0.25)` | Hard-edge border |

### 7.3 Hover states — CSS class required

Inline styles cannot express `:hover`. Use a CSS class defined in `globals.css` for hover, focus, and active states. Do NOT use `onMouseEnter`/`onMouseLeave` JavaScript to simulate hover — it breaks on touch devices.

```css
/* In globals.css */
.my-button:hover { background: var(--vermilion-light); }
```

### 7.4 Responsive design

There is exactly one global breakpoint: `@media (max-width: 640px)`. For mobile-responsive behaviour:
- Add a CSS class (e.g., `className="tools-grid"`) and define the responsive override in `globals.css`
- Do NOT hardcode column counts like `gridTemplateColumns: 'repeat(3, 1fr)'` without a mobile override
- Use `clamp()` for font sizes that scale across viewport widths

### 7.5 Typography hierarchy

- **H1 section titles:** `fontFamily: "'Lora', serif"`, `fontWeight: 700`, `color: var(--brown-dark)`
- **UI text:** `fontFamily: "'Space Grotesk', sans-serif"` (inherited via body)
- **Handwritten accents:** `className="font-handwritten"` (Caveat, pre-defined class)
- **Code/mono:** `fontFamily: '"Courier New", monospace'`

---

## 8. Internal Navigation — Always `<Link>`

Use `<Link>` from `next/link` for ALL internal routes. Never `<a href="...">` for same-domain paths.

```ts
// ✅ Client-side navigation
import Link from 'next/link';
<Link href="/dashboard">Dashboard</Link>

// ❌ Full page reload — never do this for internal routes
<a href="/dashboard">Dashboard</a>
```

The only exception: `<a href="#anchor">` for same-page hash scrolling.

---

## 12. Component Architecture Rules

### 12.1 Server vs Client split

```
app/
  page.tsx              → Server Component (data fetching, metadata)
  MyPageClient.tsx      → 'use client' (interactivity, state, effects)
```

Use the server/client split pattern established in `app/learn/page.tsx` + `app/learn/LearnPageClient.tsx`.

### 12.2 Skeleton loading pattern

Every client component that fetches data MUST have a loading skeleton shown before data arrives. Match the pattern in `components/PersonalisedHero.tsx` — shimmer placeholders at the exact dimensions of the real content to prevent CLS.

```ts
if (loading) return <MySkeletonShimmer />;
```

### 12.3 Error states — NEVER silent failure

```ts
// ✅ Always handle errors explicitly
const [data, setData]   = useState(null);
const [error, setError] = useState(false);

useEffect(() => {
  fetch('/api/my-endpoint')
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(setData)
    .catch(() => setError(true));
}, []);

if (error) return <FallbackContent />;
```

Do NOT silently swallow fetch errors — show a graceful degraded state instead of infinite loading.

### 12.4 Accessibility minimums (WCAG 2.1 AA)

- Every interactive element must be keyboard-accessible (Enter/Space to activate, Escape to dismiss)
- Buttons must have visible focus rings (`:focus-visible` outline)
- Dropdowns must use `aria-expanded`, `aria-haspopup="true"`, `role="menu"` on the panel
- Images that convey content must have descriptive `alt` text; decorative images use `alt=""`
- Contrast ratio minimums: 4.5:1 for body text, 3:1 for large text and UI components

---

## 13. Homepage & UX Principles

The homepage must answer **"what is this and why should I stay?"** within 5 seconds for a new visitor.

Rules for homepage changes:
1. **Single primary CTA** for logged-out users — "Browse AU IT jobs →" linking to `/jobs`. Value comes before the sign-in wall; signing up is the secondary link (founder decision D4, 2026-12-23)
2. Career tools come before personal blog content for logged-out users
3. Social proof (user counts, tool stats) must appear above the fold or immediately below the hero
4. Logged-in users see `PersonalisedHero` — next job-search action, then application counts. Practice scores, checklists and the learning roadmap come after applications
5. `/posts` opens on career and visa articles. AI and developer news stays in the later tabs

---


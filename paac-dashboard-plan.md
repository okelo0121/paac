# PAAC Dashboard — Frontend Build Plan

## Overview

Bootstrap a **Next.js 14 App Router** project (TypeScript + Tailwind CSS + Lucide React) in the
workspace root, then build a developer-focused **Knowledge Dashboard UI** following the
Resend-inspired design philosophy: stark white, 1 px borders, no heavy shadows, ultra-clean
typography.

The output is a single-page layout composed of three purpose-built components — `Sidebar`,
`GlobalSearch`, and `DecisionCard` — assembled together in `app/page.tsx`.

---

## Sub-Tasks

---

### Sub-Task 1 — Scaffold the Next.js project

**Status:** `[ ] pending`

**Intent**
Create the bare Next.js 14 project with App Router, TypeScript, Tailwind CSS, and Lucide React
installed. This is the foundation every other sub-task depends on.

**Expected Outcomes**
- `package.json` exists with `next`, `react`, `react-dom`, `lucide-react`, `tailwindcss`,
  `postcss`, and `autoprefixer` as dependencies.
- `tailwind.config.ts` targets `./app/**/*.{ts,tsx}` and `./components/**/*.{ts,tsx}`.
- `app/layout.tsx` applies the Inter font (via `next/font/google`) to `<body>`.
- `app/globals.css` contains only the Tailwind directives (`@tailwind base/components/utilities`).
- The project runs without errors (`next dev`).

**Todo List**
1. Run `npx create-next-app@latest . --typescript --tailwind --app --eslint --no-src-dir --import-alias "@/*"` in the workspace root.
2. Install Lucide React: `npm install lucide-react`.
3. Open `app/layout.tsx` and wire up `Inter` from `next/font/google` on `<body className={inter.className}>`.
4. Strip the boilerplate content from `app/page.tsx` (leave a bare `export default function Page() { return <></> }`).
5. Remove the default `app/globals.css` content except the three Tailwind directives.

**Relevant Context**
- Next.js 14 App Router docs: https://nextjs.org/docs/app
- `next/font/google` auto-optimises Inter with zero layout shift.

---

### Sub-Task 2 — Build `Sidebar.tsx`

**Status:** `[ ] pending`

**Intent**
Create the left-hand navigation component that anchors the layout. It communicates integration
health at a glance and grounds users in the PAAC brand.

**Expected Outcomes**
- File exists at `app/components/Sidebar.tsx`.
- Renders the **PAAC** logo text (bold, black, large) at the top.
- Shows an **Integrations** section with three rows: GitHub, Slack, Google Calendar.
- Each integration row has the service name and a small **green pulsing dot** (Tailwind
  `animate-pulse bg-green-400 rounded-full w-2 h-2`) on the right edge.
- A muted footer line reads **"Last Extracted: 5 mins ago"** in `text-gray-400 text-xs`.
- Background: `bg-white`, right border: `border-r border-gray-200`, fixed width `w-64`.
- Uses Lucide icons (`Github`, `MessageSquare`, `Calendar`) next to each integration name.

**Todo List**
1. Create `app/components/` directory.
2. Create `app/components/Sidebar.tsx` as a React Server Component (no `"use client"` needed).
3. Define a `INTEGRATIONS` constant array `[{ name, icon, label }]` for the three services.
4. Render the logo block, then map the integrations array into rows.
5. Add the pulsing dot to each row using a `<span>` with Tailwind pulse classes.
6. Add the footer timestamp at the bottom using `mt-auto`.

**Relevant Context**
- Lucide icons to use: `Github`, `MessageSquare` (Slack), `CalendarDays` (Google Calendar).
- The sidebar must be `flex flex-col h-full` so `mt-auto` works on the footer.

---

### Sub-Task 3 — Build `GlobalSearch.tsx`

**Status:** `[ ] pending`

**Intent**
Provide a prominent, keyboard-shortcut-hinted search bar at the top of the main content area.
This is the primary entry point for querying the knowledge graph.

**Expected Outcomes**
- File exists at `app/components/GlobalSearch.tsx`.
- Renders a full-width `<input>` with placeholder `"Search for decisions, PRs, or team rationale..."`.
- A `/` keyboard shortcut badge (`<kbd>`) is absolutely positioned inside the right side of the
  input wrapper — styled as `text-gray-400 text-xs border border-gray-200 rounded px-1.5 py-0.5`.
- A `Search` icon from Lucide is pinned to the left inside the input wrapper.
- The wrapper uses `relative flex items-center border border-gray-200 rounded-lg px-4 py-2.5`.
- No shadow. On focus the border transitions to `border-gray-400` via Tailwind `focus-within:border-gray-400`.
- Marked `"use client"` because it contains an `<input>`.

**Todo List**
1. Create `app/components/GlobalSearch.tsx` with `"use client"`.
2. Build the wrapper `<div>` with relative positioning and border styles.
3. Place the `<Search size={16}>` icon on the left with `text-gray-400 mr-3 flex-shrink-0`.
4. Add the `<input>` stretching to fill remaining space with `outline-none bg-transparent text-sm`.
5. Add the `<kbd>/</kbd>` badge absolutely on the right: `absolute right-4`.

**Relevant Context**
- The `/` shortcut is visual-only (no JS focus logic needed in this phase).
- Keep the component stateless — just the markup and styling.

---

### Sub-Task 4 — Build `DecisionCard.tsx`

**Status:** `[ ] pending`

**Intent**
The core data-display primitive. Each card surfaces one captured decision trace: its source,
rationale, actors, and AI confidence score. This is the main information unit in the feed.

**Expected Outcomes**
- File exists at `app/components/DecisionCard.tsx`.
- Accepts a `Decision` TypeScript interface as props:
  ```ts
  interface Decision {
    id: string;
    source: "github" | "slack" | "gcal";
    timestamp: string;        // e.g. "Decided 2 days ago"
    title: string;
    rationale: string;
    actors: string[];         // e.g. ["@alice", "@bob"]
    confidence: number;       // 0–100
  }
  ```
- **Header row**: source icon (Lucide `Github` / `MessageSquare` / `CalendarDays`) + source label
  chip (`bg-gray-100 text-gray-500 text-xs rounded px-2 py-0.5`) + timestamp pushed to the right.
- **Title**: `text-base font-semibold text-black mt-3`.
- **Rationale**: `text-sm text-gray-500 mt-1 leading-relaxed`.
- **Actors row**: each actor rendered as a `<span>` with `bg-gray-100 text-gray-600 text-xs rounded-full px-2 py-0.5`.
- **Footer**: right-aligned `AI Confidence` badge — green tint for ≥ 90, yellow for 70–89, red below.
  Style: `text-xs font-medium px-2 py-0.5 rounded`.
- Card wrapper: `bg-white border border-gray-200 rounded-lg p-5 flex flex-col gap-3`.

**Todo List**
1. Create `app/components/DecisionCard.tsx`.
2. Define and export the `Decision` interface.
3. Build a `sourceConfig` map from source key → `{ icon, label }`.
4. Render header, title, rationale, actors, and footer sections in order.
5. Write a small `confidenceColor` helper that returns the correct Tailwind classes.

**Relevant Context**
- No shadow on the card — separation is achieved purely by the 1 px border.
- The `Decision` interface must be exported so `page.tsx` can import it for mock data.

---

### Sub-Task 5 — Assemble `app/page.tsx`

**Status:** `[ ] pending`

**Intent**
Wire all three components into the final page. The layout locks the sidebar on the left and
gives the right panel an independently scrollable feed of decision cards.

**Expected Outcomes**
- `app/page.tsx` renders a full-viewport `flex h-screen` wrapper.
- `<Sidebar />` occupies the left `w-64 flex-shrink-0 h-full overflow-y-auto` column.
- The right column is `flex flex-col flex-1 min-w-0 bg-gray-50 h-full overflow-hidden`.
  - Top: a header bar `bg-white border-b border-gray-200 px-8 py-4` containing `<GlobalSearch />`.
  - Below: a scrollable feed `flex-1 overflow-y-auto px-8 py-6` containing a `<section>`.
- The section has a heading **"Decision Feed"** (`text-xl font-semibold text-black mb-4`) and maps
  three `MOCK_DECISIONS` items into `<DecisionCard />` components with `space-y-4`.
- `MOCK_DECISIONS` is a typed `Decision[]` array defined in `page.tsx` (3 items):
  1. GitHub — "Migrated database to Supabase" — confidence 95
  2. Slack — "Dropped Redux in favour of Zustand" — confidence 88
  3. Google Calendar — "Weekly architecture review moved to Fridays" — confidence 72

**Todo List**
1. Open `app/page.tsx`.
2. Import `Sidebar`, `GlobalSearch`, `DecisionCard`, and `Decision` type.
3. Define the `MOCK_DECISIONS` array with 3 typed objects.
4. Build the outer flex wrapper and place `<Sidebar />` on the left.
5. Build the right column with the header bar and scrollable feed.
6. Map `MOCK_DECISIONS` into `<DecisionCard key={d.id} decision={d} />`.
7. Verify the page renders cleanly in the browser.

**Relevant Context**
- `page.tsx` is a React Server Component — no `"use client"` needed.
- `GlobalSearch` has `"use client"` internally; it can be imported into a Server Component fine.

---

## File Tree (final state)

```
app/
  components/
    Sidebar.tsx
    GlobalSearch.tsx
    DecisionCard.tsx
  globals.css
  layout.tsx
  page.tsx
tailwind.config.ts
tsconfig.json
package.json
```

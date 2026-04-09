# Wall Calendar (React + Vite)

An interactive wall-calendar UI with a physical paper look, month browsing, notes, festival listing, and smooth page-turn animation.

## Libraries Used (With Reason)

### Runtime libraries

- `react`: component-based UI.
- `react-dom`: renders React app in browser.
- `framer-motion`: page flip, hover, and modal animations.
- `lucide-react`: icons (theme and UI controls).
- `node-vibrant`: extracts accent colors from hero art.
- `@tailwindcss/vite`: Tailwind integration in Vite.

## 6 Major Files (Role)

- `src/pages/WallCalendar.jsx`: main feature file (UI, animations, picker, holidays, reset, interactions).
- `src/hooks/useDragSelect.js`: drag-to-select date range behavior.
- `src/hooks/useLocalStorage.js`: local persistence wrapper for notes/theme state.
- `src/utils/dateHelpers.js`: date formatting and date comparison helpers.
- `src/App.jsx`: top-level app component that mounts the calendar page.
- `src/main.jsx`: React entry point and root render setup.

## APIs & External Resources

- Google Calendar India Holidays ICS feed:
	`https://calendar.google.com/calendar/ical/en.indian%23holiday%40group.v.calendar.google.com/public/basic.ics`
- CodeTabs proxy (used to fetch ICS safely from browser):
	`https://api.codetabs.com/v1/proxy/`
- Google Fonts (Playfair Display, DM Serif Display, DM Sans):
	`https://fonts.googleapis.com`
	`https://fonts.gstatic.com`
- Hero visuals: generated month-wise SVG illustrations as data URI (`data:image/svg+xml`), so no live image API is used.

## Why This Design

- Physical wall-calendar feel: spiral top bar, paper card styling, subtle depth/tilt.
- Fast, consistent hero visuals: month-based SVG illustrations instead of live photo URLs.
- Smooth interaction: 3D page-turn transition for month changes and quick year/month picker from the year label.
- Practical UX: fixed card layout, scrollable festivals area, light/dark theme toggle, drag date-range selection.
- Reliable holidays: public India holiday feed (ICS) + safe fallback dates.

## Run Locally (Simple)

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Open the local URL printed by Vite (usually http://localhost:5173).

## Useful Scripts

```bash
npm run build    # production build
npm run preview  # preview production build locally
npm run lint     # run ESLint
```

## Quick Controls

- Left/Right arrows: previous/next month.
- Click year in hero badge: open year -> month picker.
- Theme button (top-right): switch light/dark.
- Esc: reset view to today.

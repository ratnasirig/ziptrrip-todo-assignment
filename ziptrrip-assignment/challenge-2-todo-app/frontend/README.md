# Frontend — Todo Log (React + Vite)

A two-page React app: a todo list page and a todo detail page, talking to the
backend's REST API.

## Setup & run

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Make sure the backend is also running (`cd ../backend && npm start`, on port
5000) — the dev server proxies `/api/*` requests to it (see `vite.config.js`),
so the frontend never needs to know the backend's host/port directly.

```bash
npm run build         # production build into dist/
npm run preview        # serve the production build locally
```

## Pages & routing

- **`/`** — `TodoList`: the main log. Add new todos, filter by status
  (All / Active / Done) and priority, search by text, toggle completion
  inline, delete, or click through to a todo's detail page.
- **`/todo?id=<id>`** — `TodoDetail`: a full editable view of one todo.

**On the query-parameter requirement:** the assignment specifies the detail
page should "receive a query parameter of todo id" — so this implements it
literally as `/todo?id=abc123` read via React Router's `useSearchParams()`,
rather than the more common `/todo/:id` path-param pattern. (`App.jsx` has a
comment calling this out, in case a path param was actually intended — happy
to switch if so, it's a one-line change.)

**On "multiple page instead of SPA":** React Router still renders everything
client-side without full page reloads, but the app is structured as genuinely
separate, independently-addressable pages/views (distinct routes, distinct
components, no single mega-component holding all UI at once) rather than one
page that shows/hides a todo's details inline. That's the interpretation
used here.

## Features
- Create, read, update, delete todos
- Toggle completion directly from the list (optimistic UI update)
- Filter by status (all/active/completed) and priority
- Debounced text search across title + description
- Per-todo priority badges and due dates
- Edit any field from the detail page and save
- Empty states, loading states, and inline error messages for failed requests

## Project structure
```
src/
  api.js              # fetch wrapper for all backend calls
  App.jsx             # routes
  main.jsx            # entry point, router setup
  styles.css           # design tokens + component styles
  pages/
    TodoList.jsx
    TodoDetail.jsx
    NotFound.jsx
```

## Design notes
Styled as a developer's task ledger rather than a generic pastel todo app —
dark surface, monospace ticket IDs (`#a1b2c3d4`) per entry, and priority
communicated through both color and a colored ring around the
complete/incomplete toggle, so status is readable even for someone
colorblind to the badge hue alone (shape/position + text label, not color
only).

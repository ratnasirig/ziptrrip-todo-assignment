# Challenge 2 — Todo App

A multi-page React frontend + Express/Node backend, with CRUD todos persisted
to a JSON file. See `backend/README.md` and `frontend/README.md` for the
full breakdown of endpoints, pages, and design decisions.

## Run it (two terminals)

```bash
# Terminal 1 — backend, http://localhost:5000
cd backend
npm install
npm start

# Terminal 2 — frontend, http://localhost:5173
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173 in a browser. The frontend's dev server
proxies API calls to the backend automatically — no extra configuration
needed.

## What's included
- `backend/` — Express CRUD API, JSON-file storage, input validation, documented endpoints
- `frontend/` — Vite + React app, two pages (list + detail), filtering/search, full CRUD against the API

## Assumptions made (documented per the assignment's request)
1. **Storage:** a JSON file (`backend/data/todos.json`) rather than a real
   database — the assignment said either is acceptable, and a file keeps
   the project runnable with zero external services.
2. **Detail page routing:** implemented as `/todo?id=<id>` (query parameter)
   rather than `/todo/:id` (path parameter), matching the assignment text
   literally. Easy to switch if a path param was actually intended.
3. **"Multiple page instead of SPA":** interpreted as "build genuinely
   separate page components/routes, not one screen that toggles visibility,"
   while still using client-side routing (React Router) rather than full
   server-rendered page loads — full page-reload navigation isn't really
   compatible with a React + REST API architecture otherwise.
4. **Feature set on the list page** (filter by status/priority, search,
   inline toggle) was chosen based on the assignment's own pointer to "refer
   to online todo applications for feature ideas" — these are the common
   baseline features most todo apps ship with.

# Backend — Todo API

A small Express + Node.js REST API for managing todos, with data persisted to
a JSON file (`data/todos.json`).

## Setup & run

```bash
cd backend
npm install
npm start          # node server.js, runs on http://localhost:5000
# or, for auto-restart on file changes:
npm run dev         # requires nodemon (already in devDependencies)
```

No environment variables are required to run locally. The port can be
overridden with `PORT=5050 npm start`.

## Data model

```json
{
  "id": "a1b2c3d4",
  "title": "Write API documentation",
  "description": "Document all CRUD endpoints.",
  "priority": "medium",      // "low" | "medium" | "high"
  "completed": false,
  "dueDate": "2026-06-29",   // ISO date string, or null
  "createdAt": "2026-06-27T11:30:00.000Z",
  "updatedAt": "2026-06-27T11:30:00.000Z"
}
```

## Endpoints

| Method | Path                | Description                                             |
|--------|----------------------|----------------------------------------------------------|
| GET    | `/api/todos`         | List todos. Supports query params below.                 |
| GET    | `/api/todos/:id`     | Get a single todo by id.                                  |
| POST   | `/api/todos`         | Create a new todo.                                        |
| PUT    | `/api/todos/:id`     | Replace a todo's editable fields entirely.                 |
| PATCH  | `/api/todos/:id`     | Partially update a todo (e.g. just `completed`).           |
| DELETE | `/api/todos/:id`     | Delete a todo.                                             |
| GET    | `/api/health`        | Health check, returns `{ "status": "ok" }`.                |

### `GET /api/todos` query params (all optional, combinable)
- `completed=true|false` — filter by completion state
- `priority=low|medium|high` — filter by priority
- `q=text` — case-insensitive search across `title` and `description`

Example: `GET /api/todos?completed=false&priority=high&q=submit`

### `POST /api/todos` body
```json
{ "title": "Buy milk", "description": "2%", "priority": "low", "dueDate": "2026-07-01" }
```
Only `title` is required; everything else has sensible defaults
(`priority: "medium"`, `completed: false`, `dueDate: null`).

### `PUT /api/todos/:id` body
Same shape as POST — replaces title/description/priority/completed/dueDate.

### `PATCH /api/todos/:id` body
Any subset of fields, e.g. `{ "completed": true }`.

### Error responses
- `400` with `{ "errors": ["..."] }` for invalid input (e.g. missing title, bad priority value)
- `404` with `{ "error": "Todo with id \"...\" was not found." }` for unknown ids

## Implementation notes
- Storage is a flat JSON file via `db.js` (`readTodos()` / `writeTodos()`). This
  keeps the assignment's scope simple while still isolating persistence
  behind a tiny interface — swapping in a real database (SQLite, Mongo,
  Postgres) later only means rewriting those two functions; no route in
  `server.js` would need to change.
- IDs are generated with `crypto.randomUUID()` (built into Node, no extra
  dependency), truncated to 8 characters for shorter, readable URLs.
- `cors` is enabled for all origins to keep local frontend/backend dev
  friction-free; lock this down to a specific origin before any real
  deployment.

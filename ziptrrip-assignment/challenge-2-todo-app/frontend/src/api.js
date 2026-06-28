// api.js
// Thin fetch wrapper around the backend's CRUD endpoints. Centralizing these
// calls means the pages never construct URLs or handle JSON parsing/error
// checking themselves.

const BASE = "/api/todos";

async function handle(response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = body.errors ? body.errors.join(" ") : body.error || response.statusText;
    throw new Error(message);
  }
  return response.json();
}

export function getTodos(filters = {}) {
  const params = new URLSearchParams();
  if (filters.completed !== undefined) params.set("completed", filters.completed);
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.q) params.set("q", filters.q);
  const query = params.toString();
  return fetch(`${BASE}${query ? `?${query}` : ""}`).then(handle);
}

export function getTodo(id) {
  return fetch(`${BASE}/${id}`).then(handle);
}

export function createTodo(data) {
  return fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(handle);
}

export function updateTodo(id, data) {
  return fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(handle);
}

export function patchTodo(id, partialData) {
  return fetch(`${BASE}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partialData),
  }).then(handle);
}

export function deleteTodo(id) {
  return fetch(`${BASE}/${id}`, { method: "DELETE" }).then(handle);
}

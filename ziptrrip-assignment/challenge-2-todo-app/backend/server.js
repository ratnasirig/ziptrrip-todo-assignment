// server.js
// Express CRUD API for the todo app.
// Storage: a flat JSON file (data/todos.json). Swapping this for a real
// database later only requires changing the four functions in db.js — every
// route below just calls readTodos()/writeTodos() and doesn't know or care
// how persistence actually works.

const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const { readTodos, writeTodos } = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const PRIORITIES = ["low", "medium", "high"];

// --- small helpers -----------------------------------------------------

function notFound(res, id) {
  return res.status(404).json({ error: `Todo with id "${id}" was not found.` });
}

function validateTodoInput(body, { partial = false } = {}) {
  const errors = [];
  const { title, description, priority, completed, dueDate } = body;

  if (!partial || title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      errors.push("title is required and must be a non-empty string.");
    }
  }
  if (description !== undefined && typeof description !== "string") {
    errors.push("description must be a string.");
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    errors.push(`priority must be one of: ${PRIORITIES.join(", ")}.`);
  }
  if (completed !== undefined && typeof completed !== "boolean") {
    errors.push("completed must be a boolean.");
  }
  if (dueDate !== undefined && dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
    errors.push("dueDate must be a valid date string (e.g. 2026-07-01) or null.");
  }
  return errors;
}

// --- routes --------------------------------------------------------------

// GET /api/todos
// Optional query params: completed=true|false, priority=low|medium|high, q=search text
app.get("/api/todos", (req, res) => {
  const { completed, priority, q } = req.query;
  let todos = readTodos();

  if (completed !== undefined) {
    const wantCompleted = completed === "true";
    todos = todos.filter((t) => t.completed === wantCompleted);
  }
  if (priority !== undefined) {
    todos = todos.filter((t) => t.priority === priority);
  }
  if (q !== undefined && q.trim() !== "") {
    const needle = q.trim().toLowerCase();
    todos = todos.filter(
      (t) =>
        t.title.toLowerCase().includes(needle) ||
        (t.description || "").toLowerCase().includes(needle)
    );
  }

  res.json(todos);
});

// GET /api/todos/:id
app.get("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) return notFound(res, req.params.id);
  res.json(todo);
});

// POST /api/todos
app.post("/api/todos", (req, res) => {
  const errors = validateTodoInput(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const now = new Date().toISOString();
  const newTodo = {
    id: crypto.randomUUID().slice(0, 8),
    title: req.body.title.trim(),
    description: req.body.description || "",
    priority: req.body.priority || "medium",
    completed: Boolean(req.body.completed) || false,
    dueDate: req.body.dueDate || null,
    createdAt: now,
    updatedAt: now,
  };

  const todos = readTodos();
  todos.push(newTodo);
  writeTodos(todos);

  res.status(201).json(newTodo);
});

// PUT /api/todos/:id  (full replace of editable fields)
app.put("/api/todos/:id", (req, res) => {
  const errors = validateTodoInput(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const todos = readTodos();
  const index = todos.findIndex((t) => t.id === req.params.id);
  if (index === -1) return notFound(res, req.params.id);

  const existing = todos[index];
  todos[index] = {
    ...existing,
    title: req.body.title.trim(),
    description: req.body.description || "",
    priority: req.body.priority || "medium",
    completed: Boolean(req.body.completed),
    dueDate: req.body.dueDate || null,
    updatedAt: new Date().toISOString(),
  };

  writeTodos(todos);
  res.json(todos[index]);
});

// PATCH /api/todos/:id  (partial update — e.g. just toggling "completed")
app.patch("/api/todos/:id", (req, res) => {
  const errors = validateTodoInput(req.body, { partial: true });
  if (errors.length > 0) return res.status(400).json({ errors });

  const todos = readTodos();
  const index = todos.findIndex((t) => t.id === req.params.id);
  if (index === -1) return notFound(res, req.params.id);

  todos[index] = {
    ...todos[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  writeTodos(todos);
  res.json(todos[index]);
});

// DELETE /api/todos/:id
app.delete("/api/todos/:id", (req, res) => {
  const todos = readTodos();
  const index = todos.findIndex((t) => t.id === req.params.id);
  if (index === -1) return notFound(res, req.params.id);

  const [deleted] = todos.splice(index, 1);
  writeTodos(todos);
  res.json({ deleted: true, todo: deleted });
});

// health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Todo API listening on http://localhost:${PORT}`);
});

import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { getTodos, createTodo, patchTodo, deleteTodo } from "../api.js";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Done" },
];

const PRIORITIES = ["low", "medium", "high"];

function emptyForm() {
  return { title: "", description: "", priority: "medium", dueDate: "" };
}

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [status, setStatus] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");

  const [form, setForm] = useState(emptyForm());
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const filters = {};
    if (status === "active") filters.completed = false;
    if (status === "completed") filters.completed = true;
    if (priorityFilter) filters.priority = priorityFilter;
    if (search.trim()) filters.q = search.trim();

    getTodos(filters)
      .then((data) => {
        setTodos(data);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, priorityFilter, search]);

  useEffect(() => {
    // small debounce so search doesn't fire a request on every keystroke
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      await createTodo({
        title: form.title,
        description: form.description,
        priority: form.priority,
        dueDate: form.dueDate || null,
      });
      setForm(emptyForm());
      setFormOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(todo) {
    try {
      await patchTodo(todo.id, { completed: !todo.completed });
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? { ...t, completed: !t.completed } : t))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this todo? This can't be undone.")) return;
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="eyebrow">Ziptrrip assignment · Challenge 2</p>
          <h1>Todo log</h1>
        </div>
        <button className="btn btn-primary" onClick={() => setFormOpen((v) => !v)}>
          {formOpen ? "Cancel" : "+ New entry"}
        </button>
      </div>

      {formOpen && (
        <form className="card add-form" onSubmit={handleAdd}>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What needs doing?"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="description">Description (optional)</label>
            <textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              placeholder="Any extra context..."
            />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="dueDate">Due date (optional)</label>
              <input
                id="dueDate"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Add to log"}
          </button>
        </form>
      )}

      <div className="toolbar">
        <div className="status-tabs">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.key}
              className={`tab ${status === s.key ? "tab-active" : ""}`}
              onClick={() => setStatus(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <input
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search log..."
            aria-label="Search todos"
          />
        </div>
      </div>

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p className="text-dim">Loading…</p>
      ) : todos.length === 0 ? (
        <div className="empty-state">
          <p className="empty-code">∅</p>
          <h2>Nothing here.</h2>
          <p className="text-dim">
            {search || priorityFilter || status !== "all"
              ? "Try clearing your filters."
              : "Add your first entry above."}
          </p>
        </div>
      ) : (
        <>
          <p className="count-line text-dim">
            {activeCount} active · {todos.length} total
          </p>
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className={`todo-row ${todo.completed ? "is-done" : ""}`}>
                <button
                  className={`checkbox priority-${todo.priority}`}
                  onClick={() => handleToggle(todo)}
                  aria-label={todo.completed ? "Mark as not done" : "Mark as done"}
                >
                  {todo.completed ? "✓" : ""}
                </button>
                <Link to={`/todo?id=${todo.id}`} className="todo-main">
                  <span className="todo-title">{todo.title}</span>
                  <span className="todo-meta">
                    <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
                    {todo.dueDate && <span className="due-date">due {todo.dueDate}</span>}
                    <span className="ticket-id">#{todo.id}</span>
                  </span>
                </Link>
                <button
                  className="icon-btn"
                  onClick={() => handleDelete(todo.id)}
                  aria-label="Delete todo"
                  title="Delete"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

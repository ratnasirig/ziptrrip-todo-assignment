import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { getTodo, updateTodo, deleteTodo } from "../api.js";

const PRIORITIES = ["low", "medium", "high"];

export default function TodoDetail() {
  // Per the assignment: "This page should receive a query parameter of todo id"
  // -> /todo?id=abc123, read with useSearchParams (not a /todo/:id path param).
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const navigate = useNavigate();

  const [todo, setTodo] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    if (!id) {
      setError("No todo id was provided in the URL (expected /todo?id=...).");
      setLoading(false);
      return;
    }
    setLoading(true);
    getTodo(id)
      .then((data) => {
        setTodo(data);
        setForm({
          title: data.title,
          description: data.description || "",
          priority: data.priority,
          completed: data.completed,
          dueDate: data.dueDate || "",
        });
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateTodo(id, {
        ...form,
        dueDate: form.dueDate || null,
      });
      setTodo(updated);
      setSavedAt(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this todo? This can't be undone.")) return;
    try {
      await deleteTodo(id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="text-dim">Loading…</p>;

  if (error && !todo) {
    return (
      <div className="empty-state">
        <p className="empty-code">!</p>
        <h2>Couldn't load this entry.</h2>
        <p className="text-dim">{error}</p>
        <Link to="/" className="btn btn-primary">
          Back to the list
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/" className="back-link">
        ← Back to log
      </Link>

      <div className="page-header">
        <div>
          <p className="eyebrow">
            <span className="ticket-id">#{todo.id}</span>
          </p>
          <h1>{todo.title}</h1>
        </div>
        <button className="btn btn-danger" onClick={handleDelete}>
          Delete
        </button>
      </div>

      {error && <p className="error-banner">{error}</p>}

      <form className="card detail-form" onSubmit={handleSave}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="No description yet."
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
            <label htmlFor="dueDate">Due date</label>
            <input
              id="dueDate"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.completed}
            onChange={(e) => setForm({ ...form, completed: e.target.checked })}
          />
          Mark as done
        </label>

        <div className="form-footer">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
          {savedAt && <span className="text-dim saved-note">Saved.</span>}
        </div>
      </form>

      <div className="meta-block text-dim">
        <p>Created {new Date(todo.createdAt).toLocaleString()}</p>
        <p>Last updated {new Date(todo.updatedAt).toLocaleString()}</p>
      </div>
    </div>
  );
}

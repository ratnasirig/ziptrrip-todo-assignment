import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import TodoList from "./pages/TodoList.jsx";
import TodoDetail from "./pages/TodoDetail.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">$</span> todo<span className="brand-accent">_log</span>
        </Link>
      </header>
      <main className="page">
        <Routes>
          {/* List page */}
          <Route path="/" element={<TodoList />} />
          {/* Detail page — assignment spec asks for a QUERY parameter (?id=...),
              not a path param, so this route reads it via useSearchParams
              inside TodoDetail rather than via /todo/:id */}
          <Route path="/todo" element={<TodoDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

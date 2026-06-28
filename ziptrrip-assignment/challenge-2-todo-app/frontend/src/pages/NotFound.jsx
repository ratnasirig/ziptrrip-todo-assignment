import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="empty-state">
      <p className="empty-code">404</p>
      <h2>This page isn't in the log.</h2>
      <p className="text-dim">The URL doesn't match a known route.</p>
      <Link to="/" className="btn btn-primary">
        Back to the list
      </Link>
    </div>
  );
}

// db.js
// Tiny file-based persistence layer. Kept deliberately simple for this
// assignment's scope (single-process, low write volume). Swapping to a real
// database later only means rewriting these two functions — every route in
// server.js is already decoupled from how/where the data is stored.

const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data", "todos.json");

function readTodos() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return []; // no file yet -> empty list
    throw err;
  }
}

function writeTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), "utf-8");
}

module.exports = { readTodos, writeTodos };

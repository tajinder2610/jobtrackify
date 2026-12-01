// SQLite via sql.js (pure JS/WASM, so no native build step). The DB is persisted to a file after each write.
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const FILE = process.env.DB_FILE || path.join(__dirname, '..', 'data.sqlite');
const IN_MEMORY = FILE === ':memory:';
let db;

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'applied'
    CHECK (status IN ('wishlist','applied','interview','offer','rejected')),
  applied_date TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
`;

async function init() {
  const SQL = await initSqlJs();
  db = !IN_MEMORY && fs.existsSync(FILE) ? new SQL.Database(fs.readFileSync(FILE)) : new SQL.Database();
  db.run(SCHEMA);
}

function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}
const get = (sql, params) => all(sql, params)[0];

function run(sql, params = []) {
  db.run(sql, params);
  const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
  const changes = db.getRowsModified();
  if (!IN_MEMORY) {
    fs.writeFileSync(FILE, Buffer.from(db.export()));
    db.run('PRAGMA foreign_keys = ON'); // export() resets pragmas
  }
  return { id, changes };
}

module.exports = { init, all, get, run };

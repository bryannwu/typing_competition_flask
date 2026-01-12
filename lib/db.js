import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { CHAR_COUNT } from './constants.js';

const DB_PATH = path.join(process.cwd(), 'data', 'scores.db');
let dbInstance = null;

function formatDateTime(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join('-') +
    ' ' +
    [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join(':');
}

function initDb(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_name TEXT NOT NULL,
      student_name TEXT NOT NULL,
      best_time REAL NOT NULL,
      best_accuracy INTEGER DEFAULT 100,
      attempts INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(class_name, student_name)
    )
  `);

  const columns = db.prepare('PRAGMA table_info(scores)').all();
  const hasAccuracy = columns.some((col) => col.name === 'best_accuracy');
  if (!hasAccuracy) {
    db.exec('ALTER TABLE scores ADD COLUMN best_accuracy INTEGER DEFAULT 100');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)')
    .run('char_count', String(CHAR_COUNT));

  db.exec('CREATE INDEX IF NOT EXISTS idx_class_name ON scores(class_name)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_best_time ON scores(class_name, best_time)');
}

export function getDb() {
  if (!dbInstance) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('busy_timeout = 5000');
    initDb(dbInstance);
  }
  return dbInstance;
}

export function getSetting(key, defaultValue = null) {
  const db = getDb();
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  if (!row) return defaultValue;
  return row.value;
}

export function setSetting(key, value) {
  const db = getDb();
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
    .run(key, String(value));
}

export function nowTimestamp() {
  return formatDateTime(new Date());
}

export const DB_FILE = DB_PATH;

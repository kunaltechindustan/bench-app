import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { hashPassword } from './lib/password';

const dataDir = path.join(__dirname, '../data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'app.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name     TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT    PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    spent_on     TEXT    NOT NULL,
    description  TEXT    NOT NULL,
    category     TEXT    NOT NULL,
    amount_cents INTEGER NOT NULL
  );
`);

const userColumns = db.prepare('PRAGMA table_info(users)').all() as { name: string }[];
if (!userColumns.some((column) => column.name === 'last_login_at')) {
  db.exec('ALTER TABLE users ADD COLUMN last_login_at TEXT');
}

function seed(): void {
  const count = (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n;
  if (count > 0) return;

  const insertUser = db.prepare('INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)');
  const insertTx = db.prepare(
    'INSERT INTO transactions (user_id, spent_on, description, category, amount_cents) VALUES (?, ?, ?, ?, ?)'
  );

  const seedAll = db.transaction(() => {
    const demo = insertUser.run('Demo User', 'demo@bench.test', hashPassword('Demo@12345')).lastInsertRowid as number;
    const alex = insertUser.run('Alex Morgan', 'alex@bench.test', hashPassword('Alex@12345')).lastInsertRowid as number;

    const demoTx: [string, string, string, number][] = [
      ['2026-12-01', 'Monthly rent', 'Housing', 85000],
      ['2026-12-02', 'Groceries', 'Food', 6240],
      ['2026-12-03', 'Metro card top-up', 'Transport', 2000],
      ['2026-12-05', 'Electricity bill', 'Utilities', 4375],
      ['2026-12-06', 'Dinner with friends', 'Food', 3890],
      ['2026-12-08', 'Movie tickets', 'Entertainment', 1800],
      ['2026-12-09', 'Groceries', 'Food', 5410],
      ['2026-11-28', 'Internet plan', 'Utilities', 2999],
      ['2026-11-20', 'Taxi to airport', 'Transport', 3550],
      ['2026-11-15', 'Concert', 'Entertainment', 7500],
    ];
    for (const [date, desc, cat, cents] of demoTx) insertTx.run(demo, date, desc, cat, cents);

    insertTx.run(alex, '2026-12-04', 'Gym membership', 'Health', 4500);
    insertTx.run(alex, '2026-12-07', 'Groceries', 'Food', 7120);
  });

  seedAll();
}

seed();

export default db;

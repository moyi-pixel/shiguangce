import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import path from "path";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dataDir = path.join(process.cwd(), "data");
    mkdirSync(dataDir, { recursive: true });
    db = new Database(path.join(dataDir, "app.db"));
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS albums (
        id TEXT PRIMARY KEY,
        answers TEXT,
        content TEXT,
        style TEXT,
        paid INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now', 'localtime'))
      );
      CREATE TABLE IF NOT EXISTS orders (
        out_trade_no TEXT PRIMARY KEY,
        album_id TEXT REFERENCES albums(id),
        amount TEXT NOT NULL,
        subject TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        trade_no TEXT,
        created_at TEXT DEFAULT (datetime('now', 'localtime')),
        paid_at TEXT
      );
    `);
  }
  return db;
}

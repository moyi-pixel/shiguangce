import type Database from "better-sqlite3";
import { neon } from "@neondatabase/serverless";
import { mkdirSync } from "fs";
import path from "path";

export interface AlbumRecord {
  id: string;
  content: string | null;
  style: string | null;
  novel: string | null;
  paid: number;
}

export interface OrderRecord {
  out_trade_no: string;
  album_id: string;
  amount: string;
  subject: string;
  status: string;
  trade_no: string | null;
}

type SqlFn = ReturnType<typeof neon>;

let sqliteDb: Database.Database | null = null;
let pgSql: SqlFn | null = null;
let pgInitPromise: Promise<void> | null = null;

function getPgUrl(): string | null {
  const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
  return raw.trim() || null;
}

function getSqlite(): Database.Database {
  if (!sqliteDb) {
    // 动态 require 避免在仅配置云端 Postgres 的 Serverless 环境提前加载原生模块
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BetterSqlite3 = require("better-sqlite3") as typeof Database;
    const dataDir = path.join(process.cwd(), "data");
    mkdirSync(dataDir, { recursive: true });
    sqliteDb = new BetterSqlite3(path.join(dataDir, "app.db"));
    sqliteDb.pragma("journal_mode = WAL");
    sqliteDb.exec(`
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
    try {
      sqliteDb.prepare("ALTER TABLE albums ADD COLUMN novel TEXT").run();
    } catch {
      // 列已存在
    }
  }
  return sqliteDb;
}

async function getPg(): Promise<SqlFn> {
  const url = getPgUrl();
  if (!url) throw new Error("DATABASE_URL 未配置");
  if (!pgSql) {
    pgSql = neon(url);
  }
  if (!pgInitPromise) {
    const sql = pgSql;
    pgInitPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS albums (
          id TEXT PRIMARY KEY,
          answers TEXT,
          content TEXT,
          style TEXT,
          novel TEXT,
          paid INTEGER DEFAULT 0,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          out_trade_no TEXT PRIMARY KEY,
          album_id TEXT REFERENCES albums(id),
          amount TEXT NOT NULL,
          subject TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          trade_no TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          paid_at TIMESTAMPTZ
        )
      `;
    })().catch((err) => {
      pgInitPromise = null;
      throw err;
    });
  }
  await pgInitPromise;
  return pgSql;
}

export async function getAlbum(id: string): Promise<AlbumRecord | null> {
  if (getPgUrl()) {
    const sql = await getPg();
    const rows = (await sql`
      SELECT id, content, style, novel, paid FROM albums WHERE id = ${id} LIMIT 1
    `) as AlbumRecord[];
    return rows[0] ?? null;
  }
  const row = getSqlite()
    .prepare("SELECT id, content, style, novel, paid FROM albums WHERE id = ?")
    .get(id) as AlbumRecord | undefined;
  return row ?? null;
}

export async function createAlbum(opts: {
  id: string;
  answers: string;
  content: string;
  style: string;
  paid?: number;
}): Promise<void> {
  const paid = opts.paid ?? 0;
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      INSERT INTO albums (id, answers, content, style, paid)
      VALUES (${opts.id}, ${opts.answers}, ${opts.content}, ${opts.style}, ${paid})
    `;
    return;
  }
  getSqlite()
    .prepare(
      "INSERT INTO albums (id, answers, content, style, paid) VALUES (?, ?, ?, ?, ?)"
    )
    .run(opts.id, opts.answers, opts.content, opts.style, paid);
}

export async function ensureAlbumStub(id: string): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      INSERT INTO albums (id) VALUES (${id}) ON CONFLICT(id) DO NOTHING
    `;
    return;
  }
  getSqlite()
    .prepare("INSERT INTO albums (id) VALUES (?) ON CONFLICT(id) DO NOTHING")
    .run(id);
}

export async function ensureDemoAlbum(
  id: string,
  content: string,
  style: string
): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      INSERT INTO albums (id, answers, content, style, paid)
      VALUES (${id}, '[]', ${content}, ${style}, 0)
      ON CONFLICT(id) DO NOTHING
    `;
    return;
  }
  getSqlite()
    .prepare(
      "INSERT INTO albums (id, answers, content, style, paid) VALUES (?, '[]', ?, ?, 0) ON CONFLICT(id) DO NOTHING"
    )
    .run(id, content, style);
}

export async function saveAlbumNovel(id: string, novel: string): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`UPDATE albums SET novel = ${novel} WHERE id = ${id}`;
    return;
  }
  getSqlite()
    .prepare("UPDATE albums SET novel = ? WHERE id = ?")
    .run(novel, id);
}

export async function createOrder(opts: {
  outTradeNo: string;
  albumId: string;
  amount: string;
  subject: string;
}): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      INSERT INTO orders (out_trade_no, album_id, amount, subject)
      VALUES (${opts.outTradeNo}, ${opts.albumId}, ${opts.amount}, ${opts.subject})
    `;
    return;
  }
  getSqlite()
    .prepare(
      "INSERT INTO orders (out_trade_no, album_id, amount, subject) VALUES (?, ?, ?, ?)"
    )
    .run(opts.outTradeNo, opts.albumId, opts.amount, opts.subject);
}

export async function getOrder(outTradeNo: string): Promise<OrderRecord | null> {
  if (getPgUrl()) {
    const sql = await getPg();
    const rows = (await sql`
      SELECT out_trade_no, album_id, amount, subject, status, trade_no
      FROM orders WHERE out_trade_no = ${outTradeNo} LIMIT 1
    `) as OrderRecord[];
    return rows[0] ?? null;
  }
  const row = getSqlite()
    .prepare(
      "SELECT out_trade_no, album_id, amount, subject, status, trade_no FROM orders WHERE out_trade_no = ?"
    )
    .get(outTradeNo) as OrderRecord | undefined;
  return row ?? null;
}

export async function markOrderPaid(
  outTradeNo: string,
  albumId: string,
  tradeNo: string | null
): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      UPDATE orders
      SET status = 'paid', trade_no = COALESCE(${tradeNo}, trade_no), paid_at = NOW()
      WHERE out_trade_no = ${outTradeNo} AND status != 'paid'
    `;
    if (albumId) {
      await sql`UPDATE albums SET paid = 1 WHERE id = ${albumId}`;
    }
    return;
  }
  const db = getSqlite();
  db.prepare(
    "UPDATE orders SET status='paid', trade_no=COALESCE(?, trade_no), paid_at=datetime('now','localtime') WHERE out_trade_no=? AND status!='paid'"
  ).run(tradeNo, outTradeNo);
  if (albumId) {
    db.prepare("UPDATE albums SET paid=1 WHERE id=?").run(albumId);
  }
}

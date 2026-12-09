import type Database from "better-sqlite3";
import { neon } from "@neondatabase/serverless";
import { mkdirSync } from "fs";
import path from "path";

export interface AlbumRecord {
  id: string;
  answers?: string | null;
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
      CREATE TABLE IF NOT EXISTS machine_orders (
        out_trade_no TEXT PRIMARY KEY,
        album_id TEXT NOT NULL,
        amount TEXT NOT NULL,
        currency TEXT NOT NULL,
        resource_id TEXT NOT NULL,
        goods_name TEXT NOT NULL,
        pay_before TEXT NOT NULL,
        order_status TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
        fulfill_status TEXT NOT NULL DEFAULT 'UNFULFILLED',
        trade_no TEXT UNIQUE,
        service_result TEXT,
        created_at TEXT DEFAULT (datetime('now', 'localtime')),
        fulfilled_at TEXT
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
      await sql`
        CREATE TABLE IF NOT EXISTS machine_orders (
          out_trade_no TEXT PRIMARY KEY,
          album_id TEXT NOT NULL,
          amount TEXT NOT NULL,
          currency TEXT NOT NULL,
          resource_id TEXT NOT NULL,
          goods_name TEXT NOT NULL,
          pay_before TEXT NOT NULL,
          order_status TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
          fulfill_status TEXT NOT NULL DEFAULT 'UNFULFILLED',
          trade_no TEXT,
          service_result TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          fulfilled_at TIMESTAMPTZ
        )
      `;
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_machine_orders_trade_no
        ON machine_orders (trade_no)
        WHERE trade_no IS NOT NULL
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
      SELECT id, answers, content, style, novel, paid FROM albums WHERE id = ${id} LIMIT 1
    `) as AlbumRecord[];
    return rows[0] ?? null;
  }
  const row = getSqlite()
    .prepare("SELECT id, answers, content, style, novel, paid FROM albums WHERE id = ?")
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
      ON CONFLICT(id) DO UPDATE SET content = EXCLUDED.content, style = EXCLUDED.style
    `;
    return;
  }
  getSqlite()
    .prepare(
      "INSERT INTO albums (id, answers, content, style, paid) VALUES (?, '[]', ?, ?, 0) ON CONFLICT(id) DO UPDATE SET content = excluded.content, style = excluded.style"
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

export async function saveAlbumContent(id: string, content: string): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`UPDATE albums SET content = ${content} WHERE id = ${id}`;
    return;
  }
  getSqlite()
    .prepare("UPDATE albums SET content = ? WHERE id = ?")
    .run(content, id);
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

export interface MachineOrderRecord {
  out_trade_no: string;
  album_id: string;
  amount: string;
  currency: string;
  resource_id: string;
  goods_name: string;
  pay_before: string;
  order_status: string;
  fulfill_status: string;
  trade_no: string | null;
  service_result: string | null;
}

export async function createMachineOrder(opts: {
  outTradeNo: string;
  albumId: string;
  amount: string;
  currency: string;
  resourceId: string;
  goodsName: string;
  payBefore: string;
}): Promise<void> {
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      INSERT INTO machine_orders (
        out_trade_no, album_id, amount, currency, resource_id, goods_name, pay_before
      ) VALUES (
        ${opts.outTradeNo}, ${opts.albumId}, ${opts.amount}, ${opts.currency},
        ${opts.resourceId}, ${opts.goodsName}, ${opts.payBefore}
      )
    `;
    return;
  }
  getSqlite()
    .prepare(
      `INSERT INTO machine_orders (
        out_trade_no, album_id, amount, currency, resource_id, goods_name, pay_before
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      opts.outTradeNo,
      opts.albumId,
      opts.amount,
      opts.currency,
      opts.resourceId,
      opts.goodsName,
      opts.payBefore
    );
}

export async function findMachineOrder(
  outTradeNo: string
): Promise<MachineOrderRecord | null> {
  if (getPgUrl()) {
    const sql = await getPg();
    const rows = (await sql`
      SELECT out_trade_no, album_id, amount, currency, resource_id, goods_name,
             pay_before, order_status, fulfill_status, trade_no, service_result
      FROM machine_orders
      WHERE out_trade_no = ${outTradeNo}
      LIMIT 1
    `) as MachineOrderRecord[];
    return rows[0] ?? null;
  }
  const row = getSqlite()
    .prepare(
      `SELECT out_trade_no, album_id, amount, currency, resource_id, goods_name,
              pay_before, order_status, fulfill_status, trade_no, service_result
       FROM machine_orders WHERE out_trade_no = ?`
    )
    .get(outTradeNo) as MachineOrderRecord | undefined;
  return row ?? null;
}

export async function prepareMachineFulfillment(opts: {
  outTradeNo: string;
  tradeNo: string;
  expectedAmount: string;
  expectedResourceId: string;
  createResource: () => Promise<string>;
}): Promise<{ state: "PENDING_CONFIRM" | "FULFILLED"; serviceResult: string }> {
  const existing = await findMachineOrder(opts.outTradeNo);
  if (!existing) throw new Error("订单不存在");
  if (existing.amount !== opts.expectedAmount || existing.resource_id !== opts.expectedResourceId) {
    throw new Error("订单金额或资源不匹配");
  }
  if (existing.trade_no && existing.trade_no !== opts.tradeNo) {
    throw new Error("订单已绑定其他交易号");
  }
  if (existing.fulfill_status === "FULFILLED" && existing.service_result) {
    return { state: "FULFILLED", serviceResult: existing.service_result };
  }
  if (existing.fulfill_status === "PENDING_CONFIRM" && existing.service_result) {
    return { state: "PENDING_CONFIRM", serviceResult: existing.service_result };
  }

  const generated = await opts.createResource();

  if (getPgUrl()) {
    const sql = await getPg();
    const conflict = (await sql`
      SELECT out_trade_no FROM machine_orders
      WHERE trade_no = ${opts.tradeNo} AND out_trade_no != ${opts.outTradeNo}
      LIMIT 1
    `) as { out_trade_no: string }[];
    if (conflict.length > 0) {
      throw new Error("交易号已被其他订单履约");
    }
    const updated = (await sql`
      UPDATE machine_orders
      SET order_status = 'PAID',
          fulfill_status = 'PENDING_CONFIRM',
          trade_no = ${opts.tradeNo},
          service_result = ${generated}
      WHERE out_trade_no = ${opts.outTradeNo}
        AND fulfill_status = 'UNFULFILLED'
      RETURNING service_result
    `) as { service_result: string }[];
    if (updated.length > 0) {
      return { state: "PENDING_CONFIRM", serviceResult: updated[0].service_result };
    }
    const latest = await findMachineOrder(opts.outTradeNo);
    if (latest?.service_result && (latest.fulfill_status === "FULFILLED" || latest.fulfill_status === "PENDING_CONFIRM")) {
      return {
        state: latest.fulfill_status === "FULFILLED" ? "FULFILLED" : "PENDING_CONFIRM",
        serviceResult: latest.service_result,
      };
    }
    throw new Error("准备履约状态失败");
  }

  const db = getSqlite();
  const conflict = db
    .prepare("SELECT out_trade_no FROM machine_orders WHERE trade_no = ? AND out_trade_no != ?")
    .get(opts.tradeNo, opts.outTradeNo) as { out_trade_no: string } | undefined;
  if (conflict) throw new Error("交易号已被其他订单履约");

  const info = db
    .prepare(
      `UPDATE machine_orders
       SET order_status = 'PAID', fulfill_status = 'PENDING_CONFIRM',
           trade_no = ?, service_result = ?
       WHERE out_trade_no = ? AND fulfill_status = 'UNFULFILLED'`
    )
    .run(opts.tradeNo, generated, opts.outTradeNo);
  if (info.changes > 0) {
    return { state: "PENDING_CONFIRM", serviceResult: generated };
  }
  const latest = await findMachineOrder(opts.outTradeNo);
  if (latest?.service_result && (latest.fulfill_status === "FULFILLED" || latest.fulfill_status === "PENDING_CONFIRM")) {
    return {
      state: latest.fulfill_status === "FULFILLED" ? "FULFILLED" : "PENDING_CONFIRM",
      serviceResult: latest.service_result,
    };
  }
  throw new Error("准备履约状态失败");
}

export async function markMachineFulfilled(
  outTradeNo: string,
  tradeNo: string
): Promise<void> {
  const order = await findMachineOrder(outTradeNo);
  if (getPgUrl()) {
    const sql = await getPg();
    await sql`
      UPDATE machine_orders
      SET order_status = 'PAID',
          fulfill_status = 'FULFILLED',
          trade_no = COALESCE(${tradeNo}, trade_no),
          fulfilled_at = NOW()
      WHERE out_trade_no = ${outTradeNo}
    `;
    if (order?.album_id) {
      await sql`UPDATE albums SET paid = 1 WHERE id = ${order.album_id}`;
    }
    return;
  }
  const db = getSqlite();
  db.prepare(
    `UPDATE machine_orders
     SET order_status = 'PAID', fulfill_status = 'FULFILLED',
         trade_no = COALESCE(?, trade_no), fulfilled_at = datetime('now', 'localtime')
     WHERE out_trade_no = ?`
  ).run(tradeNo, outTradeNo);
  if (order?.album_id) {
    db.prepare("UPDATE albums SET paid = 1 WHERE id = ?").run(order.album_id);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { queryTrade } from "@/lib/alipay";

interface OrderRow {
  out_trade_no: string;
  album_id: string;
  amount: string;
  subject: string;
  status: string;
  trade_no: string | null;
  created_at: string;
  paid_at: string | null;
}

/** 前端轮询兜底：本地开发没有公网 notify_url 时靠这个确认支付。 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ outTradeNo: string }> }
) {
  const { outTradeNo } = await params;
  const db = getDb();
  const order = db
    .prepare("SELECT * FROM orders WHERE out_trade_no = ?")
    .get(outTradeNo) as OrderRow | undefined;
  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  if (order.status !== "paid") {
    try {
      const queried = await queryTrade(outTradeNo);
      if (
        queried &&
        (queried.tradeStatus === "TRADE_SUCCESS" ||
          queried.tradeStatus === "TRADE_FINISHED")
      ) {
        markPaid(db, outTradeNo, order.album_id, queried.tradeNo);
        order.status = "paid";
      }
    } catch (err) {
      console.error("查询订单失败:", err);
    }
  }

  return NextResponse.json({
    status: order.status,
    albumId: order.album_id,
    amount: order.amount,
  });
}

function markPaid(
  db: ReturnType<typeof getDb>,
  outTradeNo: string,
  albumId: string,
  tradeNo: string | null
) {
  db.prepare(
    "UPDATE orders SET status='paid', trade_no=COALESCE(?, trade_no), paid_at=datetime('now','localtime') WHERE out_trade_no=? AND status!='paid'"
  ).run(tradeNo, outTradeNo);
  if (albumId) {
    db.prepare("UPDATE albums SET paid=1 WHERE id=?").run(albumId);
  }
}

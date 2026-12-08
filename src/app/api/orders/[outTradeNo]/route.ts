import { NextRequest, NextResponse } from "next/server";
import { getOrder, markOrderPaid } from "@/lib/db";
import { queryTrade } from "@/lib/alipay";

/** 前端轮询兜底：本地开发没有公网 notify_url 时靠这个确认支付。 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ outTradeNo: string }> }
) {
  const { outTradeNo } = await params;
  const order = await getOrder(outTradeNo);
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
        await markOrderPaid(outTradeNo, order.album_id, queried.tradeNo);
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

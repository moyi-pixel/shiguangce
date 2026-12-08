import { NextRequest } from "next/server";
import { getOrder, markOrderPaid } from "@/lib/db";
import { getAlipay } from "@/lib/alipay";

/**
 * 支付宝异步通知（唯一可信支付依据）。
 * 验签 → 核对 app_id/订单/金额/状态 → 幂等落库 → 返回 "success"。
 */
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const params: Record<string, string> = {};
  form.forEach((value, key) => {
    params[key] = String(value);
  });

  let signVerified = false;
  try {
    signVerified = getAlipay().checkNotifySign(params);
  } catch (err) {
    console.error("验签异常:", err);
  }
  if (!signVerified) {
    return new Response("sign verify failed", { status: 400 });
  }

  const {
    app_id,
    out_trade_no,
    trade_no,
    total_amount,
    trade_status,
  } = params;

  const order = await getOrder(out_trade_no);
  if (!order) {
    return new Response("order not found", { status: 400 });
  }
  if (app_id !== process.env.ALIPAY_APP_ID) {
    return new Response("app_id mismatch", { status: 400 });
  }
  if (Number(total_amount).toFixed(2) !== Number(order.amount).toFixed(2)) {
    return new Response("amount mismatch", { status: 400 });
  }

  if (
    (trade_status === "TRADE_SUCCESS" || trade_status === "TRADE_FINISHED") &&
    order.status !== "paid"
  ) {
    await markOrderPaid(out_trade_no, order.album_id, trade_no ?? null);
  }

  return new Response("success");
}

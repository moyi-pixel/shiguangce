import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createOrder, ensureAlbumStub } from "@/lib/db";
import { createPagePay } from "@/lib/alipay";

/** 收费档位（元）。后面加档位只改这里。 */
const PRICES: Record<string, string> = {
  single: "1.90",
  five: "4.90",
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      sku?: string;
      albumId?: string;
    };
    const sku = body.sku ?? "single";
    const amount = PRICES[sku];
    if (!amount) {
      return NextResponse.json({ error: "无效的 sku" }, { status: 400 });
    }

    const albumId = body.albumId ?? randomUUID();
    const outTradeNo = `SGC${Date.now()}${Math.floor(
      Math.random() * 1e6
    )
      .toString()
      .padStart(6, "0")}`;
    const subject = "周年拾光册·高清解锁";

    const origin = (
      process.env.APP_BASE_URL || req.nextUrl.origin
    ).replace(/\/$/, "");
    const isLocal = origin.includes("localhost") || origin.includes("127.0.0.1");
    const notifyUrl =
      process.env.ALIPAY_NOTIFY_URL ||
      (!isLocal ? `${origin}/api/notify` : undefined);
    const returnUrl = process.env.ALIPAY_RETURN_URL || `${origin}/paid`;

    const payForm = await createPagePay({
      outTradeNo,
      totalAmount: amount,
      subject,
      notifyUrl,
      returnUrl,
    });

    await ensureAlbumStub(albumId);
    await createOrder({ outTradeNo, albumId, amount, subject });

    return NextResponse.json({ outTradeNo, albumId, payForm });
  } catch (err) {
    console.error("创建订单失败:", err);
    const message = err instanceof Error ? err.message : "创建订单失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

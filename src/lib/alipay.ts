import { AlipaySdk } from "alipay-sdk";

let sdk: AlipaySdk | null = null;

export function getAlipay(): AlipaySdk {
  if (!sdk) {
    const appId = process.env.ALIPAY_APP_ID;
    const privateKey = process.env.ALIPAY_PRIVATE_KEY;
    const alipayPublicKey = process.env.ALIPAY_ALIPAY_PUBLIC_KEY;
    const unfilled =
      !appId ||
      !privateKey ||
      !alipayPublicKey ||
      appId.startsWith("填入") ||
      privateKey.startsWith("填入") ||
      alipayPublicKey.startsWith("填入");
    if (unfilled) {
      throw new Error(
        "支付宝密钥未配置：请登录 open.alipay.com 沙箱环境，把 APPID、应用私钥、支付宝公钥填入 .env.local"
      );
    }
    // 兼容密钥工具两种导出：PKCS8 私钥开头带算法头（BgkqhkiG…），PKCS1 无
    const keyType: "PKCS1" | "PKCS8" = privateKey
      .slice(0, 60)
      .includes("BgkqhkiG9w0BAQEF")
      ? "PKCS8"
      : "PKCS1";
    sdk = new AlipaySdk({
      appId,
      privateKey,
      alipayPublicKey,
      gateway:
        process.env.ALIPAY_GATEWAY ??
        "https://openapi-sandbox.dl.alipaydev.com/gateway.do",
      keyType,
    });
  }
  return sdk;
}

export interface PayFormResult {
  outTradeNo: string;
  albumId: string;
  /** page.pay 返回的收银台：HTML 自动提交表单或跳转 URL */
  payForm: string;
}

/**
 * 创建 page.pay 收银台。
 * 支付结果以异步通知 + 主动查询为准，同步跳转不可信。
 */
export async function createPagePay(opts: {
  outTradeNo: string;
  totalAmount: string;
  subject: string;
  notifyUrl?: string;
  returnUrl?: string;
}): Promise<string> {
  const params: Record<string, unknown> = {
    bizContent: {
      out_trade_no: opts.outTradeNo,
      product_code: "FAST_INSTANT_TRADE_PAY",
      total_amount: opts.totalAmount,
      subject: opts.subject,
    },
  };
  const notifyUrl = opts.notifyUrl ?? process.env.ALIPAY_NOTIFY_URL;
  const returnUrl = opts.returnUrl ?? process.env.ALIPAY_RETURN_URL;
  if (notifyUrl) {
    params.notify_url = notifyUrl;
  }
  if (returnUrl) {
    params.return_url = returnUrl;
  }
  return getAlipay().pageExec("alipay.trade.page.pay", params);
}

export interface TradeQueryResult {
  tradeStatus: string;
  tradeNo: string | null;
}

/** 主动查询订单状态（轮询兜底）。交易不存在（未扫码）等业务失败时返回 null。 */
export async function queryTrade(
  outTradeNo: string
): Promise<TradeQueryResult | null> {
  const res = (await getAlipay().exec("alipay.trade.query", {
    bizContent: { out_trade_no: outTradeNo },
  })) as { code?: string; tradeStatus?: string; tradeNo?: string };
  if (res?.code !== "10000" || !res.tradeStatus) {
    return null;
  }
  return {
    tradeStatus: res.tradeStatus,
    tradeNo: res.tradeNo ?? null,
  };
}

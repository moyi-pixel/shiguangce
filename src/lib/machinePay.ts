import crypto from "crypto";
import { getAlipay } from "@/lib/alipay";

export function base64UrlEncode(str: string): string {
  return Buffer.from(str, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

export function base64UrlDecode(str: string): string {
  let padded = str.replace(/-/g, "+").replace(/_/g, "/");
  while (padded.length % 4) {
    padded += "=";
  }
  return Buffer.from(padded, "base64").toString("utf8");
}

export function normalizeAmount(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value ?? "").trim());
  if (!match) return null;
  return `${BigInt(match[1]).toString()}.${(match[2] || "").padEnd(2, "0")}`;
}

export function amountsEqual(left: unknown, right: unknown): boolean {
  const a = normalizeAmount(left);
  const b = normalizeAmount(right);
  return a !== null && b !== null && a === b;
}

export function formatISO8601WithTimezone(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const offset = -date.getTimezoneOffset();
  const offsetHours = pad(Math.floor(Math.abs(offset) / 60));
  const offsetMinutes = pad(Math.abs(offset) % 60);
  const sign = offset >= 0 ? "+" : "-";
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHours}:${offsetMinutes}`;
}

export function getMachinePayConfig() {
  const appId = (process.env.ALIPAY_APP_ID ?? "").trim();
  const privateKey = (process.env.ALIPAY_PRIVATE_KEY ?? "").trim();
  const gateway = (
    process.env.ALIPAY_GATEWAY ??
    "https://openapi-sandbox.dl.alipaydev.com/gateway.do"
  ).trim();
  const sellerId = (process.env.ALIPAY_SELLER_ID ?? "").trim();
  const serviceId = (
    process.env.ALIPAY_MACHINE_SERVICE_ID ?? "api_mock_service_id"
  ).trim();
  const price = normalizeAmount(process.env.ALIPAY_MACHINE_PRICE ?? "0.01") ?? "0.01";
  const sellerName = (process.env.ALIPAY_SELLER_NAME ?? "拾光册").trim();

  return {
    appId,
    privateKey,
    gateway,
    sellerId,
    serviceId,
    price,
    sellerName,
  };
}

export function isExactSandboxMode(): boolean {
  const cfg = getMachinePayConfig();
  return (
    cfg.gateway === "https://openapi-sandbox.dl.alipaydev.com/gateway.do" &&
    cfg.serviceId === "api_mock_service_id"
  );
}

/** 商家本地生成 Payment-Needed 账单 RSA2 签名（key 字典序拼接） */
export function generateSellerSignature(
  params: Record<string, string>,
  privateKeyBase64: string
): string {
  const signContent = Object.keys(params)
    .sort()
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  const stripped = privateKeyBase64
    .replace(/-----BEGIN[^-]+-----/g, "")
    .replace(/-----END[^-]+-----/g, "")
    .replace(/\s+/g, "");

  const isPkcs8 = stripped.slice(0, 60).includes("BgkqhkiG9w0BAQEF");
  const keyObj = crypto.createPrivateKey({
    key: Buffer.from(stripped, "base64"),
    format: "der",
    type: isPkcs8 ? "pkcs8" : "pkcs1",
  });

  return crypto
    .createSign("RSA-SHA256")
    .update(signContent, "utf8")
    .sign(keyObj, "base64");
}

export async function verifyAgentPayment(opts: {
  paymentProof: string;
  tradeNo: string;
  clientSession?: string;
}) {
  const bizContent: Record<string, string> = {
    payment_proof: opts.paymentProof,
    trade_no: opts.tradeNo,
  };
  if (opts.clientSession) {
    bizContent.client_session = opts.clientSession;
  }
  const res = (await getAlipay().exec("alipay.aipay.agent.payment.verify", {
    bizContent,
  })) as Record<string, unknown>;

  return (
    (res.alipay_aipay_agent_payment_verify_response as Record<string, unknown>) ||
    res
  );
}

export async function confirmAgentFulfillment(tradeNo: string): Promise<boolean> {
  if (!tradeNo) return false;
  try {
    const res = (await getAlipay().exec(
      "alipay.aipay.agent.fulfillment.confirm",
      {
        bizContent: { trade_no: tradeNo },
      }
    )) as Record<string, unknown>;
    const data =
      (res.alipay_aipay_agent_fulfillment_confirm_response as Record<
        string,
        unknown
      >) || res;
    return data.code === "10000" || data.code === 10000;
  } catch (err) {
    console.error("履约确认异常:", err);
    return false;
  }
}

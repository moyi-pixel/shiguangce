import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createMachineOrder,
  findMachineOrder,
  getAlbum,
  markMachineFulfilled,
  prepareMachineFulfillment,
  saveAlbumNovel,
} from "@/lib/db";
import {
  amountsEqual,
  base64UrlDecode,
  base64UrlEncode,
  confirmAgentFulfillment,
  formatISO8601WithTimezone,
  generateSellerSignature,
  getMachinePayConfig,
  isExactSandboxMode,
  normalizeAmount,
  verifyAgentPayment,
} from "@/lib/machinePay";
import {
  completeNovelRest,
  generateNovel,
  MOCK_NOVEL,
  NovelContent,
} from "@/lib/novel";
import { AlbumContent } from "@/lib/questions";

export const maxDuration = 60;

const RESOURCE_PATH = "/api/machine-pay/novel";
const GOODS_NAME = "拾光册番外小说按次生成";

async function create402Response(albumId: string) {
  const cfg = getMachinePayConfig();
  if (!cfg.appId || !cfg.privateKey || !cfg.sellerId) {
    return NextResponse.json(
      {
        error:
          "Machine Pay 环境变量未配置完整（需要 ALIPAY_APP_ID / ALIPAY_PRIVATE_KEY / ALIPAY_SELLER_ID）",
      },
      { status: 500 }
    );
  }

  const outTradeNo = `A2M_${Date.now()}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const amount = cfg.price;
  const currency = "CNY";
  const payBefore = formatISO8601WithTimezone(
    new Date(Date.now() + 30 * 60 * 1000)
  );

  const sellerSignature = generateSellerSignature(
    {
      amount,
      currency,
      goods_name: GOODS_NAME,
      out_trade_no: outTradeNo,
      pay_before: payBefore,
      resource_id: RESOURCE_PATH,
      seller_id: cfg.sellerId,
      service_id: cfg.serviceId,
    },
    cfg.privateKey
  );

  await createMachineOrder({
    outTradeNo,
    albumId,
    amount,
    currency,
    resourceId: RESOURCE_PATH,
    goodsName: GOODS_NAME,
    payBefore,
  });

  const paymentNeeded = {
    protocol: {
      out_trade_no: outTradeNo,
      amount,
      currency,
      resource_id: RESOURCE_PATH,
      pay_before: payBefore,
      seller_signature: sellerSignature,
      seller_sign_type: "RSA2",
      seller_unique_id: cfg.sellerId,
    },
    method: {
      seller_name: cfg.sellerName,
      seller_id: cfg.sellerId,
      seller_app_id: cfg.appId,
      goods_name: GOODS_NAME,
      seller_unique_id_key: "seller_id",
      service_id: cfg.serviceId,
    },
  };

  return NextResponse.json(
    {
      code: "Payment-Needed",
      message: "需要按量付费后获取完整番外小说",
      out_trade_no: outTradeNo,
      amount,
      currency,
      goods_name: GOODS_NAME,
      album_id: albumId,
    },
    {
      status: 402,
      headers: {
        "Payment-Needed": base64UrlEncode(JSON.stringify(paymentNeeded)),
        "Cache-Control": "no-store",
      },
    }
  );
}

async function generateFullNovelJson(albumId: string): Promise<string> {
  if (albumId === "demo-2026") {
    return JSON.stringify(MOCK_NOVEL);
  }
  const row = await getAlbum(albumId);
  if (!row || !row.content) {
    return JSON.stringify(MOCK_NOVEL);
  }
  const albumContent = JSON.parse(row.content) as AlbumContent;
  const cached = row.novel ? (JSON.parse(row.novel) as NovelContent) : null;
  const isMockCache =
    !!cached &&
    cached.title === MOCK_NOVEL.title &&
    cached.hook === MOCK_NOVEL.hook;

  let novel: NovelContent;
  if (cached && cached.v === 3 && !isMockCache) {
    novel = cached;
  } else {
    const res = await generateNovel(albumContent);
    novel = res.novel;
    if (res.source === "glm") {
      await saveAlbumNovel(albumId, JSON.stringify(novel));
    }
  }

  if (novel.chapters.some((c, i) => i >= 2 && !c.text)) {
    novel = await completeNovelRest(albumContent, novel);
    await saveAlbumNovel(albumId, JSON.stringify(novel));
  }

  return JSON.stringify(novel);
}

async function handleRequest(req: NextRequest) {
  let albumId = req.nextUrl.searchParams.get("albumId")?.trim() || "";
  if (!albumId && req.method === "POST") {
    const body = (await req.json().catch(() => ({}))) as { albumId?: unknown };
    if (typeof body.albumId === "string") {
      albumId = body.albumId.trim();
    }
  }
  if (!albumId) albumId = "demo-2026";

  const paymentProofHeader = req.headers.get("payment-proof")?.trim();
  if (!paymentProofHeader) {
    return create402Response(albumId);
  }

  let proofValue = "";
  let tradeNo = "";
  let clientSession: string | undefined;
  try {
    const parsed = JSON.parse(base64UrlDecode(paymentProofHeader)) as {
      protocol?: { payment_proof?: string; trade_no?: string };
      method?: { client_session?: string };
    };
    proofValue = parsed.protocol?.payment_proof?.trim() || "";
    tradeNo = parsed.protocol?.trade_no?.trim() || "";
    clientSession = parsed.method?.client_session?.trim() || undefined;
  } catch {
    return create402Response(albumId);
  }

  if (!proofValue || !tradeNo) {
    return create402Response(albumId);
  }

  const verifyData = await verifyAgentPayment({
    paymentProof: proofValue,
    tradeNo,
    clientSession,
  });

  if (verifyData.code !== "10000" && verifyData.code !== 10000) {
    return create402Response(albumId);
  }

  const returnedTradeNo = String(
    verifyData.trade_no || verifyData.tradeNo || ""
  );
  const verifyOutTradeNo = String(
    verifyData.out_trade_no || verifyData.outTradeNo || ""
  );
  const returnedAmount = verifyData.amount;
  const returnedResourceId = String(
    verifyData.resource_id || verifyData.resourceId || ""
  );
  const active = verifyData.active;

  const order = verifyOutTradeNo ? await findMachineOrder(verifyOutTradeNo) : null;
  const sandboxMode = isExactSandboxMode();
  const verifyTradeNo = returnedTradeNo || (sandboxMode ? tradeNo : "");
  const amountMissing =
    returnedAmount === undefined || returnedAmount === null || returnedAmount === "";
  const verifyAmount =
    amountMissing && sandboxMode && order ? order.amount : returnedAmount;
  const resourceIdVerified =
    returnedResourceId || (sandboxMode && order ? order.resource_id : "");

  if (
    active !== true ||
    !verifyTradeNo ||
    verifyTradeNo !== tradeNo ||
    !verifyOutTradeNo ||
    !resourceIdVerified
  ) {
    return create402Response(albumId);
  }

  const amountMatches = order && amountsEqual(order.amount, verifyAmount);
  const resourceMatches =
    order &&
    order.resource_id === resourceIdVerified &&
    resourceIdVerified === RESOURCE_PATH;
  const fulfillmentInProgress =
    order && ["PENDING_CONFIRM", "FULFILLED"].includes(order.fulfill_status);
  const orderUsable =
    order &&
    order.currency === "CNY" &&
    ["PENDING_PAYMENT", "PAID"].includes(order.order_status) &&
    ["UNFULFILLED", "PENDING_CONFIRM", "FULFILLED"].includes(
      order.fulfill_status
    ) &&
    (fulfillmentInProgress || Date.parse(order.pay_before) > Date.now());

  if (!amountMatches || !resourceMatches || !orderUsable) {
    return create402Response(albumId);
  }

  const fulfillment = await prepareMachineFulfillment({
    outTradeNo: verifyOutTradeNo,
    tradeNo: verifyTradeNo,
    expectedAmount: normalizeAmount(verifyAmount) || order.amount,
    expectedResourceId: resourceIdVerified,
    createResource: () => generateFullNovelJson(order.album_id),
  });

  if (fulfillment.state !== "FULFILLED") {
    const confirmed = await confirmAgentFulfillment(verifyTradeNo);
    if (!confirmed) {
      return NextResponse.json(
        {
          code: "FULFILLMENT_CONFIRM_FAILED",
          message: "资源已生成但履约确认失败，请使用同一 Payment-Proof 重试",
        },
        { status: 502 }
      );
    }
    await markMachineFulfilled(verifyOutTradeNo, verifyTradeNo);
  }

  return NextResponse.json(
    {
      resource_id: resourceIdVerified,
      album_id: order.album_id,
      novel: JSON.parse(fulfillment.serviceResult) as NovelContent,
      trade_no: verifyTradeNo,
      out_trade_no: verifyOutTradeNo,
      already_fulfilled: fulfillment.state === "FULFILLED",
      fulfillment_confirmed: true,
    },
    {
      headers: {
        "Payment-Validation": base64UrlEncode(
          JSON.stringify({
            trade_no: verifyTradeNo,
            out_trade_no: verifyOutTradeNo,
            validated: true,
            resource_id: resourceIdVerified,
          })
        ),
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function GET(req: NextRequest) {
  return handleRequest(req);
}

export async function POST(req: NextRequest) {
  return handleRequest(req);
}

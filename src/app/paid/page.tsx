import PaidClient from "./PaidClient";

// 落地页首屏依赖订单号（searchParams），允许该路由阻塞式渲染，关闭 instant 校验
export const instant = false;

export default async function PaidPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const raw = sp.out_trade_no;
  const outTradeNo = typeof raw === "string" && raw ? raw : null;
  return <PaidClient outTradeNo={outTradeNo} />;
}

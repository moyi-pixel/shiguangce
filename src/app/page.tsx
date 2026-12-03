"use client";

import { useCallback, useRef, useState } from "react";

type PayResponse = {
  outTradeNo: string;
  albumId: string;
  payForm: string;
};

export default function Home() {
  const [outTradeNo, setOutTradeNo] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("未开始");
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pollStatus = useCallback((no: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${no}`, { cache: "no-store" });
        const data = await res.json();
        setStatus(data.status);
        if (data.status === "paid" && timerRef.current) {
          clearInterval(timerRef.current);
        }
      } catch {
        // 网络抖动忽略，下一轮再查
      }
    }, 2000);
  }, []);

  async function startPay() {
    setError(null);
    setStatus("创建订单中…");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: "single" }),
      });
      const data = (await res.json()) as PayResponse & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "请求失败");
      setOutTradeNo(data.outTradeNo);
      setStatus("等待支付…");

      // page.pay 返回的是自动提交的表单 HTML 或收银台 URL
      const payForm: string = data.payForm;
      if (payForm.trimStart().startsWith("<")) {
        const w = window.open("", "_blank");
        if (!w) throw new Error("浏览器拦截了新窗口，请允许弹窗");
        w.document.write(payForm);
        w.document.close();
      } else {
        window.open(payForm, "_blank");
      }
      pollStatus(data.outTradeNo);
    } catch (err) {
      setStatus("失败");
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl bg-white p-10 shadow-sm dark:bg-zinc-900">
        <h1 className="text-2xl font-semibold tracking-tight">周年拾光册</h1>
        <p className="text-sm text-zinc-500">
          D1 支付链路测试页（沙箱环境，不产生真实扣款）
        </p>
        <button
          onClick={startPay}
          className="h-12 w-full rounded-full bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          disabled={status === "创建订单中…"}
        >
          发起测试支付 ¥1.90
        </button>
        <dl className="w-full space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-500">订单号</dt>
            <dd className="font-mono">{outTradeNo ?? "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">状态</dt>
            <dd
              className={
                status === "paid"
                  ? "font-medium text-green-600"
                  : "font-medium text-zinc-900 dark:text-zinc-100"
              }
            >
              {status}
            </dd>
          </div>
        </dl>
        {error && (
          <p className="w-full rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950">
            {error}
          </p>
        )}
        <p className="text-xs leading-5 text-zinc-400">
          本地无公网时异步通知收不到，页面每 2 秒轮询 alipay.trade.query 兜底确认。
        </p>
      </main>
    </div>
  );
}

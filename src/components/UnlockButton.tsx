"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type OrderResponse = {
  outTradeNo: string;
  payForm: string;
  error?: string;
};

const MAX_POLL_TICKS = 90; // 2s × 90 ≈ 3 分钟

/** 解锁按钮：创建订单 → 拉起收银台 → 轮询订单状态（支持手动确认与取消重试） */
export function UnlockButton({
  albumId,
  label = "解锁后续全部章节 ¥1.9",
}: {
  albumId: string;
  label?: string;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "creating" | "waiting">("idle");
  const [outTradeNo, setOutTradeNo] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [statusHint, setStatusHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ticksRef = useRef(0);

  const stopPolling = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopPolling();
  }, []);

  async function checkOrder(tradeNo: string): Promise<boolean> {
    const r = await fetch(`/api/orders/${tradeNo}`, { cache: "no-store" });
    if (!r.ok) return false;
    const d = (await r.json()) as { status?: string };
    if (d.status === "paid") {
      stopPolling();
      setPhase("idle");
      setStatusHint(null);
      router.refresh();
      return true;
    }
    return false;
  }

  async function handleManualCheck() {
    if (!outTradeNo || checking) return;
    setChecking(true);
    setStatusHint(null);
    try {
      const paid = await checkOrder(outTradeNo);
      if (!paid) {
        setStatusHint("暂未收到支付成功通知；如已完成付款请几秒后再试。");
      }
    } catch {
      setStatusHint("查询失败，请检查网络后重试。");
    } finally {
      setChecking(false);
    }
  }

  function handleCancelWaiting() {
    stopPolling();
    setPhase("idle");
    setOutTradeNo(null);
    setStatusHint(null);
    setError(null);
  }

  async function startPay() {
    setError(null);
    setStatusHint(null);
    setPhase("creating");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: "single", albumId }),
      });
      const data = (await res.json()) as OrderResponse;
      if (!res.ok) throw new Error(data.error ?? "下单失败，请稍后再试");

      if (data.payForm.trimStart().startsWith("<")) {
        const w = window.open("", "_blank");
        if (!w) throw new Error("浏览器拦截了新窗口，请允许弹窗后重试");
        w.document.write(data.payForm);
        w.document.close();
      } else {
        window.open(data.payForm, "_blank");
      }

      setOutTradeNo(data.outTradeNo);
      setPhase("waiting");
      ticksRef.current = 0;
      stopPolling();
      timerRef.current = setInterval(async () => {
        ticksRef.current += 1;
        try {
          await checkOrder(data.outTradeNo);
        } catch {
          // 网络抖动忽略，下一轮再查
        }
        if (ticksRef.current >= MAX_POLL_TICKS) {
          stopPolling();
          setStatusHint("等待超时，如已付款可点「我已支付，立即确认」或取消重付。");
        }
      }, 2000);
    } catch (err) {
      setPhase("idle");
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <button
        onClick={startPay}
        disabled={phase !== "idle"}
        className="h-13 w-full max-w-xs rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
      >
        {phase === "waiting"
          ? "等待支付完成…支付后自动解锁"
          : phase === "creating"
            ? "正在创建订单…"
            : label}
      </button>

      {phase === "waiting" && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleManualCheck}
            disabled={checking}
            className="rounded-full border border-orange-300 bg-white px-4 py-1.5 text-xs font-medium text-orange-700 transition hover:bg-orange-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-orange-300"
          >
            {checking ? "查询中…" : "我已支付，立即确认"}
          </button>
          <button
            type="button"
            onClick={handleCancelWaiting}
            className="rounded-full border border-zinc-200 px-4 py-1.5 text-xs text-zinc-500 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            取消 / 重新发起
          </button>
        </div>
      )}

      {error && (
        <p className="max-w-xs text-center text-xs text-red-500">{error}</p>
      )}
      {statusHint && (
        <p className="max-w-xs text-center text-xs leading-5 text-amber-600 dark:text-amber-400">
          {statusHint}
        </p>
      )}
      {phase === "waiting" && !statusHint && (
        <p className="max-w-xs text-center text-xs leading-5 text-zinc-400">
          支付结果以服务端确认为准，付款后本页会自动刷新。
        </p>
      )}
    </div>
  );
}

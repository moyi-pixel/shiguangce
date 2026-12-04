"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type OrderResponse = {
  outTradeNo: string;
  payForm: string;
  error?: string;
};

/** 解锁按钮：创建订单 → 拉起收银台 → 轮询订单状态 → 支付成功后刷新长卷去水印 */
export function UnlockButton({ albumId }: { albumId: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "creating" | "waiting">("idle");
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  async function startPay() {
    setError(null);
    setPhase("creating");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: "single", albumId }),
      });
      const data = (await res.json()) as OrderResponse;
      if (!res.ok) throw new Error(data.error ?? "下单失败，请稍后再试");

      // page.pay 返回自动提交的表单 HTML 或收银台 URL
      if (data.payForm.trimStart().startsWith("<")) {
        const w = window.open("", "_blank");
        if (!w) throw new Error("浏览器拦截了新窗口，请允许弹窗后重试");
        w.document.write(data.payForm);
        w.document.close();
      } else {
        window.open(data.payForm, "_blank");
      }

      setPhase("waiting");
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(async () => {
        try {
          const r = await fetch(`/api/orders/${data.outTradeNo}`, {
            cache: "no-store",
          });
          const d = await r.json();
          if (d.status === "paid" && timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            // 服务端重读 paid，长卷整体去水印
            router.refresh();
          }
        } catch {
          // 网络抖动忽略，下一轮再查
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
            : "解锁高清无水印版 ¥1.9"}
      </button>
      {error && (
        <p className="max-w-xs text-center text-xs text-red-500">{error}</p>
      )}
      {phase === "waiting" && (
        <p className="max-w-xs text-center text-xs leading-5 text-zinc-400">
          支付结果以服务端确认为准，支付后本页自动刷新。
        </p>
      )}
    </div>
  );
}

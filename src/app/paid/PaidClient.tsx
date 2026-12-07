"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type OrderInfo = { status: string; albumId: string | null; amount: string };

const MAX_TICKS = 150; // 2s × 150 ≈ 5 分钟，超过则提示手动刷新

export default function PaidClient({ outTradeNo }: { outTradeNo: string | null }) {
  const [info, setInfo] = useState<OrderInfo | null>(null);
  const [missing, setMissing] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const ticksRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!outTradeNo) return;
    let alive = true;
    const stop = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    const tick = async () => {
      try {
        const res = await fetch(`/api/orders/${outTradeNo}`, { cache: "no-store" });
        if (res.status === 404) {
          if (alive) setMissing(true);
          stop();
          return;
        }
        const data = (await res.json()) as OrderInfo;
        if (!alive) return;
        setInfo(data);
        if (data.status === "paid") stop();
      } catch {
        // 网络抖动忽略，下一轮再查
      }
      ticksRef.current += 1;
      if (alive && ticksRef.current >= MAX_TICKS && timerRef.current) {
        setTimedOut(true);
        stop();
      }
    };
    tick();
    timerRef.current = setInterval(tick, 2000);
    return () => {
      alive = false;
      stop();
    };
  }, [outTradeNo]);

  if (!outTradeNo || missing) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold tracking-tight">未找到订单</h1>
        <p className="text-center text-sm leading-6 text-zinc-500">
          链接里没有有效的订单号。如果你刚完成支付，请回到解锁入口重新发起。
        </p>
        <Link
          href="/"
          className="flex h-11 w-full items-center justify-center rounded-full border border-zinc-200 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          返回首页
        </Link>
      </Card>
    );
  }

  if (info?.status === "paid") {
    return (
      <Card>
        <h1 className="text-2xl font-semibold tracking-tight">支付成功</h1>
        <p className="font-mono text-xs text-zinc-400">
          {outTradeNo} · ¥{info.amount}
        </p>
        <p className="text-center text-sm leading-6 text-zinc-500">
          高清版拾光册已解锁：无水印导出与番外小说均已开启。
        </p>
        {info.albumId && (
          <Link
            href={`/album/${info.albumId}`}
            className="flex h-12 w-full items-center justify-center rounded-full bg-blue-600 text-sm text-white transition-colors hover:bg-blue-700"
          >
            查看我的拾光册
          </Link>
        )}
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          返回首页
        </Link>
      </Card>
    );
  }

  return (
    <Card>
      <h1 className="text-2xl font-semibold tracking-tight">
        {timedOut ? "支付确认超时" : "正在确认支付结果"}
      </h1>
      {!timedOut && (
        <div className="h-1 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
        </div>
      )}
      <p className="text-center text-sm leading-6 text-zinc-500">
        {timedOut
          ? "等待较久仍未确认。如果已扣款，解锁会在确认后自动生效；刷新本页可重试。"
          : "同步跳转仅作体验，解锁状态以服务端确认为准。"}
      </p>
      <button
        onClick={() => window.location.reload()}
        className="flex h-11 w-full items-center justify-center rounded-full border border-zinc-200 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        刷新重试
      </button>
    </Card>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-zinc-50 px-6 py-16 dark:bg-black">
      <main className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-white p-10 shadow-sm dark:bg-zinc-900">
        {children}
      </main>
    </div>
  );
}

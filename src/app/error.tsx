"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("页面异常:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#090d1b] via-[#111b36] to-[#1a183b] p-6 text-center text-white">
      <main className="relative z-10 w-full max-w-md space-y-6 rounded-3xl border border-white/15 bg-slate-900/75 p-8 backdrop-blur-xl">
        <p className="font-mono text-xs tracking-[0.3em] text-amber-300">
          暂时遇到一点小波折
        </p>
        <h1 className="font-serif text-2xl font-bold">页面加载中断了</h1>
        <p className="text-sm leading-7 text-slate-300">
          别担心，你的相册数据不会丢失。点击下方按钮重试一次即可。
        </p>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={reset}
            className="flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-110"
          >
            重新加载
          </button>
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-medium text-white transition hover:bg-white/20"
          >
            返回首页
          </Link>
        </div>
      </main>
    </div>
  );
}

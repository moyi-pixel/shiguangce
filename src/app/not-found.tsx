import Link from "next/link";
import { StarfieldParticles } from "@/components/StarfieldParticles";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#090d1b] via-[#111b36] to-[#1a183b] p-6 text-center text-white">
      <StarfieldParticles id="notfound-stars" />
      <main className="relative z-10 w-full max-w-md space-y-6 rounded-3xl border border-white/15 bg-slate-900/65 p-8 backdrop-blur-xl">
        <p className="font-mono text-xs tracking-[0.35em] text-amber-300">
          404 · 页面走丢了
        </p>
        <h1 className="font-serif text-3xl font-bold tracking-tight">
          这页回忆还没写下
        </h1>
        <p className="text-sm leading-7 text-slate-300">
          你访问的拾光册地址可能已失效，或者链接拼写有误。你可以先看看官方示例，或回到首页重新开启。
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/album/demo-2026"
            className="flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-110"
          >
            查看示例拾光册
          </Link>
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-medium text-white transition hover:bg-white/20"
          >
            回到首页
          </Link>
        </div>
      </main>
    </div>
  );
}

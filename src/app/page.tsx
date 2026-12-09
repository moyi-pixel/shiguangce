import Link from "next/link";
import { StarfieldParticles } from "@/components/StarfieldParticles";
import { DemoLinkButton } from "@/components/DemoLinkButton";

export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#090d1b] via-[#101936] to-[#1a183b] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8">
      {/* 统一夜空山丘底图 + 渐变兜底（无 fixed background，兼容 iOS Safari） */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden print:hidden"
      >
        <img
          src="/scenes/night-hills.webp"
          alt=""
          className="h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090d1b]/55 via-[#0f172a]/35 to-[#090d1b]/80" />
      </div>

      {/* tsParticles 全站夜空星点粒子（z-index 低于内容，移动端粒子减半） */}
      <StarfieldParticles id="home-starfield" tint="night" />

      <main className="relative z-10 w-full max-w-md space-y-8 rounded-3xl border border-amber-200/20 bg-slate-900/65 p-7 text-center text-white shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-10">
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-[0.35em] text-amber-300">
            普通人的周年拾光册
          </p>
          <h1 className="font-serif text-4xl font-bold tracking-tight text-amber-50">
            周年拾光册
          </h1>
          <p className="mx-auto max-w-sm text-sm leading-7 text-slate-200/90">
            回答 6 个小问题，AI 把你的这一年
            <br />
            写成一本会发光的回忆册
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <Link
            href="/interview"
            className="flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-110"
          >
            开始我的拾光册
          </Link>
          <DemoLinkButton
            href="/album/demo-2026"
            label="先看一份示例拾光册"
            className="flex h-11 items-center justify-center rounded-full border border-amber-200/25 bg-white/10 text-sm font-medium text-amber-100 transition hover:bg-white/15"
          />
          {process.env.NODE_ENV !== "production" && (
            <Link
              href="/dev/pay"
              className="mt-1 text-center text-xs text-slate-400 hover:text-slate-200"
            >
              支付链路测试（沙箱，开发用）
            </Link>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400">
          回答内容仅用于生成相册；相册链接可公开访问，请勿填写敏感信息。
        </p>
      </main>
    </div>
  );
}

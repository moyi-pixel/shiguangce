import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-8 text-white">
      {/* 实景自然湖泊背景 + 适度虚化 + 柔暗遮罩保证文字清晰 */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 scale-105 bg-cover bg-center blur-[5px]"
        style={{ backgroundImage: "url('/scenes/bg-lake.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-b from-slate-950/45 via-slate-950/55 to-slate-950/75"
      />

      <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/15 bg-black/30 p-8 text-center shadow-2xl backdrop-blur-md sm:p-10">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.35em] text-amber-300/90">
            普通人的周年拾光册
          </p>
          <h1 className="font-serif text-4xl font-bold tracking-tight text-white drop-shadow">
            周年拾光册
          </h1>
          <p className="mx-auto max-w-sm text-sm leading-7 text-zinc-200/90">
            回答 6 个小问题，AI 把你的这一年
            <br />
            写成一本会发光的回忆册
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <Link
            href="/interview"
            className="flex h-12 items-center justify-center rounded-full bg-orange-600 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition-colors hover:bg-orange-500"
          >
            开始我的拾光册
          </Link>
          <Link
            href="/demo"
            className="flex h-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            先看一份示例拾光册
          </Link>
          {process.env.NODE_ENV !== "production" && (
            <Link
              href="/dev/pay"
              className="mt-1 text-center text-xs text-zinc-300/70 hover:text-white"
            >
              支付链路测试（沙箱，开发用）
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

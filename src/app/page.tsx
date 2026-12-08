import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-6 sm:p-10">
      {/* 远景：通透碧蓝湖景实图，仅轻微景深虚化，保留原本的色彩与水木倒影 */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 scale-105 bg-cover bg-center blur-[2px]"
        style={{ backgroundImage: "url('/scenes/bg-lake.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-b from-cyan-950/10 via-transparent to-teal-950/25"
      />

      {/* 中景：暖象牙白毛玻璃卡片，与冷色碧蓝湖水形成冷暖撞色层次 */}
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-white/80 bg-[#fffdf8]/84 p-8 text-center shadow-[0_28px_70px_-15px_rgba(13,148,136,0.3)] backdrop-blur-xl sm:p-10">
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-[0.35em] text-teal-700">
            普通人的周年拾光册
          </p>
          <h1 className="font-serif text-4xl font-bold tracking-tight text-stone-800">
            周年拾光册
          </h1>
          <p className="mx-auto max-w-sm text-sm leading-7 text-stone-600">
            回答 6 个小问题，AI 把你的这一年
            <br />
            写成一本会发光的回忆册
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <Link
            href="/interview"
            className="flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105"
          >
            开始我的拾光册
          </Link>
          <Link
            href="/demo"
            className="flex h-11 items-center justify-center rounded-full border border-teal-700/20 bg-teal-50/70 text-sm font-medium text-teal-800 transition-colors hover:bg-teal-100/80"
          >
            先看一份示例拾光册
          </Link>
          {process.env.NODE_ENV !== "production" && (
            <Link
              href="/dev/pay"
              className="mt-1 text-center text-xs text-stone-400 hover:text-stone-600"
            >
              支付链路测试（沙箱，开发用）
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

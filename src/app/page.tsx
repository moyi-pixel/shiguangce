import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10 bg-gradient-to-b from-orange-50 to-white p-8 dark:from-zinc-900 dark:to-black">
      <div className="space-y-3 text-center">
        <p className="text-xs tracking-[0.3em] text-orange-500">
          普通人的周年拾光册
        </p>
        <h1 className="text-4xl font-bold tracking-tight">周年拾光册</h1>
        <p className="mx-auto max-w-sm leading-7 text-zinc-500">
          回答 6 个小问题，AI 把你的这一年
          <br />
          写成一本会发光的回忆册
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link
          href="/interview"
          className="flex h-12 items-center justify-center rounded-full bg-orange-600 text-white transition-colors hover:bg-orange-700"
        >
          开始我的拾光册
        </Link>
        <Link
          href="/demo"
          className="flex h-11 items-center justify-center rounded-full border border-orange-200 bg-white/80 text-sm text-orange-700 transition-colors hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-orange-300 dark:hover:bg-zinc-800"
        >
          先看一份示例拾光册
        </Link>
        {process.env.NODE_ENV !== "production" && (
          <Link
            href="/dev/pay"
            className="mt-2 text-center text-xs text-zinc-400 hover:text-zinc-600"
          >
            支付链路测试（沙箱，开发用）
          </Link>
        )}
      </div>
    </div>
  );
}

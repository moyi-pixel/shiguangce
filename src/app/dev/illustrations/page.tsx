import { SCENE_ART } from "@/components/illustrations";

export default function IllustrationsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 p-8 dark:bg-zinc-950">
      <h1 className="mb-1 text-2xl font-bold tracking-tight">场景插画库 · 样稿</h1>
      <p className="mb-8 text-sm text-zinc-500">
        14 套 · AI 生成位图打底 + SVG 滤镜/粒子动效层。成品页按「主题风格 + 情绪曲线」自动匹配。
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        {SCENE_ART.map((s) => (
          <figure
            key={s.id}
            className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200/60 dark:bg-zinc-900 dark:ring-zinc-800"
          >
            <s.Component />
            <figcaption className="flex items-baseline justify-between px-4 py-3">
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                {s.label}
              </span>
              <span className="font-mono text-xs text-orange-500">{s.mood}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

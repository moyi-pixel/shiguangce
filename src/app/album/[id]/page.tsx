import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlbum } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { getSceneArt, pickSceneIds } from "@/components/illustrations";
import ExportAlbumButton from "@/components/ExportAlbumButton";
import { getAlbumTheme } from "@/lib/themes";
import { resolveAvailableScenes, resolveSceneId } from "@/lib/sceneFiles";
import { NovelPrefetch } from "@/components/NovelPrefetch";

// 每本拾光册按请求实时读库，不做静态预渲染
export const instant = false;

/** 情绪曲线：手绘感折线 + 节点爱心，呼应每一章的情绪值 */
function CurveChart({ curve }: { curve: number[] }) {
  const W = 600;
  const H = 150;
  const padL = 34;
  const padR = 34;
  const padT = 26;
  const padB = 34;
  const n = curve.length;
  const xs = curve.map((_, i) => padL + ((W - padL - padR) * i) / Math.max(n - 1, 1));
  const ys = curve.map((v) => padT + (1 - (v - 1) / 9) * (H - padT - padB));
  const line = xs
    .map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${ys[i].toFixed(1)}`)
    .join(" ");
  const area = `${line} L${xs[n - 1].toFixed(1)} ${H - padB} L${xs[0].toFixed(1)} ${H - padB} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block w-full"
      role="img"
      aria-label="这一年情绪起伏曲线"
    >
      <defs>
        <linearGradient id="curve-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#curve-fill)" />
      <path
        d={line}
        fill="none"
        stroke="#f97316"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {curve.map((v, i) => (
        <g key={i}>
          <circle cx={xs[i]} cy={ys[i]} r="4.5" fill="#fff" stroke="#f97316" strokeWidth="2.5" />
          <text
            x={xs[i]}
            y={ys[i] - 11}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#ea580c"
          >
            {"♥".repeat(Math.max(1, Math.round(v / 2)))}
          </text>
          <text
            x={xs[i]}
            y={H - 12}
            textAnchor="middle"
            fontSize="12"
            fill="#a1a1aa"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await getAlbum(id);
  if (!row || !row.content) notFound();

  const content = JSON.parse(row.content) as AlbumContent;
  const paid = !!row.paid;
  const theme = getAlbumTheme(row.style);

  // 长卷场景匹配：按主题图池与情绪曲线挑画（未放新图时自动回退现有图池）
  const heroId = resolveSceneId(theme.heroScene, "night-hills");
  const finaleId = resolveSceneId(theme.finaleScene, "fireworks");
  const availablePool = resolveAvailableScenes(theme.scenePool);
  const sceneIds = pickSceneIds(content.curve, heroId, availablePool);
  const heroArt = getSceneArt(heroId);
  const finaleArt = getSceneArt(finaleId);

  return (
    <div className={`flex flex-1 flex-col items-center ${theme.pageBgClass}`}>
      <NovelPrefetch albumId={id} />
      <main className="w-full max-w-lg space-y-12 p-5 pb-10 print:max-w-2xl print:space-y-8 print:py-4">
        {/* 开场封面，白字压图（全部高清公开，不打水印） */}
        <header className="relative -mx-5 overflow-hidden rounded-b-3xl print:mx-0 print:rounded-3xl">
          {heroArt && <heroArt.Component />}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-10 text-center">
            <p className="text-[10px] tracking-[0.4em] text-white/75">
              周 年 拾 光 册 · {theme.name}
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
              {content.title}
            </h1>
            <p className="mt-2 text-sm text-white/85 drop-shadow">
              {content.subtitle}
            </p>
            <p className="mt-6 animate-bounce text-lg text-white/70 print:hidden">↓</p>
          </div>
        </header>

        {/* 长卷章节：一景一画一段话 */}
        <section className="space-y-14">
          {content.scenes.map((s, i) => {
            const art = getSceneArt(sceneIds[i] ?? "city-night");
            const hearts = "♥".repeat(Math.max(1, Math.round(content.curve[i] / 2)));
            return (
              <article key={i} className="space-y-4">
                <div className="relative overflow-hidden rounded-3xl shadow-md shadow-orange-900/5 ring-1 ring-orange-100/70 dark:ring-zinc-800">
                  {art && <art.Component />}
                </div>
                <div className="space-y-1.5 px-1">
                  <div className="flex items-baseline justify-between">
                    <span className={`font-mono text-xs tracking-wider ${theme.accentTextClass}`}>
                      第 {i + 1} 章 · {s.month}
                    </span>
                    <span className="text-xs text-rose-400">{hearts}</span>
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {s.title}
                  </h2>
                  <p className="leading-8 text-zinc-600 dark:text-zinc-300">
                    {s.text}
                  </p>
                </div>
              </article>
            );
          })}
        </section>

        {/* 情绪曲线总览 */}
        <section className="space-y-3">
          <h2 className="text-center text-sm font-medium tracking-widest text-zinc-400">
            这 一 年 的 情 绪 起 伏
          </h2>
          <div className="rounded-3xl bg-white/80 p-5 shadow-sm ring-1 ring-orange-100/60 dark:bg-zinc-900/80 dark:ring-zinc-800">
            <CurveChart curve={content.curve} />
          </div>
        </section>

        {/* 压轴：烟火打底的年度人格卡 */}
        <section className="relative overflow-hidden rounded-3xl shadow-lg shadow-orange-900/10">
          {finaleArt && <finaleArt.Component />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/35 to-black/15" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-5xl drop-shadow">{content.tag.emoji}</p>
            <p className="mt-4 text-2xl font-bold text-white drop-shadow">
              这一年，你是{content.tag.name}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-7 text-white/85">
              {content.tag.blurb}
            </p>
          </div>
        </section>

        {/* 结尾主动作：生成番外小说（新开页） + 导出纪念册 */}
        <footer className="space-y-5 pb-8 text-center print:hidden">
          <div className={`space-y-4 rounded-3xl border bg-white/80 p-6 shadow-sm dark:bg-zinc-900/75 ${theme.cardBorderClass}`}>
            <p className="text-xs tracking-[0.25em] text-orange-500">
              下 一 站 · 番 外 小 说
            </p>
            <p className="text-base font-semibold">
              想把这一年写成以你为主角的小说吗？
            </p>
            <p className="text-xs leading-6 text-zinc-500">
              AI 将把你的经历重构成连载短篇，在夜空下铺满你的故事
            </p>
            <Link
              href={`/album/${id}/novel`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 rounded-full text-sm font-semibold text-white shadow-md transition hover:brightness-110 ${theme.buttonBgClass}`}
            >
              <span>✨ 生成我的年度番外小说</span>
              <span>→</span>
            </Link>
          </div>
          <ExportAlbumButton />
          <Link
            href="/"
            className="inline-block text-xs text-zinc-400 hover:text-zinc-600"
          >
            ← 回到首页
          </Link>
        </footer>
      </main>
    </div>
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { getSceneArt, pickSceneIds } from "@/components/illustrations";
import { PreviewChip, Watermark } from "@/components/Watermark";
import { UnlockButton } from "@/components/UnlockButton";
import ExportAlbumButton from "@/components/ExportAlbumButton";
import { getAlbumTheme } from "@/lib/themes";
import { resolveAvailableScenes, resolveSceneId } from "@/lib/sceneFiles";

// 每本拾光册按请求实时读库，不做静态预渲染
export const instant = false;

interface AlbumRow {
  content: string;
  style: string | null;
  paid: number;
}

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
  const row = getDb()
    .prepare("SELECT content, style, paid FROM albums WHERE id = ?")
    .get(id) as AlbumRow | undefined;
  if (!row) notFound();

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
      <main className="w-full max-w-lg space-y-12 p-5 pb-10 print:max-w-2xl print:space-y-8 print:py-4">
        {/* 开场封面，白字压图 */}
        <header className="relative -mx-5 overflow-hidden rounded-b-3xl print:mx-0 print:rounded-3xl">
          {heroArt && <heroArt.Component />}
          {!paid && <Watermark />}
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
                  {!paid && (
                    <>
                      <Watermark />
                      <PreviewChip />
                    </>
                  )}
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
          {!paid && (
            <>
              <Watermark />
              <PreviewChip />
            </>
          )}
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

        {/* 番外小说入口 */}
        <Link
          href={`/album/${id}/novel`}
          className={`block rounded-3xl border bg-white/70 p-5 transition hover:border-orange-400 hover:shadow-md dark:bg-zinc-900/70 print:hidden ${theme.cardBorderClass}`}
        >
          <div className="flex items-center gap-4">
            <span className="text-3xl">📖</span>
            <div className="flex-1">
              <p className="text-sm font-semibold">
                番外 · 把你的一年写成小说
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                AI 网文作者已就位，主角是你，免费读第一章 →
              </p>
            </div>
          </div>
        </Link>

        {/* 付费墙 */}
        <footer className="space-y-6 pb-8 text-center print:hidden">
          {paid ? (
            <div className="space-y-3 rounded-3xl border border-emerald-200/70 bg-white/80 p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                已解锁高清无水印版
              </p>
              <ExportAlbumButton />
            </div>
          ) : (
            <div className="space-y-4 rounded-3xl border border-orange-200/70 bg-white/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
              <p className="text-base font-semibold">喜欢这份年度总结吗？</p>
              <p className="text-xs leading-6 text-zinc-500">
                预览版带水印 · 一次性 ¥1.9 解锁高清无水印长卷
                <br />+ 完整番外小说 + 纪念册 PDF 导出
              </p>
              <UnlockButton albumId={id} />
            </div>
          )}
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

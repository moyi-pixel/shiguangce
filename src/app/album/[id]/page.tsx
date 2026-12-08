import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlbum } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { getSceneArt, pickSceneIds } from "@/components/illustrations";
import ExportAlbumButton from "@/components/ExportAlbumButton";
import { getAlbumTheme } from "@/lib/themes";
import {
  resolveAvailableScenes,
  resolveSceneId,
  resolveScenePublicUrl,
} from "@/lib/sceneFiles";
import { NovelPrefetch } from "@/components/NovelPrefetch";

// 每本拾光册按请求实时读库，不做静态预渲染
export const instant = false;

/** 情绪曲线：手绘感折线 + 节点爱心，呼应每一章的情绪值 */
function CurveChart({
  curve,
  dark,
}: {
  curve: number[];
  dark: boolean;
}) {
  const W = 600;
  const H = 150;
  const padL = 34;
  const padR = 34;
  const padT = 26;
  const padB = 34;
  const n = curve.length;
  const pts = curve.map((v, i) => ({
    x: n === 1 ? W / 2 : padL + (i / (n - 1)) * (W - padL - padR),
    y: padT + ((10 - v) / 9) * (H - padT - padB),
    v,
  }));
  const d = pts
    .map((p, i) => {
      if (i === 0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      const prev = pts[i - 1];
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      return `C${cx},${prev.y.toFixed(1)} ${cx},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="这一年情绪起伏曲线"
    >
      <defs>
        <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${d} L${pts[pts.length - 1].x.toFixed(1)},${H - padB} L${pts[0].x.toFixed(1)},${H - padB} Z`}
        fill="url(#curveFill)"
      />
      <path
        d={d}
        fill="none"
        stroke="#f97316"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {pts.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r="5"
            fill={dark ? "#18181b" : "#fff"}
            stroke="#f97316"
            strokeWidth="2.5"
          />
          <text
            x={p.x}
            y={p.y - 10}
            textAnchor="middle"
            fontSize="11"
            fill="#fb923c"
          >
            ♥
          </text>
          <text
            x={p.x}
            y={H - 12}
            textAnchor="middle"
            fontSize="11"
            fill="#a1a1aa"
          >
            第{i + 1}章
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
  const theme = getAlbumTheme(row.style);

  // 长卷场景匹配：按主题图池与情绪曲线挑画（未放新图时自动回退现有图池）
  const heroId = resolveSceneId(theme.heroScene, "night-hills");
  const finaleId = resolveSceneId(theme.finaleScene, "fireworks");
  const heroBackdropUrl = resolveScenePublicUrl(heroId);
  const availablePool = resolveAvailableScenes(theme.scenePool);
  const sceneIds = pickSceneIds(content.curve, heroId, availablePool);
  const heroArt = getSceneArt(heroId);
  const finaleArt = getSceneArt(finaleId);

  return (
    <div className={`relative flex flex-1 flex-col items-center overflow-x-hidden ${theme.pageBgClass}`}>
      <NovelPrefetch albumId={id} />

      {/* 氛围全屏投影背景：取封面图极淡高斯模糊铺满左右两侧，彻底告别宽屏大白边 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 scale-110 bg-cover bg-center opacity-45 blur-3xl print:hidden"
        style={{ backgroundImage: `url('${heroBackdropUrl}')` }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 print:hidden ${theme.backdropOverlayClass}`}
      />

      <main className="w-full max-w-xl space-y-14 px-5 pb-12 pt-5 print:max-w-2xl print:space-y-8 print:py-4">
        {/* 开场封面：带影集装帧阴影与质感 */}
        <header className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/25 ring-1 ring-white/15 print:shadow-none">
          {heroArt && <heroArt.Component />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-9 text-center">
            <p className="text-[10px] tracking-[0.42em] text-white/80">
              周 年 拾 光 册 · {theme.name}
            </p>
            <h1 className="mt-2.5 text-3xl font-bold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
              {content.title}
            </h1>
            <p className="mt-2 text-sm text-white/85 drop-shadow">
              {content.subtitle}
            </p>
            <p className="mt-5 animate-bounce text-lg text-white/70 print:hidden">
              ↓
            </p>
          </div>
        </header>

        {/* 长卷时间轴章节：相框错落微倾 + 左侧时间轴纵线 + 杂志质感文字卡 */}
        <section className={`relative space-y-14 border-l-2 border-dashed pl-6 sm:pl-8 ${theme.timelineLineClass}`}>
          {content.scenes.map((s, i) => {
            const art = getSceneArt(sceneIds[i] ?? "city-night");
            const score = content.curve[i] ?? 6;
            const hearts = "♥".repeat(Math.max(1, Math.round(score / 2)));
            const tiltClass =
              i % 2 === 0
                ? "-rotate-[0.8deg] hover:rotate-0"
                : "rotate-[0.8deg] hover:rotate-0";

            return (
              <article key={i} className="relative space-y-4">
                {/* 时间轴发光节点 */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[31px] top-6 h-3 w-3 rounded-full sm:-left-[39px] ${theme.timelineDotClass}`}
                />

                {/* 主题相框（拍立得 / 胶片 / 暗金画框） */}
                <div
                  className={`overflow-hidden transition-transform duration-500 print:rotate-0 print:shadow-none ${theme.frameClass} ${tiltClass}`}
                >
                  <div className="overflow-hidden rounded-lg">
                    {art && <art.Component />}
                  </div>
                  {theme.id === "daylight" && (
                    <div className="flex items-center justify-between px-1 pt-2.5 font-mono text-[11px] text-stone-400">
                      <span>#{String(i + 1).padStart(2, "0")} · {s.month}</span>
                      <span>{s.title}</span>
                    </div>
                  )}
                </div>

                {/* 杂志感磨砂文字卡 */}
                <div className={`space-y-2 ${theme.captionCardClass}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-xs font-medium tracking-wider ${theme.accentTextClass}`}>
                      第 {i + 1} 章 · {s.month}
                    </span>
                    <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] text-rose-400">
                      {hearts} {score}/10
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {s.title}
                  </h2>
                  <p className={`text-[15px] leading-7 ${theme.isDarkCanvas ? "text-zinc-300 print:text-zinc-700" : "text-zinc-600"}`}>
                    <span className={`mr-1 font-serif text-lg leading-none ${theme.accentTextClass}`}>
                      “
                    </span>
                    {s.text}
                  </p>
                </div>
              </article>
            );
          })}
        </section>

        {/* 情绪曲线总览 */}
        <section className="space-y-3">
          <h2 className="text-center text-xs font-medium tracking-[0.35em] opacity-60">
            这 一 年 的 情 绪 起 伏
          </h2>
          <div className={theme.captionCardClass}>
            <CurveChart curve={content.curve} dark={theme.isDarkCanvas} />
          </div>
        </section>

        {/* 压轴：烟火/天灯打底的年度人格卡 */}
        <section className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/30 ring-1 ring-white/15">
          {finaleArt && <finaleArt.Component />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/15" />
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
          <div className={`space-y-4 rounded-3xl border p-6 shadow-sm ${theme.captionCardClass} ${theme.cardBorderClass}`}>
            <p className={`text-xs tracking-[0.25em] ${theme.accentTextClass}`}>
              下 一 站 · 番 外 小 说
            </p>
            <p className="text-base font-semibold">
              想把这一年写成以你为主角的小说吗？
            </p>
            <p className="text-xs leading-6 opacity-70">
              AI 已在后台把你的故事铺开在夜空下，点击即可开启阅读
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
            className="inline-block text-xs opacity-60 transition hover:opacity-100"
          >
            ← 回到首页
          </Link>
        </footer>
      </main>
    </div>
  );
}

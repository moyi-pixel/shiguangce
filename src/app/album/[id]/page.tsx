import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlbum } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { getSceneArt, pickSceneIds } from "@/components/illustrations";
import ExportAlbumButton from "@/components/ExportAlbumButton";
import { getAlbumTheme } from "@/lib/themes";
import { resolveAvailableScenes, resolveSceneId } from "@/lib/sceneFiles";
import { NovelPrefetch } from "@/components/NovelPrefetch";
import {
  RevealSection,
  ScrollProgressBar,
} from "@/components/AlbumScrollMotion";
import { WaterRippleBackdrop } from "@/components/WaterRippleBackdrop";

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
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.3" />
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

  const heroId = resolveSceneId(theme.heroScene, "night-hills");
  const finaleId = resolveSceneId(theme.finaleScene, "fireworks");
  const availablePool = resolveAvailableScenes(theme.scenePool);
  const sceneIds = pickSceneIds(content.curve, heroId, availablePool);
  const heroArt = getSceneArt(heroId);
  const finaleArt = getSceneArt(finaleId);

  return (
    <div
      className={`relative flex flex-1 flex-col items-center ${theme.textPrimaryClass}`}
    >
      <ScrollProgressBar barClass={theme.progressBarClass} />
      <NovelPrefetch albumId={id} />

      <WaterRippleBackdrop
        imageUrl={theme.backdropImage}
        tintClass={theme.backdropTintClass}
        enableRipple={theme.id === "daylight" || theme.id === "night"}
        brighten={theme.id === "daylight"}
      />

      <main
        className={`w-full max-w-5xl space-y-14 rounded-[28px] border px-5 py-8 shadow-[0_24px_80px_rgba(8,38,46,0.28)] backdrop-blur-md sm:space-y-20 sm:px-10 sm:py-12 print:max-w-3xl print:space-y-10 print:rounded-none print:border-0 print:p-4 print:shadow-none ${
          theme.isDarkCanvas
            ? "border-white/15 bg-[#141A29]/90"
            : "border-white/80 bg-[#F4EFE4]/92"
        }`}
      >
        {/* 开场大明信片封面 */}
        <header
          className={`relative rounded-xl p-2.5 shadow-[0_12px_32px_rgba(24,20,14,0.14)] sm:p-3.5 ${
            theme.isDarkCanvas
              ? "border border-white/10 bg-[#1D2436]"
              : "border border-[#E7DFCF] bg-[#FDFBF7]"
          }`}
        >
          <div className={`relative overflow-hidden rounded-lg ${theme.frameClass}`}>
            {heroArt && <heroArt.Component />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-8 text-center sm:pb-12">
              <p className="text-[11px] tracking-[0.45em] text-white/75">
                周 年 拾 光 册 · {theme.name}
              </p>
              <h1 className="mt-3 font-serif text-3xl font-bold leading-snug text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-4xl">
                {content.title}
              </h1>
              <p className="mt-2.5 text-sm text-white/85 drop-shadow sm:text-base">
                {content.subtitle}
              </p>
            </div>
          </div>
        </header>

        {/* 手账纸面上的错落明信片拼贴排版 */}
        <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-x-8 md:gap-y-12">
          {content.scenes.map((s, i) => {
            const art = getSceneArt(sceneIds[i] ?? "city-night");
            const slots = [
              {
                col: "md:col-span-6",
                offset: "md:mt-0",
                tilt: "md:-rotate-[2deg]",
                tapePos: "-top-2.5 left-1/2 -translate-x-1/2 -rotate-2",
                tapeBg: "bg-amber-200/80",
              },
              {
                col: "md:col-span-6",
                offset: "md:mt-10",
                tilt: "md:rotate-[1.8deg]",
                tapePos: "-top-2.5 right-8 rotate-6",
                tapeBg: "bg-emerald-200/80",
              },
              {
                col: "md:col-span-7",
                offset: "md:-mt-2",
                tilt: "md:rotate-[1.4deg]",
                tapePos: "-top-2.5 left-10 -rotate-6",
                tapeBg: "bg-sky-200/80",
              },
              {
                col: "md:col-span-5",
                offset: "md:mt-8",
                tilt: "md:-rotate-[2.4deg]",
                tapePos: "-top-2.5 left-1/2 -translate-x-1/2 rotate-2",
                tapeBg: "bg-rose-200/80",
              },
              {
                col: "md:col-span-5",
                offset: "md:mt-2",
                tilt: "md:-rotate-[1.6deg]",
                tapePos: "-top-2.5 right-10 rotate-3",
                tapeBg: "bg-teal-200/80",
              },
              {
                col: "md:col-span-7",
                offset: "md:mt-10",
                tilt: "md:rotate-[2.1deg]",
                tapePos: "-top-2.5 left-1/2 -translate-x-1/2 -rotate-1",
                tapeBg: "bg-orange-200/80",
              },
            ];
            const slot = slots[i % slots.length];

            return (
              <RevealSection
                key={i}
                className={`${slot.col} ${slot.offset}`}
              >
                <article
                  className={`group relative rounded-[6px] p-3 pb-5 transition-all duration-300 hover:z-20 hover:-translate-y-1.5 hover:rotate-0 print:rotate-0 print:shadow-none ${slot.tilt} ${
                    theme.isDarkCanvas
                      ? "border border-white/15 bg-[#1D2436] shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                      : "border border-[#E6DEC8] bg-[#FDFBF7] shadow-[0_12px_30px_rgba(32,26,18,0.13),0_2px_6px_rgba(32,26,18,0.06)]"
                  }`}
                >
                  {/* 纸胶带装饰 */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-10 h-5 w-16 rounded-[2px] shadow-sm backdrop-blur-[1px] print:hidden ${slot.tapePos} ${slot.tapeBg}`}
                  />

                  {/* 明信片画面 */}
                  <div className="overflow-hidden rounded-[3px]">
                    {art && <art.Component />}
                  </div>

                  {/* 明信片底部手写文字区 + 邮戳编号 */}
                  <div className="mt-4 space-y-2 px-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] tracking-[0.22em] ${theme.accentTextClass}`}
                      >
                        {String(i + 1).padStart(2, "0")} · {s.month}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-widest opacity-60 ${
                          theme.isDarkCanvas
                            ? "border-white/25 text-white/70"
                            : "border-stone-400/50 text-stone-500"
                        }`}
                      >
                        POSTCARD
                      </span>
                    </div>
                    <h2
                      className={`font-serif text-xl font-semibold tracking-tight ${
                        theme.isDarkCanvas ? "text-white" : "text-stone-900"
                      }`}
                    >
                      {s.title}
                    </h2>
                    <p
                      className={`text-[14px] leading-7 ${
                        theme.isDarkCanvas ? "text-slate-300" : "text-stone-600"
                      }`}
                    >
                      {s.text}
                    </p>
                  </div>
                </article>
              </RevealSection>
            );
          })}
        </section>

        {/* 情绪曲线 + 压轴年度人格卡（宽屏并排收束） */}
        <RevealSection>
          <section className="grid items-stretch gap-6 md:grid-cols-12">
            <div className={`flex flex-col justify-between p-6 md:col-span-6 ${theme.surfaceClass}`}>
              <p
                className={`text-xs font-medium tracking-[0.3em] ${theme.accentTextClass}`}
              >
                情 绪 起 伏 轨 迹
              </p>
              <div className="my-auto py-4">
                <CurveChart curve={content.curve} dark={theme.isDarkCanvas} />
              </div>
              <p className={`text-xs ${theme.mutedTextClass}`}>
                共记录 {content.scenes.length} 个年度切片
              </p>
            </div>

            <div className={`relative md:col-span-6 ${theme.frameClass}`}>
              {finaleArt && <finaleArt.Component />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/15" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <p className="text-4xl drop-shadow">{content.tag.emoji}</p>
                <p className="mt-3 font-serif text-2xl font-bold text-white drop-shadow">
                  这一年，你是{content.tag.name}
                </p>
                <p className="mt-2 max-w-xs text-sm leading-6 text-white/85">
                  {content.tag.blurb}
                </p>
              </div>
            </div>
          </section>
        </RevealSection>

        {/* 结尾：新开夜空番外小说 + 导出纪念册 */}
        <footer className="space-y-5 pb-6 text-center print:hidden">
          <div
            className={`mx-auto max-w-xl space-y-4 p-7 ${theme.surfaceClass} ${theme.cardBorderClass}`}
          >
            <p className={`text-xs tracking-[0.3em] ${theme.accentTextClass}`}>
              下 一 站 · 番 外 小 说
            </p>
            <p className="font-serif text-xl font-semibold">
              想把这一年写成以你为主角的小说吗？
            </p>
            <p className={`text-xs leading-6 ${theme.mutedTextClass}`}>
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
            className={`inline-block text-xs transition hover:opacity-100 ${theme.mutedTextClass}`}
          >
            ← 回到首页
          </Link>
        </footer>
      </main>
    </div>
  );
}

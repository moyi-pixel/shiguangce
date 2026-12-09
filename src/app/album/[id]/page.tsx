import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlbum } from "@/lib/db";
import { MOCK_ALBUM } from "@/lib/album";
import { AlbumContent } from "@/lib/questions";
import { getSceneArt, pickSceneIds } from "@/components/illustrations";
import ExportAlbumButton from "@/components/ExportAlbumButton";
import { ShareAlbumButton } from "@/components/ShareAlbumButton";
import { getAlbumTheme } from "@/lib/themes";
import { resolveAvailableScenes, resolveSceneId } from "@/lib/sceneFiles";
import { NovelPrefetch } from "@/components/NovelPrefetch";
import {
  RevealSection,
  ScrollProgressBar,
} from "@/components/AlbumScrollMotion";
import { WaterRippleBackdrop } from "@/components/WaterRippleBackdrop";
import { StarfieldParticles } from "@/components/StarfieldParticles";
import { AlbumInteractiveView } from "@/components/AlbumInteractiveView";
import { EmotionCurveChart } from "@/components/EmotionCurveChart";
import { TitleFireworks } from "@/components/TitleFireworks";
import { StreamingAlbumView } from "@/components/StreamingAlbumView";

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
  if ((!row || !row.content) && id !== "demo-2026") notFound();

  const content =
    id === "demo-2026"
      ? MOCK_ALBUM
      : (JSON.parse(row!.content!) as AlbumContent & { pending?: boolean });
  const isPending = Boolean((content as { pending?: boolean }).pending) && id !== "demo-2026";
  const theme = getAlbumTheme(row?.style ?? "night");

  const heroId = resolveSceneId(theme.heroScene, "night-hills");
  const finaleId = resolveSceneId(theme.finaleScene, "fireworks");
  const availablePool = resolveAvailableScenes(theme.scenePool);
  const sceneIds = isPending ? [] : pickSceneIds(content.curve, heroId, availablePool);
  const heroArt = getSceneArt(heroId);
  const finaleArt = getSceneArt(finaleId);

  const sceneItems = content.scenes.map((s, i) => {
    const art = getSceneArt(sceneIds[i] ?? "city-night");
    return {
      month: s.month,
      title: s.title,
      text: s.text,
      artNode: art ? <art.Component /> : null,
    };
  });

  const emotionPoints = content.scenes.map((s, i) => ({
    month: s.month || `第${i + 1}章`,
    title: s.title,
    summary: s.text.slice(0, 42) + (s.text.length > 42 ? "…" : ""),
    score: content.curve[i] ?? 5,
  }));

  return (
    <div
      className={`relative flex min-h-dvh flex-1 flex-col items-center px-2.5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-8 ${theme.textPrimaryClass}`}
    >
      <ScrollProgressBar barClass={theme.progressBarClass} />
      <NovelPrefetch albumId={id} />

      <WaterRippleBackdrop
        imageUrl={theme.backdropImage}
        tintClass={theme.backdropTintClass}
        enableRipple={theme.id === "daylight" || theme.id === "night"}
        brighten={theme.id === "daylight"}
      />
      <StarfieldParticles
        id={`album-stars-${id}`}
        tint={theme.isDarkCanvas ? "night" : "warm"}
      />

      <main
        className={`relative z-10 w-full max-w-5xl space-y-12 rounded-[28px] border px-4 py-6 shadow-[0_24px_80px_rgba(8,38,46,0.28)] backdrop-blur-md sm:space-y-16 sm:px-10 sm:py-12 print:max-w-3xl print:space-y-8 print:rounded-none print:border-0 print:p-4 print:shadow-none ${
          theme.isDarkCanvas
            ? "border-white/15 bg-[#141A29]/90"
            : "border-white/80 bg-[#F4EFE4]/92"
        }`}
      >
        {isPending ? (
          <StreamingAlbumView
            albumId={id}
            initialContent={content}
            themeName={theme.name}
            isDarkCanvas={theme.isDarkCanvas}
            frameClass={theme.frameClass}
            accentTextClass={theme.accentTextClass}
            heroImageUrl={`/scenes/${heroId}.webp`}
            scenePool={availablePool}
          />
        ) : (
          <>
        {/* 开场大明信片封面（兜底夜空渐变，杜绝纯黑块） */}
        <header
          className={`relative rounded-xl p-2.5 shadow-[0_12px_32px_rgba(24,20,14,0.14)] sm:p-3.5 ${
            theme.isDarkCanvas
              ? "border border-white/10 bg-[#1D2436]"
              : "border border-[#E7DFCF] bg-[#FDFBF7]"
          }`}
        >
          <div
            className={`relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#134e4a] ${theme.frameClass}`}
          >
            {heroArt && <heroArt.Component />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-6 text-center sm:pb-12">
              <p className="text-[11px] tracking-[0.45em] text-white/80">
                周 年 拾 光 册 · {theme.name}
              </p>
              <h1 className="mt-2 font-serif text-2xl font-bold leading-snug text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:mt-3 sm:text-4xl">
                {content.title}
              </h1>
              <p className="mt-2 text-xs text-white/85 drop-shadow sm:mt-2.5 sm:text-base">
                {content.subtitle}
              </p>
            </div>
          </div>
        </header>

        {/* GSAP 星轨滚动叙事 + Swiper 3D 画廊双模式 */}
        <AlbumInteractiveView
          scenes={sceneItems}
          isDarkCanvas={theme.isDarkCanvas}
          accentTextClass={theme.accentTextClass}
        />

        {/* 情绪曲线（ECharts） + 压轴年度称号卡（入屏烟花 + 夜空渐变兜底） */}
        <RevealSection>
          <section className="grid items-stretch gap-6 md:grid-cols-12">
            <div className={`flex flex-col justify-between p-6 md:col-span-6 ${theme.surfaceClass}`}>
              <p
                className={`text-xs font-medium tracking-[0.3em] ${theme.accentTextClass}`}
              >
                情 绪 起 伏 轨 迹
              </p>
              <div className="my-auto py-3">
                <EmotionCurveChart
                  points={emotionPoints}
                  dark={theme.isDarkCanvas}
                />
              </div>
              <p className={`text-xs ${theme.mutedTextClass}`}>
                共记录 {content.scenes.length} 个年度切片
              </p>
            </div>

            <TitleFireworks className="flex md:col-span-6">
              <div
                className={`relative aspect-[16/10] w-full self-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#134e4a] ${theme.frameClass}`}
              >
                {finaleArt && <finaleArt.Component />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center sm:p-6">
                  <p className="text-3xl drop-shadow sm:text-4xl">{content.tag.emoji}</p>
                  <p className="mt-2 font-serif text-xl font-bold text-white drop-shadow sm:mt-3 sm:text-2xl">
                    这一年，你是
                    <span className="ml-1 inline-block whitespace-nowrap text-amber-200">
                      {content.tag.name}
                    </span>
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-6 text-white/90 sm:text-sm">
                    {content.tag.blurb}
                  </p>
                </div>
              </div>
            </TitleFireworks>
          </section>
        </RevealSection>

        {/* 结尾：番外小说入口 + 复制链接分享 + 导出纪念册 */}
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
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ShareAlbumButton />
            <ExportAlbumButton />
          </div>
          <Link
            href="/"
            className={`inline-block text-xs transition hover:opacity-100 ${theme.mutedTextClass}`}
          >
            ← 回到首页
          </Link>
        </footer>
          </>
        )}
      </main>
    </div>
  );
}

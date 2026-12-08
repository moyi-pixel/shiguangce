export type AlbumStyleId = "night" | "daylight" | "film";

export interface AlbumTheme {
  id: AlbumStyleId;
  name: string;
  tagline: string;
  badgeColor: string;
  pageBgClass: string;
  ambientGlowClass: string;
  progressBarClass: string;
  isDarkCanvas: boolean;
  frameClass: string;
  surfaceClass: string;
  accentTextClass: string;
  mutedTextClass: string;
  cardBorderClass: string;
  buttonBgClass: string;
  heroScene: string;
  finaleScene: string;
  /** 该主题优先使用的场景 ID 池（按文件存在情况动态启用，缺失时自动回退默认图池） */
  scenePool: string[];
}

export const ALBUM_THEMES: Record<AlbumStyleId, AlbumTheme> = {
  night: {
    id: "night",
    name: "夜色星火",
    tagline: "深夜灯火、雨夜街灯与压轴烟火，温柔而有力量",
    badgeColor: "bg-orange-500",
    pageBgClass: "bg-[#0b0d14] text-zinc-100 print:bg-white print:text-zinc-900",
    ambientGlowClass:
      "bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(245,158,11,0.12),transparent_70%)]",
    progressBarClass: "bg-gradient-to-r from-amber-400 to-orange-500",
    isDarkCanvas: true,
    frameClass:
      "overflow-hidden rounded-2xl ring-1 ring-white/10 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)]",
    surfaceClass:
      "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm print:border-zinc-200 print:bg-white",
    accentTextClass: "text-amber-300/90 print:text-orange-600",
    mutedTextClass: "text-zinc-400 print:text-zinc-600",
    cardBorderClass: "border-white/12 print:border-zinc-200",
    buttonBgClass: "bg-orange-600 hover:bg-orange-500",
    heroScene: "night-hills",
    finaleScene: "fireworks",
    scenePool: [
      "night-hills",
      "city-night",
      "rain-street",
      "train-window",
      "windowsill-plant",
      "sea-dawn",
      "fireworks",
    ],
  },
  daylight: {
    id: "daylight",
    name: "晴昼四季",
    tagline: "春日公园、盛夏海风、秋日银杏与冬夜暖灯的四季长卷",
    badgeColor: "bg-emerald-500",
    pageBgClass: "bg-[#f8f6f1] text-zinc-800 print:bg-white print:text-zinc-900",
    ambientGlowClass:
      "bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(16,185,129,0.09),transparent_70%)]",
    progressBarClass: "bg-gradient-to-r from-emerald-500 to-amber-400",
    isDarkCanvas: false,
    frameClass:
      "overflow-hidden rounded-2xl ring-1 ring-stone-900/8 shadow-[0_20px_50px_-15px_rgba(28,25,23,0.14)]",
    surfaceClass:
      "rounded-2xl border border-stone-200/80 bg-white/75 backdrop-blur-sm print:border-zinc-200 print:bg-white",
    accentTextClass: "text-emerald-700",
    mutedTextClass: "text-stone-600",
    cardBorderClass: "border-stone-200/90",
    buttonBgClass: "bg-emerald-700 hover:bg-emerald-600",
    heroScene: "spring-park",
    finaleScene: "lantern-sky",
    scenePool: [
      "spring-park",
      "summer-breeze",
      "autumn-ginkgo",
      "snowy-lamp",
      "windowsill-plant",
      "sea-dawn",
      "lantern-sky",
    ],
  },
  film: {
    id: "film",
    name: "复古胶片",
    tagline: "独立书店、热可可书桌与远行列车，像翻开一本旧画报",
    badgeColor: "bg-amber-700",
    pageBgClass: "bg-[#14110f] text-stone-100 print:bg-white print:text-zinc-900",
    ambientGlowClass:
      "bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(217,119,6,0.13),transparent_70%)]",
    progressBarClass: "bg-gradient-to-r from-amber-500 to-rose-400",
    isDarkCanvas: true,
    frameClass:
      "overflow-hidden rounded-2xl ring-1 ring-amber-200/15 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)]",
    surfaceClass:
      "rounded-2xl border border-amber-200/12 bg-stone-900/55 backdrop-blur-sm print:border-zinc-200 print:bg-white",
    accentTextClass: "text-amber-300/90 print:text-amber-700",
    mutedTextClass: "text-stone-300/85 print:text-zinc-600",
    cardBorderClass: "border-amber-200/15 print:border-zinc-200",
    buttonBgClass: "bg-amber-700 hover:bg-amber-600",
    heroScene: "bookstore-corner",
    finaleScene: "fireworks",
    scenePool: [
      "bookstore-corner",
      "coffee-desk",
      "train-window",
      "rain-street",
      "autumn-ginkgo",
      "city-night",
      "fireworks",
    ],
  },
};

export function getAlbumTheme(style?: string | null): AlbumTheme {
  if (style && style in ALBUM_THEMES) {
    return ALBUM_THEMES[style as AlbumStyleId];
  }
  return ALBUM_THEMES.night;
}

export type AlbumStyleId = "night" | "daylight" | "film";

export interface AlbumTheme {
  id: AlbumStyleId;
  name: string;
  tagline: string;
  badgeColor: string;
  pageBgClass: string;
  backdropOverlayClass: string;
  isDarkCanvas: boolean;
  frameClass: string;
  captionCardClass: string;
  timelineLineClass: string;
  timelineDotClass: string;
  accentTextClass: string;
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
    pageBgClass: "bg-zinc-950 text-zinc-100 print:bg-white print:text-zinc-900",
    backdropOverlayClass:
      "bg-gradient-to-b from-zinc-950/65 via-zinc-950/80 to-zinc-950/95",
    isDarkCanvas: true,
    frameClass:
      "rounded-2xl bg-zinc-900/90 p-2 shadow-2xl shadow-black/50 ring-1 ring-amber-300/20",
    captionCardClass:
      "rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md print:border-zinc-200 print:bg-white",
    timelineLineClass: "border-amber-400/25",
    timelineDotClass:
      "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)] ring-4 ring-amber-400/20",
    accentTextClass: "text-amber-300 print:text-orange-600",
    cardBorderClass:
      "border-white/15 ring-white/10 print:border-zinc-200",
    buttonBgClass: "bg-orange-600 hover:bg-orange-700",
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
    pageBgClass: "bg-stone-100 text-zinc-800 print:bg-white print:text-zinc-900",
    backdropOverlayClass:
      "bg-gradient-to-b from-emerald-50/75 via-amber-50/80 to-stone-100/95",
    isDarkCanvas: false,
    frameClass:
      "rounded-xl bg-white p-2.5 pb-4 shadow-xl shadow-stone-900/10 ring-1 ring-stone-200/80",
    captionCardClass:
      "rounded-2xl border border-stone-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-md",
    timelineLineClass: "border-emerald-400/40",
    timelineDotClass:
      "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] ring-4 ring-emerald-500/15",
    accentTextClass: "text-emerald-700",
    cardBorderClass: "border-emerald-200/80 ring-emerald-100/70",
    buttonBgClass: "bg-emerald-600 hover:bg-emerald-700",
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
    pageBgClass: "bg-stone-950 text-stone-100 print:bg-white print:text-zinc-900",
    backdropOverlayClass:
      "bg-gradient-to-b from-stone-950/70 via-stone-950/82 to-stone-950/95",
    isDarkCanvas: true,
    frameClass:
      "rounded-lg bg-stone-900 p-2.5 shadow-2xl shadow-black/60 ring-1 ring-amber-200/20",
    captionCardClass:
      "rounded-2xl border border-amber-200/15 bg-stone-900/70 p-5 backdrop-blur-md print:border-zinc-200 print:bg-white",
    timelineLineClass: "border-amber-200/25",
    timelineDotClass:
      "bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.65)] ring-4 ring-amber-300/15",
    accentTextClass: "text-amber-300 print:text-amber-700",
    cardBorderClass: "border-amber-200/20 ring-amber-200/10",
    buttonBgClass: "bg-amber-700 hover:bg-amber-800",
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

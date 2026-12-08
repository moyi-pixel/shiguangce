export type AlbumStyleId = "night" | "daylight" | "film";

export interface AlbumTheme {
  id: AlbumStyleId;
  name: string;
  tagline: string;
  badgeColor: string;
  backdropImage: string;
  /** 仅用于局部柔和过渡，不再全屏压黑压灰 */
  backdropTintClass: string;
  progressBarClass: string;
  isDarkCanvas: boolean;
  frameClass: string;
  surfaceClass: string;
  textPrimaryClass: string;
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
    tagline: "深靛夜空与暖橙天灯交织，温柔而有力量",
    badgeColor: "bg-orange-500",
    backdropImage: "/scenes/lantern-sky.jpg",
    backdropTintClass:
      "bg-gradient-to-b from-indigo-950/20 via-slate-950/30 to-indigo-950/50",
    progressBarClass: "bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400",
    isDarkCanvas: true,
    frameClass:
      "overflow-hidden rounded-2xl ring-1 ring-amber-200/25 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.75)]",
    surfaceClass:
      "rounded-2xl border border-amber-200/20 bg-slate-900/65 backdrop-blur-xl shadow-xl print:border-zinc-200 print:bg-white",
    textPrimaryClass: "text-amber-50 print:text-zinc-900",
    accentTextClass: "text-amber-300 print:text-orange-600",
    mutedTextClass: "text-slate-200/90 print:text-zinc-600",
    cardBorderClass: "border-amber-200/20 print:border-zinc-200",
    buttonBgClass: "bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110",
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
    tagline: "碧蓝湖光与暖象牙纸感撞色，明快而通透",
    badgeColor: "bg-emerald-500",
    backdropImage: "/scenes/bg-lake.jpg",
    backdropTintClass:
      "bg-gradient-to-b from-cyan-950/5 via-transparent to-teal-950/20",
    progressBarClass: "bg-gradient-to-r from-teal-500 via-emerald-500 to-amber-400",
    isDarkCanvas: false,
    frameClass:
      "overflow-hidden rounded-2xl ring-2 ring-white/80 shadow-[0_22px_50px_-12px_rgba(13,148,136,0.28)]",
    surfaceClass:
      "rounded-2xl border border-white/75 bg-[#fffdf8]/86 backdrop-blur-xl shadow-lg shadow-teal-950/10 print:border-zinc-200 print:bg-white",
    textPrimaryClass: "text-stone-800 print:text-zinc-900",
    accentTextClass: "text-teal-700",
    mutedTextClass: "text-stone-600",
    cardBorderClass: "border-white/80",
    buttonBgClass: "bg-gradient-to-r from-teal-600 to-emerald-600 hover:brightness-110",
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
    tagline: "金秋暖阳与复古奶油纸韵，像翻开一本旧画报",
    badgeColor: "bg-amber-700",
    backdropImage: "/scenes/autumn-ginkgo.jpg",
    backdropTintClass:
      "bg-gradient-to-b from-amber-950/10 via-amber-950/15 to-stone-950/35",
    progressBarClass: "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500",
    isDarkCanvas: false,
    frameClass:
      "overflow-hidden rounded-2xl ring-2 ring-amber-100/80 shadow-[0_22px_50px_-12px_rgba(120,53,15,0.32)]",
    surfaceClass:
      "rounded-2xl border border-amber-100/80 bg-[#fbf5e9]/88 backdrop-blur-xl shadow-lg shadow-amber-950/15 print:border-zinc-200 print:bg-white",
    textPrimaryClass: "text-stone-900 print:text-zinc-900",
    accentTextClass: "text-amber-800",
    mutedTextClass: "text-stone-700",
    cardBorderClass: "border-amber-200/80",
    buttonBgClass: "bg-gradient-to-r from-amber-700 to-orange-600 hover:brightness-110",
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

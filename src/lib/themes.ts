export type AlbumStyleId = "night" | "daylight" | "film";

export interface AlbumTheme {
  id: AlbumStyleId;
  name: string;
  tagline: string;
  badgeColor: string;
  pageBgClass: string;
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
    pageBgClass:
      "bg-gradient-to-b from-orange-50 to-white dark:from-zinc-900 dark:to-black",
    accentTextClass: "text-orange-500",
    cardBorderClass:
      "border-orange-200/70 ring-orange-100/70 dark:border-zinc-800 dark:ring-zinc-800",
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
    pageBgClass:
      "bg-gradient-to-b from-emerald-50/80 via-amber-50/40 to-white dark:from-zinc-900 dark:to-black",
    accentTextClass: "text-emerald-600 dark:text-emerald-400",
    cardBorderClass:
      "border-emerald-200/70 ring-emerald-100/70 dark:border-zinc-800 dark:ring-zinc-800",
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
    pageBgClass:
      "bg-gradient-to-b from-amber-50/90 via-stone-50 to-white dark:from-stone-950 dark:to-black",
    accentTextClass: "text-amber-700 dark:text-amber-400",
    cardBorderClass:
      "border-amber-200/80 ring-amber-100/70 dark:border-stone-800 dark:ring-stone-800",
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

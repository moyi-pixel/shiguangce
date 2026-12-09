import type { CSSProperties, ReactElement, ReactNode } from "react";

/**
 * 场景插画库：AI 生成位图打底 + SVG 粒子动效层，动态壁纸感。
 * 每套带情绪适配区间，生成管道按 scene 关键词 + curve 匹配。
 * 底图放 public/scenes/<id>.*，铺满画布并留 kenburns 位移余量；
 * 粒子层只放"会动"的元素（星闪/流星/萤火虫/雨幕/云带/热气/蝴蝶/光晕呼吸），
 * 位图里已画死的静物不再用矢量重复。
 * 动效类（ill-*）定义在 globals.css，全部只动 transform/opacity。
 */

export interface SceneArt {
  id: string;
  label: string;
  mood: string;
  /** 适配的情绪值区间（1~10） */
  range: [number, number];
  Component: () => ReactElement;
}

/** 按情绪曲线挑场景图：优先取 range 覆盖该值的未用画，否则距离最近的未用画 */
export function pickSceneIds(
  curve: number[],
  exclude?: string,
  poolIds?: string[]
): string[] {
  const pool = SCENE_ART.filter(
    (s) => s.id !== exclude && (!poolIds || poolIds.includes(s.id))
  );
  const effectivePool =
    pool.length > 0 ? pool : SCENE_ART.filter((s) => s.id !== exclude);
  const used = new Set<string>();
  return curve.map((m) => {
    const scored = effectivePool
      .map((s) => {
        const [lo, hi] = s.range;
        const inRange = m >= lo && m <= hi;
        return { s, score: inRange ? 0 : Math.min(Math.abs(m - lo), Math.abs(m - hi)) };
      })
      .sort((a, b) => a.score - b.score);
    const picked = scored.find((x) => !used.has(x.s.id)) ?? scored[0];
    used.add(picked.s.id);
    return picked.s.id;
  });
}

export function getSceneArt(id: string): SceneArt | undefined {
  return SCENE_ART.find((s) => s.id === id);
}

/** 位图底图：夜空渐变兜底 + 铺满画布（略超出留缓推位移余量），可选 kenburns 缓慢推拉 */
function BitmapBase({ src, kenburns = true }: { src: string; kenburns?: boolean }) {
  return (
    <>
      <defs>
        <linearGradient id="ill-night-fallback" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d1428" />
          <stop offset="55%" stopColor="#1b1b42" />
          <stop offset="100%" stopColor="#103647" />
        </linearGradient>
      </defs>
      <rect x="-16" y="-12" width="632" height="384" fill="url(#ill-night-fallback)" />
      <g className={kenburns ? "ill-kenburns" : undefined}>
        <image href={src} x="-12" y="-8" width="624" height="376" preserveAspectRatio="xMidYMid slice" />
      </g>
    </>
  );
}

/** 四角星芒 */
function Sparkle({
  x,
  y,
  s = 1,
  color = "#ffffff",
  o = 0.9,
  className,
  style,
}: {
  x: number;
  y: number;
  s?: number;
  color?: string;
  o?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={className} style={style}>
        <path
          d="M0 -10 C2.2 -2.2 2.2 -2.2 10 0 C2.2 2.2 2.2 2.2 0 10 C-2.2 2.2 -2.2 2.2 -10 0 C-2.2 -2.2 -2.2 -2.2 0 -10 Z"
          fill={color}
          opacity={o}
        />
      </g>
    </g>
  );
}

/** 卡通云朵（自身不动，放进 Band 里单向漂移） */
function Cloud({
  x,
  y,
  s = 1,
  o = 0.92,
  color = "#ffffff",
}: {
  x: number;
  y: number;
  s?: number;
  o?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx="0" cy="0" rx="46" ry="16" fill={color} />
      <ellipse cx="-20" cy="-10" rx="24" ry="13" fill={color} />
      <ellipse cx="16" cy="-12" rx="21" ry="12" fill={color} />
      <ellipse cx="40" cy="-4" rx="18" ry="10" fill={color} />
    </g>
  );
}

/** 单向漂移带：内容复制一份错位拼接，向左匀速平移，无缝循环 */
function Band({
  dist,
  duration,
  delay,
  children,
}: {
  dist: number;
  duration: string;
  delay?: string;
  children: ReactNode;
}) {
  return (
    <g
      className="ill-traverse"
      style={{ "--traverse-x": `${-dist}px`, animationDuration: duration, animationDelay: delay } as CSSProperties}
    >
      {children}
      <g transform={`translate(${dist} 0)`}>{children}</g>
    </g>
  );
}

/** 连绵雨幕：一组雨丝 + 错位副本，整组沿风向匀速下落，循环不断线 */
function RainBand({
  seed = 0,
  count,
  fx,
  fy,
  segLen,
  stroke,
  strokeWidth,
  opacity,
  duration,
}: {
  seed?: number;
  count: number;
  fx: number;
  fy: number;
  segLen: number;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  duration: string;
}) {
  const unit = Math.hypot(fx, fy);
  const sx = ((segLen * fx) / unit).toFixed(1);
  const sy = ((segLen * fy) / unit).toFixed(1);
  const lines = (prefix: string) =>
    Array.from({ length: count }).map((_, i) => {
      const x = ((i * 137 + seed * 71) % 600) + ((i * 29) % 13);
      const y = (i * 211 + seed * 113) % 360;
      return (
        <path
          key={`${prefix}${i}`}
          d={`M${x} ${y} l${sx} ${sy}`}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      );
    });
  return (
    <g opacity={opacity} fill="none">
      <g
        className="ill-fall"
        style={{ animationDuration: duration, "--fall-x": `${fx}px`, "--fall-y": `${fy}px` } as CSSProperties}
      >
        {lines("a")}
        <g transform={`translate(${-fx} ${-fy})`}>{lines("b")}</g>
      </g>
    </g>
  );
}

function NightHills() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="星空山丘">
      <BitmapBase src="/scenes/night-hills.webp" />
      {/* 星光微闪（补在静态星空之上） */}
      <circle cx="150" cy="70" r="1.6" fill="#fff" opacity="0.8" className="ill-twinkle" />
      <circle cx="330" cy="120" r="1.4" fill="#fff" opacity="0.6" className="ill-twinkle" style={{ animationDelay: "-1.3s" }} />
      <circle cx="480" cy="180" r="1.5" fill="#ffe9b8" opacity="0.7" className="ill-twinkle" style={{ animationDelay: "-2.4s" }} />
      <Sparkle x={95} y={110} s={0.4} o={0.85} className="ill-twinkle" style={{ animationDelay: "-1.8s" }} />
      <Sparkle x={255} y={55} s={0.35} color="#ffe9b8" o={0.8} className="ill-twinkle" style={{ animationDelay: "-0.7s" }} />
      {/* 流星 */}
      <g className="ill-meteor">
        <path d="M240 30 L296 52" stroke="#fff" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
        <path d="M240 30 L262 38" stroke="#fff" strokeWidth="3" opacity="0.25" strokeLinecap="round" />
        <Sparkle x={302} y={55} s={0.35} o={0.9} />
      </g>
      {/* 萤火虫（游走 + 明灭） */}
      {[
        { cx: 220, cy: 312, t: "7.2s", d: "0s", g: "2.8s" },
        { cx: 262, cy: 300, t: "8.4s", d: "-2.1s", g: "3.4s" },
        { cx: 300, cy: 322, t: "6.6s", d: "-4.3s", g: "2.4s" },
        { cx: 508, cy: 308, t: "7.8s", d: "-5.6s", g: "3.1s" },
      ].map((f, i) => (
        <g key={i} className="ill-wander" style={{ animationDuration: f.t, animationDelay: f.d }}>
          <circle cx={f.cx} cy={f.cy} r="4" fill="#d9f7a1" opacity="0.14" />
          <circle cx={f.cx} cy={f.cy} r="1.5" fill="#e9ffbc" opacity="0.9" className="ill-glow" style={{ animationDuration: f.g }} />
        </g>
      ))}
    </svg>
  );
}

function CityNight() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="城市夜景">
      <BitmapBase src="/scenes/city-night.jpg" />
      {/* 薄云缓慢掠过夜空（半透明，飘过月亮时像云遮月） */}
      <Band dist={600} duration="80s">
        <g fill="#cbb8f0" opacity="0.12">
          <ellipse cx="150" cy="60" rx="90" ry="14" />
          <ellipse cx="420" cy="100" rx="110" ry="12" />
        </g>
      </Band>
      {/* 星光微闪 + 流星 */}
      <circle cx="360" cy="150" r="1.5" fill="#fff" opacity="0.7" className="ill-twinkle" />
      <circle cx="500" cy="120" r="1.4" fill="#ffe9b8" opacity="0.6" className="ill-twinkle" style={{ animationDelay: "-1.9s" }} />
      <circle cx="250" cy="170" r="1.3" fill="#fff" opacity="0.55" className="ill-twinkle" style={{ animationDelay: "-2.7s" }} />
      <Sparkle x={300} y={95} s={0.4} o={0.85} className="ill-twinkle" style={{ animationDelay: "-0.8s" }} />
      <g className="ill-meteor">
        <path d="M200 40 L252 60" stroke="#fff" strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
        <Sparkle x={258} y={63} s={0.3} o={0.85} />
      </g>
    </svg>
  );
}

function RainStreet() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="雨天街灯">
      <BitmapBase src="/scenes/rain-street.jpg" />
      {/* 路灯光晕呼吸 */}
      <g className="ill-glow" style={{ animationDuration: "5.2s" }}>
        <circle cx="208" cy="108" r="60" fill="#ffcf8a" opacity="0.09" />
      </g>
      {/* 积水涟漪 */}
      <ellipse cx="208" cy="300" rx="20" ry="4.5" fill="none" stroke="#ffe3b0" strokeWidth="1.2" opacity="0.4" className="ill-ripple" />
      <ellipse cx="208" cy="300" rx="30" ry="6.5" fill="none" stroke="#ffe3b0" strokeWidth="1" opacity="0.25" className="ill-ripple" style={{ animationDelay: "-1.4s" }} />
      <ellipse cx="430" cy="312" rx="18" ry="4" fill="none" stroke="#dfe9ec" strokeWidth="1" opacity="0.3" className="ill-ripple" style={{ animationDelay: "-2s" }} />
      {/* 后层雨（细、慢） */}
      <RainBand
        seed={1}
        count={26}
        fx={-84}
        fy={360}
        segLen={22}
        stroke="#e8f0f2"
        strokeWidth={1.3}
        opacity={0.25}
        duration="1.6s"
      />
      {/* 前层雨（粗、快） */}
      <RainBand
        seed={2}
        count={18}
        fx={-84}
        fy={360}
        segLen={30}
        stroke="#eef4f6"
        strokeWidth={1.8}
        opacity={0.38}
        duration="0.9s"
      />
    </svg>
  );
}

function TrainWindow() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="火车窗外">
      <defs>
        <clipPath id="tw-win">
          <rect x="100" y="58" width="400" height="192" rx="18" />
        </clipPath>
      </defs>
      {/* 车厢是静物，整图不做推拉，只让窗外景物动 */}
      <BitmapBase src="/scenes/train-window.jpg" kenburns={false} />
      {/* 窗外云与飞鸟缓缓掠过（行进感），裁进窗框内 */}
      <g clipPath="url(#tw-win)">
        <Band dist={400} duration="50s">
          <Cloud x={200} y={95} s={0.75} o={0.85} />
          <Cloud x={390} y={125} s={0.55} o={0.7} />
        </Band>
        <Band dist={400} duration="70s" delay="-22s">
          <g stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75">
            <path d="M300 82 q7 -8 14 0 q7 -8 14 0" />
            <path d="M160 112 q6 -7 12 0 q6 -7 12 0" />
          </g>
        </Band>
      </g>
      {/* 咖啡热气（错峰升腾，叠在画面热气上增强动感） */}
      <g stroke="#fff" strokeWidth="2.2" fill="none" opacity="0.5" strokeLinecap="round">
        {[0, -0.9, -1.8].map((d, i) => (
          <path key={i} d="M356 246 q4 -7 0 -11 q-4 -4 0 -8" className="ill-steam" style={{ animationDelay: `${d}s` }} />
        ))}
      </g>
    </svg>
  );
}

function WindowsillPlant() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="窗台绿植">
      <BitmapBase src="/scenes/windowsill-plant.jpg" />
      {/* 光柱里的尘埃缓缓浮沉 */}
      <g fill="#ffffff" opacity="0.6">
        <circle cx="330" cy="120" r="2.2" className="ill-bob" />
        <circle cx="365" cy="160" r="1.8" className="ill-bob" style={{ animationDelay: "-1.2s", animationDuration: "4.4s" }} />
        <circle cx="320" cy="200" r="1.6" className="ill-bob" style={{ animationDelay: "-2.1s" }} />
        <circle cx="400" cy="180" r="2" className="ill-bob" style={{ animationDelay: "-0.6s", animationDuration: "5s" }} />
        <circle cx="430" cy="140" r="1.5" className="ill-bob" style={{ animationDelay: "-3s" }} />
      </g>
      {/* 蝴蝶（游走折线 + 左右翅扇动） */}
      <g transform="translate(255 205) rotate(-14)">
        <g className="ill-wander" style={{ animationDuration: "9s" }}>
          <g className="ill-flap-l">
            <path d="M0 0 q-12 -12 -16 -2 q-3 9 12 6 Z" fill="#e8735a" />
          </g>
          <g className="ill-flap-r">
            <path d="M0 0 q12 -12 16 -2 q3 9 -12 6 Z" fill="#f0876e" />
          </g>
          <ellipse cx="0" cy="2" rx="1.6" ry="6" fill="#5c4a3a" />
        </g>
      </g>
      <Sparkle x={480} y={90} s={0.4} o={0.7} className="ill-twinkle" style={{ animationDelay: "-1.5s" }} />
      <Sparkle x={150} y={110} s={0.3} o={0.6} className="ill-twinkle" style={{ animationDelay: "-2.6s" }} />
    </svg>
  );
}

function SeaDawn() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="海上日出">
      <BitmapBase src="/scenes/sea-dawn.jpg" />
      {/* 日轮光晕呼吸 */}
      <g className="ill-glow" style={{ animationDuration: "7s" }}>
        <circle cx="190" cy="205" r="75" fill="#fff1c9" opacity="0.12" />
      </g>
      {/* 海面碎金明灭 */}
      <g fill="#ffe6b3">
        <rect x="180" y="245" width="26" height="5" rx="2.5" opacity="0.8" className="ill-shimmer" style={{ animationDuration: "3s" }} />
        <rect x="172" y="262" width="38" height="5" rx="2.5" opacity="0.6" className="ill-shimmer" style={{ animationDelay: "-0.6s", animationDuration: "3s" }} />
        <rect x="184" y="282" width="30" height="5" rx="2.5" opacity="0.5" className="ill-shimmer" style={{ animationDelay: "-1.2s", animationDuration: "3s" }} />
        <rect x="168" y="304" width="42" height="5" rx="2.5" opacity="0.4" className="ill-shimmer" style={{ animationDelay: "-1.8s", animationDuration: "3s" }} />
      </g>
      <g stroke="#ffdfae" strokeWidth="2.4" strokeLinecap="round" opacity="0.5">
        <path d="M150 270 h50" className="ill-shimmer" style={{ animationDelay: "-0.3s" }} />
        <path d="M420 285 h44" className="ill-shimmer" style={{ animationDelay: "-1.7s" }} />
        <path d="M240 320 h38" className="ill-shimmer" style={{ animationDelay: "-2.9s" }} />
        <path d="M460 315 h32" className="ill-shimmer" style={{ animationDelay: "-1.1s" }} />
      </g>
      <Sparkle x={210} y={235} s={0.3} o={0.7} className="ill-twinkle" />
      <Sparkle x={320} y={270} s={0.26} color="#ffe6b3" o={0.6} className="ill-twinkle" style={{ animationDelay: "-1.6s" }} />
      <Sparkle x={130} y={300} s={0.3} o={0.55} className="ill-twinkle" style={{ animationDelay: "-2.4s" }} />
    </svg>
  );
}

function Fireworks() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="烟火">
      <BitmapBase src="/scenes/fireworks.jpg" />
      {/* 花团光晕呼吸（对位画面中几朵烟花的中心，错峰明灭） */}
      <g className="ill-burst">
        <circle cx="168" cy="80" r="46" fill="#ffd166" opacity="0.09" />
      </g>
      <g className="ill-burst" style={{ animationDelay: "-1.4s", animationDuration: "5s" }}>
        <circle cx="396" cy="74" r="40" fill="#ff8fb0" opacity="0.08" />
      </g>
      <g className="ill-burst" style={{ animationDelay: "-2.6s" }}>
        <circle cx="468" cy="128" r="36" fill="#ffd166" opacity="0.08" />
      </g>
      <g className="ill-burst" style={{ animationDelay: "-0.7s", animationDuration: "3.4s" }}>
        <circle cx="105" cy="140" r="30" fill="#ff8fb0" opacity="0.07" />
      </g>
      <g className="ill-burst" style={{ animationDelay: "-2s", animationDuration: "4.6s" }}>
        <circle cx="363" cy="182" r="28" fill="#ffd166" opacity="0.07" />
      </g>
      {/* 夜空微闪 + 升腾火星 */}
      <circle cx="300" cy="250" r="1.4" fill="#fff" opacity="0.6" className="ill-twinkle" style={{ animationDelay: "-1.5s" }} />
      <Sparkle x={530} y={210} s={0.3} color="#ffe9b8" o={0.65} className="ill-twinkle" style={{ animationDelay: "-2.1s" }} />
      {[0, -1.1, -2.2].map((d, i) => (
        <circle
          key={i}
          cx={340 + i * 14}
          cy={210 - i * 12}
          r="2"
          fill="#ffd166"
          className="ill-puff"
          style={{ animationDelay: `${d}s`, "--puff-o": "0.6", "--puff-x": "3px", "--puff-y": "-26px" } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** 8. 春日公园（花瓣微飘 + 柔和晨光） */
function SpringPark() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="春日公园">
      <defs>
        <radialGradient id="spring-sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <BitmapBase src="/scenes/spring-park.jpg" />
      <ellipse cx="380" cy="70" rx="170" ry="100" fill="url(#spring-sun-glow)" className="ill-glow" />
      {[0, 1.4, 2.8, 4.1, 5.3].map((d, i) => (
        <g
          key={i}
          transform={`translate(${110 + i * 95}, ${115 + (i % 2) * 35}) rotate(${i * 35})`}
        >
          <path
            d="M0,-4 C3,-4 5,-1 3,3 C1.5,5 0.5,4 0,2.5 C-0.5,4 -1.5,5 -3,3 C-5,-1 -3,-4 0,-4 Z"
            fill="#fbcfe8"
            className="ill-puff"
            style={{ animationDelay: `${d}s`, "--puff-o": "0.8", "--puff-x": "28px", "--puff-y": "38px" } as CSSProperties}
          />
        </g>
      ))}
    </svg>
  );
}

/** 9. 盛夏海风（微弱 SVG 水波微光 + 云影缓缓飘） */
function SummerBreeze() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="盛夏海风">
      <defs>
        <filter id="summer-water-ripple" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.012 0.045"
            numOctaves={1}
            seed={3}
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              dur="14s"
              values="0.012 0.045;0.015 0.055;0.012 0.045"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale={1.8}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <clipPath id="summer-sea-clip">
          <polygon points="180,181 600,181 600,360 390,360 295,258 215,212" />
        </clipPath>
      </defs>
      <g className="ill-kenburns">
        <image
          href="/scenes/summer-breeze.jpg"
          x="-12"
          y="-8"
          width="624"
          height="376"
          preserveAspectRatio="xMidYMid slice"
        />
        <image
          href="/scenes/summer-breeze.jpg"
          x="-12"
          y="-8"
          width="624"
          height="376"
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#summer-sea-clip)"
          filter="url(#summer-water-ripple)"
        />
      </g>
      <g className="ill-traverse" style={{ "--traverse-x": "-220px" } as CSSProperties}>
        <Cloud x={140} y={55} s={1.0} o={0.4} color="#ffffff" />
      </g>
    </svg>
  );
}

/** 10. 秋日银杏（金色矢量银杏叶轻飘） */
function AutumnGinkgo() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="秋日银杏">
      <BitmapBase src="/scenes/autumn-ginkgo.jpg" />
      {[0.2, 1.5, 2.7, 3.9, 5.1].map((d, i) => (
        <g
          key={i}
          transform={`translate(${100 + i * 98}, ${85 + (i % 3) * 22}) rotate(${-20 + i * 28})`}
        >
          <path
            d="M0,5 L0,1.5 C-4.5,0.5 -6.5,-3.5 -2.5,-5.5 C-1,-4 -0.3,-3 0,-4.8 C0.3,-3 1,-4 2.5,-5.5 C6.5,-3.5 4.5,0.5 0,1.5 Z"
            fill="#fbbf24"
            className="ill-puff"
            style={{ animationDelay: `${d}s`, "--puff-o": "0.82", "--puff-x": "20px", "--puff-y": "48px" } as CSSProperties}
          />
        </g>
      ))}
    </svg>
  );
}

/** 11. 冬夜暖灯（细雪缓落 + 路灯光晕呼吸） */
function SnowyLamp() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="冬夜暖灯">
      <defs>
        <radialGradient id="snow-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <BitmapBase src="/scenes/snowy-lamp.jpg" />
      <ellipse cx="412" cy="65" rx="95" ry="75" fill="url(#snow-lamp-glow)" className="ill-glow" />
      {[0, 0.9, 1.8, 2.7, 3.6, 4.5].map((d, i) => (
        <circle
          key={i}
          cx={70 + i * 92}
          cy={40 + (i % 2) * 30}
          r="2.2"
          fill="#ffffff"
          className="ill-puff"
          style={{ animationDelay: `${d}s`, "--puff-o": "0.7", "--puff-x": "-10px", "--puff-y": "60px" } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** 12. 独立书店（暖灯微光呼吸） */
function BookstoreCorner() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="独立书店">
      <defs>
        <radialGradient id="bookstore-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fed7aa" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#fed7aa" stopOpacity="0" />
        </radialGradient>
      </defs>
      <BitmapBase src="/scenes/bookstore-corner.jpg" />
      <ellipse cx="330" cy="95" rx="100" ry="68" fill="url(#bookstore-lamp-glow)" className="ill-glow" />
    </svg>
  );
}

/** 13. 书桌热饮（保留原图热气，仅加右侧台灯暖光微呼吸） */
function CoffeeDesk() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="书桌热饮">
      <defs>
        <radialGradient id="desk-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fdba74" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#fdba74" stopOpacity="0" />
        </radialGradient>
      </defs>
      <BitmapBase src="/scenes/coffee-desk.jpg" />
      <ellipse cx="475" cy="175" rx="95" ry="80" fill="url(#desk-lamp-glow)" className="ill-glow" />
    </svg>
  );
}

/** 14. 孔明灯夜空（暖灯微光缓升） */
function LanternSky() {
  return (
    <svg viewBox="0 0 600 360" className="w-full h-auto block" role="img" aria-label="孔明灯夜空">
      <BitmapBase src="/scenes/lantern-sky.jpg" />
      {[0.4, 1.9, 3.2].map((d, i) => (
        <circle
          key={i}
          cx={210 + i * 90}
          cy={230}
          r="2"
          fill="#fdba74"
          className="ill-puff"
          style={{ animationDelay: `${d}s`, "--puff-o": "0.55", "--puff-x": "3px", "--puff-y": "-32px" } as CSSProperties}
        />
      ))}
    </svg>
  );
}

export const SCENE_ART: SceneArt[] = [
  { id: "night-hills", label: "星空山丘 · 深夜的安宁", mood: "情绪 1-3", range: [1, 3], Component: NightHills },
  { id: "city-night", label: "城市夜景 · 独自打拼", mood: "情绪 2-4", range: [2, 4], Component: CityNight },
  { id: "rain-street", label: "雨天街灯 · 低谷被照亮", mood: "情绪 2-5", range: [2, 5], Component: RainStreet },
  { id: "train-window", label: "火车窗外 · 出发与远方", mood: "情绪 5-7", range: [5, 7], Component: TrainWindow },
  { id: "windowsill-plant", label: "窗台绿植 · 日常的小确幸", mood: "情绪 6-8", range: [6, 8], Component: WindowsillPlant },
  { id: "sea-dawn", label: "海上日出 · 走出低谷", mood: "情绪 7-9", range: [7, 9], Component: SeaDawn },
  { id: "fireworks", label: "烟火 · 高光时刻", mood: "情绪 8-10", range: [8, 10], Component: Fireworks },
  { id: "spring-park", label: "春日公园 · 轻风与新芽", mood: "情绪 6-8", range: [6, 8], Component: SpringPark },
  { id: "summer-breeze", label: "盛夏海风 · 晴朗与出发", mood: "情绪 7-9", range: [7, 9], Component: SummerBreeze },
  { id: "autumn-ginkgo", label: "秋日银杏 · 温柔沉淀", mood: "情绪 4-6", range: [4, 6], Component: AutumnGinkgo },
  { id: "snowy-lamp", label: "冬夜暖灯 · 静谧与陪伴", mood: "情绪 1-3", range: [1, 3], Component: SnowyLamp },
  { id: "bookstore-corner", label: "独立书店 · 独处的答案", mood: "情绪 3-5", range: [3, 5], Component: BookstoreCorner },
  { id: "coffee-desk", label: "书桌热饮 · 深夜的坚持", mood: "情绪 2-4", range: [2, 4], Component: CoffeeDesk },
  { id: "lantern-sky", label: "天灯夜空 · 心愿与奔赴", mood: "情绪 8-10", range: [8, 10], Component: LanternSky },
];

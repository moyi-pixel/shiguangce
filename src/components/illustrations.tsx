import type { CSSProperties, ReactElement, ReactNode } from "react";

/**
 * 场景插画库：纯 SVG 手绘，治愈系扁平卡通风 + 动态壁纸式微动效。
 * 每套带情绪适配区间，生成管道按 scene 关键词 + curve 匹配。
 * 渐变 id 均带唯一前缀，避免同页多 SVG 冲突。
 * 动效类（ill-*）定义在 globals.css，全部只动 transform/opacity。
 * 拟真约定：云鸟/窗外景用单向漂移带（Band，错位副本无缝循环），
 * 雨用整组下落的雨幕（RainBand），摩天轮座舱用 ill-counter 反转保持吊挂，
 * 炊烟用错峰 ill-puff 接力，室内灯光不闪、无风窗帘不摆。
 */

export interface SceneArt {
  id: string;
  label: string;
  mood: string;
  Component: () => ReactElement;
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
      <defs>
        <linearGradient id="nh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10152e" />
          <stop offset="0.55" stopColor="#28305a" />
          <stop offset="1" stopColor="#4d4878" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#nh-sky)" />
      {/* 银河带 */}
      <ellipse cx="300" cy="110" rx="360" ry="70" fill="#aab4e8" opacity="0.05" transform="rotate(-14 300 110)" />
      <ellipse cx="260" cy="90" rx="260" ry="36" fill="#dcd6ff" opacity="0.05" transform="rotate(-14 260 90)" />
      {/* 月亮 */}
      <g className="ill-glow">
        <circle cx="470" cy="86" r="72" fill="#f7f3da" opacity="0.05" />
        <circle cx="470" cy="86" r="52" fill="#f7f3da" opacity="0.08" />
      </g>
      <circle cx="470" cy="86" r="36" fill="#f7f3da" />
      <circle cx="456" cy="76" r="7" fill="#e7e0c2" opacity="0.75" />
      <circle cx="482" cy="98" r="5" fill="#e7e0c2" opacity="0.65" />
      <circle cx="474" cy="68" r="3.5" fill="#e7e0c2" opacity="0.5" />
      {/* 星星 */}
      <circle cx="70" cy="52" r="2" fill="#fff" opacity="0.9" className="ill-twinkle" />
      <circle cx="130" cy="110" r="1.5" fill="#fff" opacity="0.6" className="ill-twinkle" style={{ animationDelay: "-1.1s" }} />
      <circle cx="190" cy="44" r="2.2" fill="#fff" opacity="0.85" className="ill-twinkle" style={{ animationDelay: "-2.2s" }} />
      <circle cx="250" cy="130" r="1.4" fill="#fff" opacity="0.55" />
      <circle cx="300" cy="70" r="1.8" fill="#fff" opacity="0.8" className="ill-twinkle" style={{ animationDelay: "-0.6s" }} />
      <circle cx="340" cy="40" r="1.4" fill="#fff" opacity="0.6" />
      <circle cx="520" cy="170" r="1.5" fill="#fff" opacity="0.6" className="ill-twinkle" style={{ animationDelay: "-1.7s" }} />
      <circle cx="60" cy="150" r="1.4" fill="#fff" opacity="0.55" />
      <circle cx="380" cy="120" r="1.6" fill="#ffe9b8" opacity="0.75" className="ill-twinkle" style={{ animationDelay: "-2.8s" }} />
      <Sparkle x={215} y={95} s={0.5} o={0.95} className="ill-twinkle" />
      <Sparkle x={545} y={60} s={0.4} color="#ffe9b8" o={0.9} className="ill-twinkle" style={{ animationDelay: "-1.4s" }} />
      <Sparkle x={95} y={95} s={0.35} o={0.8} className="ill-twinkle" style={{ animationDelay: "-2.4s" }} />
      {/* 流星 */}
      <g className="ill-meteor">
        <path d="M240 30 L296 52" stroke="#fff" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
        <path d="M240 30 L262 38" stroke="#fff" strokeWidth="3" opacity="0.25" strokeLinecap="round" />
        <Sparkle x={302} y={55} s={0.35} o={0.9} />
      </g>
      {/* 远山（带轮廓光） */}
      <path d="M0 268 Q140 216 300 258 T600 244 V360 H0 Z" fill="#2b3460" />
      <path d="M0 268 Q140 216 300 258" fill="none" stroke="#7d84c4" strokeWidth="2" opacity="0.3" />
      {/* 中景山丘 + 松树 */}
      <path d="M0 300 Q170 254 330 292 T600 278 V360 H0 Z" fill="#222a4e" />
      <g fill="#1a2140">
        <path d="M96 300 l10 -22 l10 22 Z" />
        <path d="M112 304 l8 -18 l8 18 Z" />
        <path d="M536 292 l9 -20 l9 20 Z" />
      </g>
      {/* 近景山丘 */}
      <path d="M0 332 Q200 296 400 326 T600 312 V360 H0 Z" fill="#161d3a" />
      {/* 小屋 */}
      <g>
        <rect x="118" y="264" width="40" height="32" rx="2" fill="#2e3866" />
        <path d="M112 264 L138 246 L164 264 Z" fill="#3d4880" />
        <rect x="150" y="242" width="8" height="14" rx="2" fill="#2e3866" />
        {/* 炊烟：错峰小团接力上升消散 */}
        <g fill="#c9cef2">
          {[0, -1.1, -2.2].map((d, i) => (
            <circle
              key={i}
              cx="154"
              cy="240"
              r="3.2"
              className="ill-puff"
              style={{ animationDelay: `${d}s`, "--puff-o": "0.45", "--puff-x": "5px", "--puff-y": "-30px" } as CSSProperties}
            />
          ))}
        </g>
        <rect x="126" y="274" width="11" height="12" rx="1.5" fill="#ffd98a" />
        <path d="M131.5 274 v12 M126 280 h11" stroke="#2e3866" strokeWidth="1.6" />
        <g className="ill-glow">
          <circle cx="131.5" cy="280" r="12" fill="#ffd98a" opacity="0.1" />
        </g>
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
      <defs>
        <linearGradient id="cn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#413d6e" />
          <stop offset="1" stopColor="#242247" />
        </linearGradient>
        <linearGradient id="cn-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#cn-sky)" />
      <g className="ill-glow">
        <circle cx="92" cy="66" r="52" fill="#f3ecd4" opacity="0.07" />
      </g>
      <circle cx="92" cy="66" r="30" fill="#f3ecd4" opacity="0.9" />
      <circle cx="82" cy="58" r="6" fill="#e2dac0" opacity="0.6" />
      <circle cx="102" cy="76" r="4" fill="#e2dac0" opacity="0.5" />
      <circle cx="200" cy="50" r="1.8" fill="#fff" opacity="0.8" className="ill-twinkle" />
      <circle cx="260" cy="90" r="1.4" fill="#fff" opacity="0.6" />
      <circle cx="340" cy="44" r="2" fill="#fff" opacity="0.85" className="ill-twinkle" style={{ animationDelay: "-1.3s" }} />
      <circle cx="430" cy="70" r="1.5" fill="#fff" opacity="0.65" />
      <circle cx="560" cy="50" r="1.8" fill="#fff" opacity="0.8" className="ill-twinkle" style={{ animationDelay: "-2.5s" }} />
      <Sparkle x={305} y={92} s={0.45} o={0.9} className="ill-twinkle" style={{ animationDelay: "-0.8s" }} />
      <Sparkle x={490} y={110} s={0.35} color="#ffe9b8" o={0.8} className="ill-twinkle" style={{ animationDelay: "-1.9s" }} />
      {/* 后排楼宇 */}
      <g fill="#262852">
        <rect x="60" y="150" width="52" height="210" rx="3" />
        <rect x="150" y="120" width="48" height="240" rx="3" />
        <rect x="255" y="160" width="60" height="200" rx="3" />
        <rect x="400" y="130" width="50" height="230" rx="3" />
        <rect x="500" y="170" width="56" height="190" rx="3" />
        <path d="M410 130 a10 8 0 0 1 30 0 Z" />
      </g>
      <g fill="#1f2245">
        <rect x="100" y="185" width="46" height="175" rx="3" />
        <rect x="200" y="140" width="52" height="220" rx="3" />
        <rect x="316" y="110" width="58" height="250" rx="3" />
        <rect x="448" y="180" width="48" height="180" rx="3" />
        <rect x="540" y="200" width="60" height="160" rx="3" />
      </g>
      {/* 水塔与天线 */}
      <g fill="#1a1d3e">
        <rect x="205" y="118" width="22" height="16" rx="4" />
        <rect x="207" y="132" width="4" height="10" />
        <rect x="219" y="132" width="4" height="10" />
        <path d="M335 110 V64 M327 72 h16 M330 82 h10" stroke="#1a1d3e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>
      <g className="ill-glow" style={{ animationDuration: "2.4s" }}>
        <circle cx="335" cy="60" r="4" fill="#ff6b6b" />
        <circle cx="335" cy="60" r="9" fill="#ff6b6b" opacity="0.25" />
      </g>
      {/* 屋顶猫 */}
      <g fill="#141637">
        <ellipse cx="470" cy="176" rx="9" ry="6.5" />
        <circle cx="478" cy="169" r="5" />
        <path d="M474.5 166 l1.5 3 l3 -1 Z M479 165 l2.5 2.5 l2.5 -2 Z" />
        <path d="M461 176 q-8 2 -6 9" stroke="#141637" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      {/* 窗灯：亮度高低错落，稳定不闪 */}
      <g fill="#ffd98a">
        <rect x="70" y="166" width="7" height="9" rx="1" opacity="0.95" />
        <rect x="88" y="190" width="7" height="9" rx="1" opacity="0.7" />
        <rect x="70" y="220" width="7" height="9" rx="1" opacity="0.8" />
        <rect x="212" y="156" width="7" height="9" rx="1" opacity="0.9" />
        <rect x="230" y="186" width="7" height="9" rx="1" opacity="0.75" />
        <rect x="212" y="220" width="7" height="9" rx="1" opacity="0.65" />
        <rect x="266" y="176" width="7" height="9" rx="1" opacity="0.9" />
        <rect x="292" y="206" width="7" height="9" rx="1" opacity="0.7" />
        <rect x="328" y="126" width="7" height="9" rx="1" opacity="0.95" />
        <rect x="350" y="158" width="7" height="9" rx="1" opacity="0.7" />
        <rect x="328" y="196" width="7" height="9" rx="1" opacity="0.8" />
        <rect x="410" y="146" width="7" height="9" rx="1" opacity="0.85" />
        <rect x="432" y="178" width="7" height="9" rx="1" opacity="0.65" />
        <rect x="410" y="212" width="7" height="9" rx="1" opacity="0.9" />
        <rect x="460" y="196" width="7" height="9" rx="1" opacity="0.7" />
        <rect x="552" y="216" width="7" height="9" rx="1" opacity="0.9" />
        <rect x="576" y="246" width="7" height="9" rx="1" opacity="0.6" />
        <rect x="170" y="136" width="7" height="9" rx="1" opacity="0.8" />
      </g>
      {/* 亮着的电视（屏幕噪点微闪，冷光） */}
      <g>
        <rect x="112" y="214" width="9" height="10" rx="1" fill="#9be7ff" opacity="0.9" className="ill-shimmer" style={{ animationDuration: "1.8s" }} />
        <g className="ill-glow" style={{ animationDuration: "3.4s" }}>
          <rect x="106" y="208" width="21" height="22" rx="4" fill="#9be7ff" opacity="0.12" />
        </g>
      </g>
      {/* 街面光雾 */}
      <g className="ill-glow" style={{ animationDuration: "6s" }}>
        <rect y="290" width="600" height="70" fill="url(#cn-haze)" />
        <ellipse cx="300" cy="352" rx="340" ry="18" fill="#ffd98a" opacity="0.05" />
      </g>
      <rect y="352" width="600" height="8" fill="#10122b" />
    </svg>
  );
}

function RainStreet() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="雨天街灯">
      <defs>
        <linearGradient id="rs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#66767d" />
          <stop offset="1" stopColor="#9aaeb3" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#rs-sky)" />
      {/* 远处雨雾 */}
      <rect y="60" width="600" height="240" fill="#c9d8db" opacity="0.14" />
      {/* 楼 */}
      <g>
        <rect x="380" y="84" width="122" height="216" fill="#49575d" rx="2" />
        <rect x="512" y="136" width="88" height="164" fill="#404d52" rx="2" />
        <g fill="#3a464b">
          <rect x="402" y="112" width="17" height="24" rx="2.5" />
          <rect x="440" y="144" width="17" height="24" rx="2.5" />
          <rect x="420" y="186" width="17" height="24" rx="2.5" />
          <rect x="458" y="220" width="17" height="24" rx="2.5" />
          <rect x="532" y="166" width="15" height="22" rx="2.5" />
          <rect x="562" y="206" width="15" height="22" rx="2.5" />
        </g>
        <g fill="#ffd98a">
          <rect x="404" y="114" width="13" height="18" rx="2" opacity="0.9" />
          <rect x="442" y="146" width="13" height="18" rx="2" opacity="0.75" />
          <rect x="460" y="222" width="13" height="18" rx="2" opacity="0.85" />
          <rect x="534" y="168" width="11" height="16" rx="2" opacity="0.7" />
        </g>
        <rect x="422" y="188" width="13" height="18" rx="2" fill="#9be7ff" opacity="0.8" />
      </g>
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
      {/* 路灯 */}
      <g>
        <g className="ill-glow" style={{ animationDuration: "5.2s" }}>
          <circle cx="150" cy="132" r="70" fill="#ffcf8a" opacity="0.07" />
        </g>
        <g className="ill-glow" style={{ animationDelay: "-1.2s", animationDuration: "5.2s" }}>
          <circle cx="150" cy="132" r="48" fill="#ffcf8a" opacity="0.12" />
        </g>
        <g className="ill-glow" style={{ animationDelay: "-2.4s", animationDuration: "5.2s" }}>
          <circle cx="150" cy="132" r="28" fill="#ffcf8a" opacity="0.18" />
        </g>
        <path d="M150 150 V298" stroke="#2f3a3e" strokeWidth="6" strokeLinecap="round" />
        <path d="M150 298 q0 8 10 8" stroke="#2f3a3e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M136 120 q14 -18 28 0 l-4 8 q-10 -10 -20 0 Z" fill="#ffdda0" />
        <path d="M150 112 a9 9 0 0 1 9 9 h-18 a9 9 0 0 1 9 -9" fill="#ffe9c2" />
        <g className="ill-glow" style={{ animationDelay: "-0.6s", animationDuration: "5.2s" }}>
          <polygon points="150,124 118,296 182,296" fill="#ffcf8a" opacity="0.1" />
        </g>
      </g>
      {/* 打伞的人（围巾点缀） */}
      <g>
        <path d="M262 208 a44 30 0 0 1 88 0 q-6 5 -11 0 q-5 6 -11 0 q-6 6 -11 0 q-6 6 -11 0 q-6 6 -11 0 q-6 5 -11 0 q-6 5 -11 0 q-6 6 -11 0 Z" fill="#31404a" />
        <path d="M304 208 v9" stroke="#31404a" strokeWidth="4" strokeLinecap="round" />
        <circle cx="305" cy="230" r="10.5" fill="#2b3841" />
        <path d="M305 240 q-11 4 -11 32 q0 14 7.5 19 l5 -22 l5 22 q7.5 -5 7.5 -19 q0 -28 -14 -32" fill="#2b3841" />
        <path d="M296 246 h18 l-2 8 h-14 Z" fill="#e8735a" />
        <rect x="296" y="286" width="9" height="12" rx="3" fill="#22303a" />
        <rect x="306" y="286" width="9" height="12" rx="3" fill="#22303a" />
      </g>
      {/* 积水与涟漪 + 纸船 */}
      <rect y="300" width="600" height="60" fill="#5b6a70" />
      <g>
        <ellipse cx="150" cy="318" rx="36" ry="8" fill="#ffcf8a" opacity="0.2" />
        <ellipse cx="150" cy="318" rx="20" ry="4.5" fill="none" stroke="#ffe3b0" strokeWidth="1.2" opacity="0.4" className="ill-ripple" />
        <ellipse cx="150" cy="318" rx="30" ry="6.5" fill="none" stroke="#ffe3b0" strokeWidth="1" opacity="0.25" className="ill-ripple" style={{ animationDelay: "-1.4s" }} />
      </g>
      <g className="ill-bob" style={{ animationDelay: "-1.1s", animationDuration: "4s" }}>
        <ellipse cx="330" cy="330" rx="46" ry="9" fill="#31404a" opacity="0.3" />
        <path d="M310 322 h40 l-8 10 h-24 Z" fill="#f6f1e7" />
        <path d="M330 322 l0 -12 l20 12 Z" fill="#efe7d8" />
        <path d="M310 322 l20 -12 l0 12 Z" fill="#e3dccb" />
      </g>
      <ellipse cx="470" cy="324" rx="30" ry="6" fill="#dfe9ec" opacity="0.16" />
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
        <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3f2" />
          <stop offset="1" stopColor="#eef7e6" />
        </linearGradient>
        <clipPath id="tw-win">
          <rect x="80" y="42" width="440" height="230" rx="24" />
        </clipPath>
      </defs>
      <rect width="600" height="360" fill="#4b4237" />
      {/* 车厢壁细节 */}
      <path d="M0 20 H600" stroke="#5b5145" strokeWidth="3" opacity="0.7" />
      <rect x="250" y="8" width="100" height="14" rx="7" fill="#443c31" />
      <rect x="255" y="10" width="90" height="10" rx="5" fill="#57503f" opacity="0.6" />
      {/* 窗外风景：行进中的火车，远景慢、近景快分层滚动 */}
      <g clipPath="url(#tw-win)">
        <rect x="80" y="42" width="440" height="230" fill="url(#tw-sky)" />
        <Band dist={440} duration="52s">
          <Cloud x={210} y={86} s={0.9} o={0.95} />
          <Cloud x={430} y={112} s={0.7} o={0.8} />
        </Band>
        <Band dist={440} duration="76s" delay="-24s">
          <g stroke="#7a9bb8" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M330 70 q8 -9 16 0 q8 -9 16 0" />
            <path d="M150 130 q6 -7 12 0 q6 -7 12 0" />
          </g>
        </Band>
        {/* 远山（最慢） */}
        <Band dist={440} duration="34s">
          <path d="M80 190 Q200 168 320 190 T520 190 V272 H80 Z" fill="#9ec27b" />
        </Band>
        {/* 中景田地 + 树 */}
        <Band dist={440} duration="20s">
          <g>
            <path d="M80 220 Q200 202 320 220 T520 220 V272 H80 Z" fill="#c9dd8f" />
            <circle cx="150" cy="210" r="9" fill="#5d8a58" />
            <rect x="148" y="216" width="4" height="8" fill="#6b5a43" />
            <circle cx="410" cy="216" r="11" fill="#699860" />
            <rect x="407.5" y="223" width="5" height="9" fill="#6b5a43" />
            <circle cx="470" cy="208" r="7" fill="#5d8a58" />
            <rect x="468" y="213" width="4" height="7" fill="#6b5a43" />
          </g>
        </Band>
        {/* 近景草坡 + 干草垛（最快） */}
        <Band dist={440} duration="11s">
          <g>
            <path d="M80 250 Q260 234 520 250 V272 H80 Z" fill="#7ba86a" />
            <g fill="#e3d9a2">
              <path d="M280 250 a14 10 0 0 1 28 0 Z" />
              <path d="M320 254 a11 8 0 0 1 22 0 Z" opacity="0.9" />
            </g>
          </g>
        </Band>
      </g>
      {/* 窗框 + 高光 */}
      <rect x="80" y="42" width="440" height="230" rx="24" fill="none" stroke="#37312a" strokeWidth="13" />
      <rect x="88" y="50" width="424" height="214" rx="18" fill="none" stroke="#6a5f50" strokeWidth="2.5" opacity="0.55" />
      <path d="M110 60 L210 60 M110 60 L110 130" stroke="#ffffff" strokeWidth="3" opacity="0.18" strokeLinecap="round" />
      <polygon points="130,272 320,272 250,360 90,360" fill="#fff8e6" opacity="0.09" />
      {/* 座椅 */}
      <path d="M0 360 Q40 322 120 342 Q170 352 176 360 Z" fill="#2e2a24" />
      <path d="M14 344 Q60 322 118 338" stroke="#443d33" strokeWidth="3" fill="none" opacity="0.8" />
      {/* 小桌板 + 咖啡（热气三缕错峰升腾） */}
      <rect x="352" y="298" width="248" height="15" rx="7.5" fill="#5b5145" />
      <rect x="352" y="298" width="248" height="5" rx="2.5" fill="#6d6354" opacity="0.7" />
      <g>
        <path d="M438 298 q3 -20 12 -20 q9 0 12 20" fill="none" stroke="#e8e2d6" strokeWidth="5" />
        <rect x="444" y="280" width="24" height="19" rx="5" fill="#f6f1e7" />
        <rect x="444" y="280" width="24" height="5" rx="2.5" fill="#8a7a5e" opacity="0.5" />
        <g stroke="#fff" strokeWidth="2.4" fill="none" opacity="0.55" strokeLinecap="round">
          {[0, -0.9, -1.8].map((d, i) => (
            <path key={i} d="M452 264 q4 -7 0 -11 q-4 -4 0 -8" className="ill-steam" style={{ animationDelay: `${d}s` }} />
          ))}
          <path d="M462 264 q4 -7 0 -11" className="ill-steam" style={{ animationDelay: "-1.4s" }} />
        </g>
        <g className="ill-bob" style={{ animationDuration: "2.8s" }}>
          <path d="M453 250 c-2 -3 2 -6 4 -3 c2 -3 6 0 4 3 c-2 3 -6 4 -8 0 Z" fill="#e8735a" opacity="0.8" />
        </g>
      </g>
    </svg>
  );
}

function WindowsillPlant() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="窗台绿植">
      <defs>
        <linearGradient id="wp-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8ea" />
          <stop offset="1" stopColor="#ffdfba" />
        </linearGradient>
        <clipPath id="wp-win">
          <rect x="60" y="30" width="480" height="250" rx="12" />
        </clipPath>
      </defs>
      <rect width="600" height="360" fill="url(#wp-bg)" />
      {/* 墙面细点纹理 */}
      <g fill="#e8c79a" opacity="0.35">
        <circle cx="40" cy="40" r="1.6" />
        <circle cx="580" cy="70" r="1.4" />
        <circle cx="30" cy="330" r="1.5" />
        <circle cx="585" cy="320" r="1.6" />
        <circle cx="575" cy="200" r="1.3" />
      </g>
      {/* 窗外景：天空、太阳（光晕呼吸）、云鸟单向漂移 */}
      <g clipPath="url(#wp-win)">
        <rect x="60" y="30" width="480" height="250" fill="#cfe8ef" />
        <g className="ill-glow" style={{ animationDuration: "6s" }}>
          <circle cx="430" cy="108" r="58" fill="#fff3c4" opacity="0.35" />
        </g>
        <circle cx="430" cy="108" r="34" fill="#fff3c4" />
        <g stroke="#ffe9a8" strokeWidth="4" strokeLinecap="round" opacity="0.75">
          <path d="M430 56 v-12" />
          <path d="M430 160 v12" />
          <path d="M378 108 h-12" />
          <path d="M482 108 h12" />
          <path d="M394 72 l-9 -9" />
          <path d="M466 72 l9 -9" />
          <path d="M394 144 l-9 9" />
          <path d="M466 144 l9 9" />
        </g>
        <Band dist={480} duration="58s">
          <Cloud x={190} y={86} s={0.85} o={0.9} />
        </Band>
        <Band dist={480} duration="80s" delay="-30s">
          <g stroke="#8fb6cf" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M120 150 q7 -8 14 0 q7 -8 14 0" />
            <path d="M330 60 q6 -7 12 0 q6 -7 12 0" />
          </g>
        </Band>
      </g>
      {/* 串灯 */}
      <path d="M70 44 Q300 78 530 44" stroke="#a8865c" strokeWidth="2" fill="none" />
      <g>
        {[
          [130, 52],
          [215, 62],
          [300, 66],
          [385, 62],
          [470, 52],
        ].map(([x, y], i) => (
          <g key={i} className="ill-glow" style={{ animationDelay: `${-i * 0.8}s`, animationDuration: "4.8s" }}>
            <circle cx={x} cy={y + 6} r="5.5" fill="#ffd98a" opacity="0.35" />
            <circle cx={x} cy={y + 6} r="3.2" fill="#ffd166" />
          </g>
        ))}
      </g>
      {/* 窗框 */}
      <rect x="60" y="30" width="480" height="250" rx="12" fill="none" stroke="#b98a5a" strokeWidth="15" />
      <path d="M300 30 V280 M60 155 H540" stroke="#b98a5a" strokeWidth="10" />
      <rect x="67" y="37" width="466" height="236" rx="8" fill="none" stroke="#cf9f6e" strokeWidth="2.5" opacity="0.6" />
      {/* 纱帘（无风静止） */}
      <g>
        <path d="M488 36 Q470 120 486 200 Q496 250 480 278 L532 278 Q520 200 530 120 Q536 60 532 36 Z" fill="#ffffff" opacity="0.4" />
        <path d="M500 36 Q492 140 502 278" stroke="#ffffff" strokeWidth="2" opacity="0.5" fill="none" />
      </g>
      {/* 阳光光束 + 尘埃（光柱里缓缓浮沉） */}
      <polygon points="300,66 580,360 350,360" fill="#ffd98a" opacity="0.25" />
      <g fill="#ffffff" opacity="0.65">
        <circle cx="330" cy="100" r="2.5" className="ill-bob" />
        <circle cx="360" cy="140" r="2" className="ill-bob" style={{ animationDelay: "-1.2s", animationDuration: "4.4s" }} />
        <circle cx="322" cy="180" r="1.8" className="ill-bob" style={{ animationDelay: "-2.1s" }} />
        <circle cx="352" cy="216" r="2.2" className="ill-bob" style={{ animationDelay: "-0.6s", animationDuration: "5s" }} />
        <circle cx="410" cy="188" r="1.6" className="ill-bob" style={{ animationDelay: "-3s" }} />
      </g>
      {/* 窗台 */}
      <rect x="0" y="280" width="600" height="26" rx="7" fill="#c9986a" />
      <rect x="0" y="286" width="600" height="5" rx="2.5" fill="#dbaa79" opacity="0.8" />
      <rect x="0" y="306" width="600" height="54" fill="#efe0c8" />
      <path d="M0 306 H600" stroke="#d9c3a2" strokeWidth="2" />
      {/* 龟背竹盆栽（叶子轻摇） */}
      <g>
        <rect x="124" y="256" width="50" height="28" rx="5" fill="#cf7350" />
        <rect x="120" y="250" width="58" height="11" rx="4" fill="#b85f40" />
        <rect x="120" y="250" width="58" height="4" rx="2" fill="#d98a68" opacity="0.7" />
        <g className="ill-sway">
          <path d="M150 280 q-30 -48 -6 -80 q12 -16 14 -38 q5 30 18 46 q18 26 -4 72 Z" fill="#6fa06a" />
          <path d="M150 280 q-8 -44 6 -76" stroke="#5d8a58" strokeWidth="3.4" fill="none" />
          <path d="M136 236 q-4 -10 6 -16 M158 222 q2 -10 -6 -18" stroke="#5d8a58" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M124 212 q-18 -4 -24 -20 q18 -2 28 10 Z" fill="#8bbd7f" />
          <path d="M170 206 q18 -6 22 -22 q-18 0 -28 12 Z" fill="#8bbd7f" />
        </g>
      </g>
      {/* 垂吊绿萝（藤蔓轻摆） */}
      <g>
        <rect x="352" y="254" width="54" height="28" rx="5" fill="#f2e2c8" />
        <rect x="352" y="254" width="54" height="6" rx="3" fill="#e0cba6" />
        <g className="ill-sway" style={{ animationDelay: "-2.2s", animationDuration: "6.5s" }}>
          <path d="M370 254 q-2 26 -14 34 M386 254 q6 24 20 30 M398 254 q0 18 10 24" stroke="#6fa06a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <g fill="#8bbd7f">
            <ellipse cx="356" cy="292" rx="6" ry="4.5" />
            <ellipse cx="406" cy="286" rx="6" ry="4.5" />
            <ellipse cx="409" cy="264" rx="5" ry="4" />
            <ellipse cx="366" cy="272" rx="5" ry="4" />
          </g>
        </g>
      </g>
      {/* 小仙人掌 */}
      <g>
        <path d="M470 262 v-30 a9 9 0 0 1 18 0 v30 Z" fill="#7fae74" />
        <path d="M476 262 v-28 M482 262 v-26" stroke="#93c287" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="479" cy="228" r="4.5" fill="#e8735a" />
        <circle cx="479" cy="228" r="2" fill="#ffc2b0" />
        <rect x="462" y="258" width="34" height="24" rx="4" fill="#d9a05e" />
        <rect x="462" y="258" width="34" height="5" rx="2.5" fill="#eab878" />
      </g>
      {/* 马克杯（热气三缕错峰） */}
      <g>
        <rect x="240" y="262" width="26" height="20" rx="4" fill="#ffffff" />
        <path d="M266 268 a7 7 0 1 1 0 10" fill="none" stroke="#ffffff" strokeWidth="3.4" />
        <circle cx="253" cy="270" r="5" fill="#8a5a3c" />
        <g stroke="#fff" strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round">
          {[0, -0.9, -1.8].map((d, i) => (
            <path key={i} d="M253 256 q3 -5 0 -8" className="ill-steam" style={{ animationDelay: `${d}s` }} />
          ))}
          <path d="M247 256 q3 -5 0 -8 M259 256 q3 -5 0 -8" className="ill-steam" style={{ animationDelay: "-1.3s" }} />
        </g>
      </g>
      {/* 蝴蝶（游走折线 + 左右翅扇动） */}
      <g transform="translate(268 218) rotate(-14)">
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
    </svg>
  );
}

function SeaDawn() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="海上日出">
      <defs>
        <linearGradient id="sd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8471b8" />
          <stop offset="0.5" stopColor="#ff9e7d" />
          <stop offset="1" stopColor="#ffd9a0" />
        </linearGradient>
        <linearGradient id="sd-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2825f" />
          <stop offset="1" stopColor="#8d5f8f" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#sd-sky)" />
      {/* 远近两层云（单向漂移，近层更快） */}
      <Band dist={600} duration="90s" delay="-30s">
        <g fill="#b79ad1" opacity="0.4">
          <ellipse cx="120" cy="64" rx="70" ry="12" />
          <ellipse cx="470" cy="46" rx="60" ry="10" />
        </g>
      </Band>
      <Band dist={600} duration="60s" delay="-10s">
        <g fill="#ffc2b0" opacity="0.75">
          <ellipse cx="180" cy="120" rx="56" ry="11" />
          <ellipse cx="206" cy="112" rx="30" ry="9" />
          <ellipse cx="420" cy="96" rx="44" ry="9" />
          <ellipse cx="396" cy="88" rx="24" ry="7" />
        </g>
      </Band>
      <Band dist={600} duration="42s" delay="-18s">
        <g stroke="#5c4a80" strokeWidth="2.6" fill="none" strokeLinecap="round">
          <path d="M140 150 q9 -10 18 0 q9 -10 18 0" />
          <path d="M220 128 q7 -8 14 0 q7 -8 14 0" />
        </g>
      </Band>
      {/* 太阳与光晕 */}
      <g className="ill-glow" style={{ animationDuration: "7s" }}>
        <circle cx="300" cy="212" r="88" fill="#fff1c9" opacity="0.1" />
        <circle cx="300" cy="212" r="62" fill="#fff1c9" opacity="0.2" />
        <circle cx="300" cy="212" r="42" fill="#fff1c9" opacity="0.35" />
      </g>
      <circle cx="300" cy="212" r="27" fill="#fff7dd" />
      <Sparkle x={228} y={168} s={0.4} color="#fff3c4" o={0.85} className="ill-twinkle" />
      <Sparkle x={372} y={190} s={0.3} color="#fff3c4" o={0.7} className="ill-twinkle" style={{ animationDelay: "-1.6s" }} />
      {/* 海面 */}
      <rect y="228" width="600" height="132" fill="url(#sd-sea)" />
      <path d="M0 228 H600" stroke="#ffe6b3" strokeWidth="2.5" opacity="0.6" />
      {/* 碎金倒影 */}
      <g fill="#ffe6b3">
        <rect x="288" y="240" width="24" height="6" rx="3" opacity="0.85" className="ill-shimmer" style={{ animationDuration: "3s" }} />
        <rect x="282" y="254" width="36" height="6" rx="3" opacity="0.6" className="ill-shimmer" style={{ animationDelay: "-0.6s", animationDuration: "3s" }} />
        <rect x="292" y="270" width="28" height="6" rx="3" opacity="0.5" className="ill-shimmer" style={{ animationDelay: "-1.2s", animationDuration: "3s" }} />
        <rect x="278" y="288" width="40" height="6" rx="3" opacity="0.4" className="ill-shimmer" style={{ animationDelay: "-1.8s", animationDuration: "3s" }} />
        <rect x="290" y="308" width="26" height="5" rx="2.5" opacity="0.3" className="ill-shimmer" style={{ animationDelay: "-2.4s", animationDuration: "3s" }} />
      </g>
      <g stroke="#ffdfae" strokeWidth="2.6" strokeLinecap="round" opacity="0.5">
        <path d="M140 262 h52" className="ill-shimmer" style={{ animationDelay: "-0.3s" }} />
        <path d="M430 280 h42" className="ill-shimmer" style={{ animationDelay: "-1.7s" }} />
        <path d="M180 300 h38" className="ill-shimmer" style={{ animationDelay: "-2.9s" }} />
        <path d="M470 312 h30" className="ill-shimmer" style={{ animationDelay: "-1.1s" }} />
      </g>
      <g stroke="#c08aa8" strokeWidth="2.2" strokeLinecap="round" opacity="0.4">
        <path d="M90 280 h34" className="ill-shimmer" style={{ animationDelay: "-2.2s", animationDuration: "4.6s" }} />
        <path d="M500 258 h30" className="ill-shimmer" style={{ animationDelay: "-0.9s", animationDuration: "4.6s" }} />
        <path d="M120 336 h26" className="ill-shimmer" style={{ animationDelay: "-3.5s", animationDuration: "4.6s" }} />
      </g>
      <Sparkle x={200} y={276} s={0.3} o={0.6} className="ill-twinkle" style={{ animationDelay: "-2s" }} />
      <Sparkle x={420} y={300} s={0.26} color="#ffe6b3" o={0.55} className="ill-twinkle" style={{ animationDelay: "-1s" }} />
      {/* 小帆船（浮沉 + 摇摆） */}
      <g className="ill-bob" style={{ animationDelay: "-1.5s", animationDuration: "5s" }}>
        <g className="ill-rock">
          <path d="M96 236 q12 8 24 0 l-4 10 q-8 4 -16 0 Z" fill="#5c4a80" />
          <path d="M108 236 v-26 l16 22 Z" fill="#7a67a8" />
          <path d="M106 236 v-20 l-12 18 Z" fill="#9d8bc4" />
        </g>
        <path d="M84 248 h52" stroke="#4a3a68" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
      </g>
      {/* 远处小岛 */}
      <path d="M520 226 q14 -14 30 0 Z" fill="#6b5a94" opacity="0.8" />
    </svg>
  );
}

function Fireworks() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="烟火">
      <defs>
        <linearGradient id="fw-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16173a" />
          <stop offset="1" stopColor="#2e2254" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#fw-night)" />
      <circle cx="70" cy="60" r="1.5" fill="#fff" opacity="0.6" className="ill-twinkle" />
      <circle cx="130" cy="210" r="1.3" fill="#fff" opacity="0.5" />
      <circle cx="300" cy="190" r="1.6" fill="#fff" opacity="0.6" className="ill-twinkle" style={{ animationDelay: "-1.5s" }} />
      <circle cx="548" cy="66" r="1.4" fill="#fff" opacity="0.6" />
      <circle cx="466" cy="46" r="1.3" fill="#fff" opacity="0.5" className="ill-twinkle" style={{ animationDelay: "-2.7s" }} />
      <Sparkle x={252} y={200} s={0.35} o={0.7} className="ill-twinkle" style={{ animationDelay: "-0.9s" }} />
      <Sparkle x={530} y={120} s={0.3} color="#ffe9b8" o={0.65} className="ill-twinkle" style={{ animationDelay: "-2.1s" }} />
      {/* 金色牡丹（呼吸缩放） */}
      <g className="ill-burst">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r1 = 16;
          const r2 = 46 + (i % 3) * 10;
          return (
            <g key={i}>
              <path
                d={`M${170 + Math.cos(a) * r1} ${110 + Math.sin(a) * r1} L${170 + Math.cos(a) * r2} ${110 + Math.sin(a) * r2}`}
                stroke="#ffd166"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.9"
              />
              <circle cx={170 + Math.cos(a) * (r2 + 8)} cy={110 + Math.sin(a) * (r2 + 8)} r="2.6" fill="#ffd166" opacity="0.75" />
            </g>
          );
        })}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.4;
          return (
            <path
              key={i}
              d={`M${170 + Math.cos(a) * 6} ${110 + Math.sin(a) * 6} L${170 + Math.cos(a) * 20} ${110 + Math.sin(a) * 20}`}
              stroke="#fff3c4"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.8"
            />
          );
        })}
        <circle cx="170" cy="110" r="5" fill="#fff" opacity="0.95" />
        <circle cx="170" cy="110" r="12" fill="#fff3c4" opacity="0.25" />
      </g>
      {/* 玫红垂柳 */}
      <g className="ill-burst" style={{ animationDelay: "-1.4s", animationDuration: "5s" }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const r = 40 + (i % 2) * 12;
          const x1 = 380 + Math.cos(a) * 12;
          const y1 = 84 + Math.sin(a) * 12;
          const x2 = 380 + Math.cos(a) * r;
          const y2 = 84 + Math.sin(a) * r;
          const drop = 10 + (i % 3) * 6;
          return (
            <g key={i}>
              <path
                d={`M${x1} ${y1} L${x2} ${y2} q2 8 -2 ${drop}`}
                stroke="#ff5d8f"
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
                opacity="0.85"
              />
              <circle cx={x2 - 2} cy={y2 + drop} r="2.2" fill="#ff8fb0" opacity="0.7" />
            </g>
          );
        })}
        <circle cx="380" cy="84" r="4.5" fill="#fff" opacity="0.95" />
      </g>
      {/* 青色小双重环 */}
      <g className="ill-burst" style={{ animationDelay: "-2.6s" }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <g key={i}>
              <path
                d={`M${486 + Math.cos(a) * 10} ${172 + Math.sin(a) * 10} L${486 + Math.cos(a) * 34} ${172 + Math.sin(a) * 34}`}
                stroke="#4dd0e1"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.85"
              />
              <circle cx={486 + Math.cos(a) * 42} cy={172 + Math.sin(a) * 42} r="2" fill="#4dd0e1" opacity="0.7" />
            </g>
          );
        })}
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + 0.5;
          return (
            <circle key={i} cx={486 + Math.cos(a) * 16} cy={172 + Math.sin(a) * 16} r="1.8" fill="#a5f2fb" opacity="0.8" />
          );
        })}
        <circle cx="486" cy="172" r="3.5" fill="#fff" opacity="0.9" />
      </g>
      {/* 远处小烟花 */}
      <g className="ill-burst" style={{ animationDelay: "-0.7s", animationDuration: "3.4s" }}>
        <g stroke="#ffd166" strokeWidth="1.8" strokeLinecap="round" opacity="0.6">
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <path
                key={i}
                d={`M${252 + Math.cos(a) * 5} ${56 + Math.sin(a) * 5} L${252 + Math.cos(a) * 18} ${56 + Math.sin(a) * 18}`}
              />
            );
          })}
        </g>
      </g>
      {/* 摩天轮剪影（缓慢旋转；座舱反转保持吊挂） */}
      <g className="ill-spin">
        <g stroke="#101229" fill="none">
          <circle cx="540" cy="252" r="34" strokeWidth="3" />
          <circle cx="540" cy="252" r="24" strokeWidth="1.4" opacity="0.8" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <path key={i} d={`M540 252 L${540 + Math.cos(a) * 34} ${252 + Math.sin(a) * 34}`} strokeWidth="1.4" />
            );
          })}
        </g>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const px = (540 + Math.cos(a) * 34).toFixed(1);
          const py = (252 + Math.sin(a) * 34).toFixed(1);
          return (
            <g key={i} transform={`translate(${px} ${py})`}>
              <g className="ill-counter">
                <path d="M0 0 V3.5" stroke="#101229" strokeWidth="1.4" />
                <rect x="-4" y="3.5" width="8" height="6.5" rx="1.5" fill="#101229" />
              </g>
            </g>
          );
        })}
      </g>
      <g stroke="#101229" fill="none">
        <path d="M540 252 L522 298 M540 252 L558 298" strokeWidth="3" />
        <path d="M516 298 h48" strokeWidth="2.4" />
      </g>
      <g className="ill-glow" style={{ animationDuration: "6.5s" }}>
        <circle cx="540" cy="252" r="44" fill="#ffd166" opacity="0.05" />
      </g>
      {/* 城市剪影（窗灯稳定） */}
      <g fill="#12132e">
        <rect x="0" y="288" width="88" height="72" rx="2" />
        <rect x="96" y="308" width="66" height="52" rx="2" />
        <rect x="170" y="298" width="58" height="62" rx="2" />
        <rect x="238" y="316" width="86" height="44" rx="2" />
        <rect x="332" y="296" width="62" height="64" rx="2" />
        <rect x="404" y="312" width="76" height="48" rx="2" />
        <path d="M28 288 l12 -20 l12 20 Z" />
        <path d="M352 296 l10 -16 l10 16 Z" />
      </g>
      <g fill="#ffd98a" opacity="0.9">
        <rect x="14" y="300" width="5" height="6" rx="1" />
        <rect x="50" y="314" width="5" height="6" rx="1" />
        <rect x="112" y="320" width="5" height="6" rx="1" />
        <rect x="190" y="310" width="5" height="6" rx="1" />
        <rect x="270" y="328" width="5" height="6" rx="1" />
        <rect x="300" y="328" width="5" height="6" rx="1" />
        <rect x="352" y="310" width="5" height="6" rx="1" />
        <rect x="420" y="324" width="5" height="6" rx="1" />
      </g>
      <rect x="188" y="304" width="5" height="6" rx="1" fill="#9be7ff" opacity="0.85" />
      {/* 看烟花的人和小狗 */}
      <g fill="#0d0e24">
        <circle cx="86" cy="322" r="7" />
        <path d="M86 329 q-8 3 -8 22 q0 8 5 9 l3 -13 l3 13 q5 -1 5 -9 q0 -19 -8 -22" />
        <circle cx="106" cy="330" r="5" />
        <path d="M106 335 q-6 2 -6 16 q0 6 4 7 l2 -10 l2 10 q4 -1 4 -7 q0 -14 -6 -16" />
        <ellipse cx="124" cy="352" rx="7" ry="5" />
        <circle cx="130" cy="346" r="3.4" />
        <path d="M128 343 l1.5 2.5 l3 -1 Z M132.5 342.5 l2.5 2 l2.5 -1.5 Z" />
        <path d="M117 352 q-3 -4 -1 -8" stroke="#0d0e24" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export const SCENE_ART: SceneArt[] = [
  { id: "night-hills", label: "星空山丘 · 深夜的安宁", mood: "情绪 1-3", Component: NightHills },
  { id: "city-night", label: "城市夜景 · 独自打拼", mood: "情绪 2-4", Component: CityNight },
  { id: "rain-street", label: "雨天街灯 · 低谷被照亮", mood: "情绪 2-5", Component: RainStreet },
  { id: "train-window", label: "火车窗外 · 出发与远方", mood: "情绪 5-7", Component: TrainWindow },
  { id: "windowsill-plant", label: "窗台绿植 · 日常的小确幸", mood: "情绪 6-8", Component: WindowsillPlant },
  { id: "sea-dawn", label: "海上日出 · 走出低谷", mood: "情绪 7-9", Component: SeaDawn },
  { id: "fireworks", label: "烟火 · 高光时刻", mood: "情绪 8-10", Component: Fireworks },
];

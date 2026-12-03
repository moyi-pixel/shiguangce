import type { ReactElement } from "react";

/**
 * 场景插画库：纯 SVG 手绘样稿，统一扁平柔和风。
 * 每套带情绪适配区间，生成管道按 scene 关键词 + curve 匹配。
 * 注意：各套渐变 id 均带唯一前缀，避免同页多 SVG 冲突。
 */

export interface SceneArt {
  id: string;
  label: string;
  mood: string;
  Component: () => ReactElement;
}

function NightHills() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="星空山丘">
      <defs>
        <linearGradient id="nh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141b36" />
          <stop offset="0.6" stopColor="#2a3158" />
          <stop offset="1" stopColor="#4a4470" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#nh-sky)" />
      <circle cx="468" cy="84" r="58" fill="#f7f3da" opacity="0.1" />
      <circle cx="468" cy="84" r="36" fill="#f7f3da" />
      <circle cx="454" cy="76" r="7" fill="#e4dec0" opacity="0.7" />
      <circle cx="480" cy="95" r="5" fill="#e4dec0" opacity="0.6" />
      <circle cx="80" cy="56" r="2" fill="#ffffff" opacity="0.9" />
      <circle cx="150" cy="96" r="1.6" fill="#ffffff" opacity="0.7" />
      <circle cx="220" cy="48" r="2.2" fill="#ffffff" opacity="0.85" />
      <circle cx="300" cy="120" r="1.5" fill="#ffffff" opacity="0.6" />
      <circle cx="360" cy="70" r="1.8" fill="#ffffff" opacity="0.8" />
      <circle cx="530" cy="150" r="1.6" fill="#ffffff" opacity="0.7" />
      <circle cx="40" cy="140" r="1.5" fill="#ffffff" opacity="0.6" />
      <path d="M250 40 L292 58" stroke="#ffffff" strokeWidth="1.4" opacity="0.5" strokeLinecap="round" />
      <path d="M250 40 l8 -2 M250 40 l4 7" stroke="#ffffff" strokeWidth="1.4" opacity="0.6" strokeLinecap="round" fill="none" />
      <path d="M0 282 Q150 224 320 268 T600 252 V360 H0 Z" fill="#232b4e" />
      <path d="M0 322 Q200 282 400 316 T600 300 V360 H0 Z" fill="#171e3a" />
      <g>
        <rect x="120" y="252" width="34" height="26" fill="#1b2244" />
        <path d="M116 252 L137 238 L158 252 Z" fill="#2c3560" />
        <rect x="132" y="260" width="8" height="9" fill="#ffd98a" />
        <path d="M146 238 v-12" stroke="#2c3560" strokeWidth="2" />
      </g>
    </svg>
  );
}

function CityNight() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="城市夜景">
      <defs>
        <linearGradient id="cn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3663" />
          <stop offset="1" stopColor="#262449" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#cn-sky)" />
      <circle cx="92" cy="70" r="24" fill="#f3ecd4" opacity="0.9" />
      <circle cx="92" cy="70" r="40" fill="#f3ecd4" opacity="0.08" />
      <g fill="#1d1f38">
        <rect x="30" y="160" width="70" height="200" />
        <rect x="115" y="120" width="55" height="240" />
        <rect x="185" y="190" width="80" height="170" />
        <rect x="280" y="100" width="60" height="260" />
        <rect x="355" y="170" width="75" height="190" />
        <rect x="445" y="140" width="52" height="220" />
        <rect x="510" y="200" width="66" height="160" />
        <path d="M310 100 V60 M302 66 h16" stroke="#1d1f38" strokeWidth="4" fill="none" />
        <rect x="196" y="176" width="26" height="14" />
        <path d="M470 140 l10 -18 l10 18 Z" />
      </g>
      <g fill="#ffd98a">
        <rect x="42" y="176" width="7" height="9" opacity="0.95" />
        <rect x="60" y="196" width="7" height="9" opacity="0.7" />
        <rect x="42" y="224" width="7" height="9" opacity="0.8" />
        <rect x="76" y="250" width="7" height="9" opacity="0.6" />
        <rect x="126" y="140" width="6" height="8" opacity="0.9" />
        <rect x="144" y="166" width="6" height="8" opacity="0.75" />
        <rect x="126" y="200" width="6" height="8" opacity="0.65" />
        <rect x="152" y="230" width="6" height="8" opacity="0.9" />
        <rect x="292" y="124" width="7" height="9" opacity="0.9" />
        <rect x="314" y="150" width="7" height="9" opacity="0.7" />
        <rect x="292" y="184" width="7" height="9" opacity="0.85" />
        <rect x="318" y="216" width="7" height="9" opacity="0.6" />
        <rect x="368" y="190" width="7" height="9" opacity="0.8" />
        <rect x="392" y="222" width="7" height="9" opacity="0.9" />
        <rect x="456" y="160" width="6" height="8" opacity="0.85" />
        <rect x="478" y="196" width="6" height="8" opacity="0.7" />
        <rect x="524" y="220" width="7" height="9" opacity="0.9" />
        <rect x="548" y="252" width="7" height="9" opacity="0.6" />
      </g>
      <circle cx="295" cy="128" r="10" fill="#ffd98a" opacity="0.15" />
      <rect y="352" width="600" height="8" fill="#12132b" />
    </svg>
  );
}

function SeaDawn() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="海上日出">
      <defs>
        <linearGradient id="sd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7e6bb0" />
          <stop offset="0.55" stopColor="#ff9e7d" />
          <stop offset="1" stopColor="#ffd9a0" />
        </linearGradient>
        <linearGradient id="sd-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2825f" />
          <stop offset="1" stopColor="#8d5f8f" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#sd-sky)" />
      <circle cx="300" cy="212" r="66" fill="#fff1c9" opacity="0.18" />
      <circle cx="300" cy="212" r="40" fill="#fff1c9" opacity="0.35" />
      <circle cx="300" cy="212" r="26" fill="#fff7dd" />
      <rect y="228" width="600" height="132" fill="url(#sd-sea)" />
      <ellipse cx="300" cy="252" rx="16" ry="52" fill="#ffe6b3" opacity="0.4" />
      <g stroke="#ffe6b3" strokeLinecap="round" opacity="0.55">
        <path d="M150 260 h56" strokeWidth="3" />
        <path d="M420 276 h44" strokeWidth="3" />
        <path d="M190 296 h40" strokeWidth="2.5" />
        <path d="M470 306 h30" strokeWidth="2.5" />
        <path d="M110 322 h26" strokeWidth="2" />
      </g>
      <g stroke="#5c4a80" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path d="M130 96 q9 -10 18 0 q9 -10 18 0" />
        <path d="M196 76 q7 -8 14 0 q7 -8 14 0" />
      </g>
    </svg>
  );
}

function TrainWindow() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="火车窗外">
      <defs>
        <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3f2" />
          <stop offset="1" stopColor="#e8f4e4" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="#4b4237" />
      <rect x="80" y="42" width="440" height="230" rx="22" fill="url(#tw-sky)" />
      <g>
        <ellipse cx="220" cy="86" rx="42" ry="15" fill="#ffffff" opacity="0.9" />
        <ellipse cx="252" cy="80" rx="28" ry="12" fill="#ffffff" opacity="0.9" />
        <ellipse cx="430" cy="110" rx="34" ry="12" fill="#ffffff" opacity="0.75" />
        <path d="M80 200 Q200 178 320 196 T520 188 V272 H80 Z" fill="#9ec27b" />
        <path d="M80 232 Q220 212 340 230 T520 222 V272 H80 Z" fill="#c9dd8f" />
        <path d="M80 254 Q260 236 520 252 V272 H80 Z" fill="#7ba86a" />
        <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55">
          <path d="M130 210 h44" />
          <path d="M330 240 h56" />
          <path d="M440 262 h40" />
        </g>
      </g>
      <rect x="80" y="42" width="440" height="230" rx="22" fill="none" stroke="#37312a" strokeWidth="12" />
      <polygon points="120,272 300,272 240,360 80,360" fill="#fff8e6" opacity="0.08" />
      <path d="M0 360 Q60 330 140 348 V360 Z" fill="#2e2a24" />
      <rect x="360" y="300" width="240" height="14" rx="7" fill="#5b5145" />
      <g>
        <path d="M420 300 q4 -22 14 -22 q10 0 14 22" fill="none" stroke="#e8e2d6" strokeWidth="5" />
        <rect x="428" y="284" width="20" height="18" rx="4" fill="#f6f1e7" />
        <path d="M438 262 q2 -8 6 -10 M446 262 q-2 -10 2 -14" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function WindowsillPlant() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="窗台绿植">
      <defs>
        <linearGradient id="wp-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6e3" />
          <stop offset="1" stopColor="#ffe1bd" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#wp-bg)" />
      <rect x="60" y="30" width="480" height="250" rx="10" fill="#cfe8ef" />
      <circle cx="440" cy="110" r="42" fill="#fff3c4" />
      <circle cx="440" cy="110" r="70" fill="#fff3c4" opacity="0.4" />
      <ellipse cx="200" cy="90" rx="46" ry="16" fill="#ffffff" opacity="0.85" />
      <ellipse cx="230" cy="84" rx="30" ry="12" fill="#ffffff" opacity="0.85" />
      <rect x="60" y="30" width="480" height="250" rx="10" fill="none" stroke="#b98a5a" strokeWidth="14" />
      <path d="M300 30 V280 M60 155 H540" stroke="#b98a5a" strokeWidth="10" />
      <polygon points="300,60 560,360 340,360" fill="#ffd98a" opacity="0.28" />
      <rect x="0" y="280" width="600" height="26" rx="6" fill="#c9986a" />
      <rect x="0" y="306" width="600" height="54" fill="#efe0c8" />
      <g>
        <path d="M150 280 q-26 -44 -4 -74 q10 -14 12 -34 q4 26 16 40 q16 24 -2 68 Z" fill="#6fa06a" />
        <path d="M150 280 q-6 -40 4 -70" stroke="#5d8a58" strokeWidth="3" fill="none" />
        <path d="M126 216 q-16 -4 -22 -18 q16 -2 26 8 Z" fill="#8bbd7f" />
        <rect x="128" y="258" width="44" height="26" rx="4" fill="#cf7350" />
        <rect x="124" y="252" width="52" height="10" rx="3" fill="#b85f40" />
      </g>
      <g>
        <path d="M370 280 q-3 -34 8 -52 q8 -12 8 -28 q6 20 14 30 q12 18 2 50 Z" fill="#7fae74" />
        <path d="M352 240 q-14 -2 -20 -14 q14 -2 24 6 Z" fill="#9cc98c" />
        <path d="M404 238 q16 -6 20 -20 q-16 0 -26 10 Z" fill="#9cc98c" />
        <rect x="356" y="258" width="52" height="26" rx="5" fill="#f2e2c8" />
      </g>
      <g fill="#ffffff" opacity="0.6">
        <circle cx="330" cy="90" r="2.5" />
        <circle cx="356" cy="130" r="2" />
        <circle cx="318" cy="170" r="1.8" />
        <circle cx="500" cy="170" r="2.2" />
      </g>
    </svg>
  );
}

function Fireworks() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="烟火">
      <defs>
        <linearGradient id="fw-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#191a3e" />
          <stop offset="1" stopColor="#2b2050" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#fw-night)" />
      {[
        { cx: 170, cy: 110, color: "#ffd166" },
        { cx: 380, cy: 84, color: "#ff5d8f" },
        { cx: 480, cy: 170, color: "#4dd0e1" },
      ].map((b, bi) => (
        <g key={bi}>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r1 = 16;
            const r2 = 44 + (i % 3) * 9;
            return (
              <g key={i}>
                <path
                  d={`M${b.cx + Math.cos(a) * r1} ${b.cy + Math.sin(a) * r1} L${b.cx + Math.cos(a) * r2} ${b.cy + Math.sin(a) * r2}`}
                  stroke={b.color}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <circle cx={b.cx + Math.cos(a) * (r2 + 7)} cy={b.cy + Math.sin(a) * (r2 + 7)} r="2.4" fill={b.color} opacity="0.7" />
              </g>
            );
          })}
          <circle cx={b.cx} cy={b.cy} r="4" fill="#ffffff" opacity="0.9" />
        </g>
      ))}
      <g fill="#ffffff" opacity="0.55">
        <circle cx="70" cy="60" r="1.5" />
        <circle cx="120" cy="200" r="1.3" />
        <circle cx="300" cy="180" r="1.6" />
        <circle cx="540" cy="60" r="1.4" />
        <circle cx="260" cy="40" r="1.3" />
      </g>
      <g fill="#12132e">
        <rect x="0" y="290" width="90" height="70" />
        <rect x="100" y="310" width="70" height="50" />
        <rect x="180" y="300" width="60" height="60" />
        <rect x="250" y="318" width="90" height="42" />
        <rect x="350" y="298" width="66" height="62" />
        <rect x="426" y="314" width="80" height="46" />
        <rect x="516" y="302" width="84" height="58" />
        <path d="M35 290 l12 -20 l12 20 Z" />
      </g>
      <g fill="#ffd98a" opacity="0.9">
        <rect x="16" y="302" width="5" height="6" />
        <rect x="52" y="316" width="5" height="6" />
        <rect x="196" y="312" width="5" height="6" />
        <rect x="272" y="330" width="5" height="6" />
        <rect x="310" y="330" width="5" height="6" />
        <rect x="366" y="312" width="5" height="6" />
        <rect x="540" y="318" width="5" height="6" />
        <rect x="570" y="336" width="5" height="6" />
      </g>
    </svg>
  );
}

function RainStreet() {
  return (
    <svg viewBox="0 0 600 360" className="block w-full" role="img" aria-label="雨天街灯">
      <defs>
        <linearGradient id="rs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a7a80" />
          <stop offset="1" stopColor="#97a7ab" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill="url(#rs-sky)" />
      <rect x="380" y="90" width="120" height="210" fill="#4c5a60" />
      <rect x="510" y="140" width="90" height="160" fill="#435055" />
      <g fill="#3a464b">
        <rect x="404" y="120" width="16" height="22" rx="2" />
        <rect x="440" y="150" width="16" height="22" rx="2" />
        <rect x="420" y="190" width="16" height="22" rx="2" />
        <rect x="456" y="220" width="16" height="22" rx="2" />
        <rect x="530" y="170" width="14" height="20" rx="2" />
        <rect x="560" y="210" width="14" height="20" rx="2" />
      </g>
      <g stroke="#dfe9ec" strokeWidth="1.6" strokeLinecap="round" opacity="0.4">
        {Array.from({ length: 26 }).map((_, i) => {
          const x = 30 + (i % 13) * 44;
          const y = 30 + Math.floor(i / 13) * 130;
          return <path key={i} d={`M${x} ${y} l-6 26`} />;
        })}
      </g>
      <g>
        <circle cx="150" cy="130" r="52" fill="#ffcf8a" opacity="0.12" />
        <circle cx="150" cy="130" r="30" fill="#ffcf8a" opacity="0.2" />
        <path d="M150 150 V296" stroke="#2f3a3e" strokeWidth="6" strokeLinecap="round" />
        <path d="M138 122 q12 -16 24 0 Z" fill="#ffd98a" />
        <ellipse cx="150" cy="118" rx="14" ry="8" fill="#ffe6b3" />
      </g>
      <g fill="#2f3a3e">
        <circle cx="300" cy="228" r="11" />
        <path d="M300 239 q-12 4 -12 34 q0 14 8 20 l6 -24 l6 24 q8 -6 8 -20 q0 -30 -16 -34" />
        <path d="M258 216 a42 26 0 0 1 84 0 Z" />
        <path d="M298 216 h4 v10 h-4 Z" />
        <path d="M255 216 h90" stroke="#2f3a3e" strokeWidth="3" strokeLinecap="round" />
      </g>
      <rect y="300" width="600" height="60" fill="#5b6a70" />
      <ellipse cx="150" cy="316" rx="34" ry="7" fill="#ffcf8a" opacity="0.22" />
      <ellipse cx="300" cy="330" rx="42" ry="8" fill="#2f3a3e" opacity="0.35" />
      <ellipse cx="470" cy="324" rx="30" ry="6" fill="#dfe9ec" opacity="0.18" />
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

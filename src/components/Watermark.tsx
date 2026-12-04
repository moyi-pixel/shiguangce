/** 预览版斜向平铺水印，盖在插画卡片上；解锁后不再渲染 */
export function Watermark() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <pattern
          id="wm-pat"
          width="190"
          height="110"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-18)"
        >
          <text
            x="14"
            y="26"
            fontSize="13"
            fontWeight="600"
            fill="#ffffff"
            fillOpacity="0.28"
            stroke="#000000"
            strokeOpacity="0.10"
            strokeWidth="0.4"
          >
            周年拾光册 · 预览
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wm-pat)" />
    </svg>
  );
}

/** 预览版角标，纯文字兜底（水印在浅色画面上偏淡时靠它提示） */
export function PreviewChip() {
  return (
    <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] tracking-wider text-white/90 backdrop-blur-sm">
      预览版
    </span>
  );
}

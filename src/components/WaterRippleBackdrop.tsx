import { useId } from "react";

/** 湖面水波微折射背景层：提亮增艳 + 清晰灵动水波纹 + 阳光水面流光 */
export function WaterRippleBackdrop({
  imageUrl,
  tintClass,
  enableRipple = true,
  brighten = false,
}: {
  imageUrl: string;
  tintClass: string;
  enableRipple?: boolean;
  brighten?: boolean;
}) {
  const filterId = useId().replace(/:/g, "");

  return (
    <>
      {enableRipple && (
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed h-0 w-0 overflow-hidden print:hidden"
        >
          <defs>
            <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence
                type="turbulence"
                baseFrequency="0.014 0.055"
                numOctaves={2}
                seed={7}
                result="waterNoise"
              >
                <animate
                  attributeName="baseFrequency"
                  dur="8s"
                  values="0.012 0.048;0.020 0.078;0.012 0.048"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap
                in="SourceGraphic"
                in2="waterNoise"
                scale={12}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-30 scale-105 bg-cover bg-center print:hidden"
        style={{
          backgroundImage: `url('${imageUrl}')`,
          filter: [
            enableRipple ? `url(#${filterId})` : "",
            brighten ? "brightness(1.16) saturate(1.26) contrast(1.03)" : "",
          ]
            .filter(Boolean)
            .join(" ") || undefined,
        }}
      />

      {/* 阳光水面流光层，让水波更有闪烁活力 */}
      {enableRipple && brighten && (
        <div
          aria-hidden="true"
          className="water-shimmer pointer-events-none fixed inset-0 -z-20 opacity-45 mix-blend-overlay print:hidden"
        />
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 print:hidden ${tintClass}`}
      />
    </>
  );
}

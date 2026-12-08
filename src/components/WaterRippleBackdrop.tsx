import { useId } from "react";

/** 湖面水波微折射背景层：仅作用于底层背景图，前景卡片与文字保持锐利 */
export function WaterRippleBackdrop({
  imageUrl,
  tintClass,
  enableRipple = true,
}: {
  imageUrl: string;
  tintClass: string;
  enableRipple?: boolean;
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
            <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                type="turbulence"
                baseFrequency="0.008 0.032"
                numOctaves={1}
                seed={7}
                result="waterNoise"
              >
                <animate
                  attributeName="baseFrequency"
                  dur="16s"
                  values="0.008 0.030;0.011 0.042;0.008 0.030"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap
                in="SourceGraphic"
                in2="waterNoise"
                scale={4}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 scale-105 bg-cover bg-center blur-[2px] print:hidden"
        style={{
          backgroundImage: `url('${imageUrl}')`,
          filter: enableRipple ? `url(#${filterId}) blur(2px)` : "blur(2px)",
        }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 print:hidden ${tintClass}`}
      />
    </>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { Engine, ISourceOptions } from "@tsparticles/engine";

/** 全站夜空星点粒子背景：缓慢闪烁漂移，移动端粒子数量减半，层级位于内容之下 */
export function StarfieldParticles({
  id = "shiguang-starfield",
  tint = "night",
}: {
  id?: string;
  tint?: "night" | "warm";
}) {
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");
    setReducedMotion(mqMotion.matches);
    setIsMobile(mqMobile.matches);

    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mqMobile.addEventListener("change", onMobileChange);
    return () => {
      mqMobile.removeEventListener("change", onMobileChange);
    };
  }, []);

  const init = useCallback(async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  const options: ISourceOptions = useMemo(
    () => ({
      fullScreen: { enable: false },
      fpsLimit: 45,
      detectRetina: true,
      background: { color: "transparent" },
      interactivity: {
        events: {
          onHover: { enable: false },
          onClick: { enable: false },
        },
      },
      particles: {
        number: {
          value: isMobile ? 28 : 56,
          density: { enable: true, width: 900, height: 900 },
        },
        color: {
          value:
            tint === "warm"
              ? ["#fff7ed", "#fde68a", "#fed7aa", "#e0f2fe"]
              : ["#ffffff", "#fde68a", "#bae6fd", "#e9d5ff"],
        },
        shape: { type: "circle" },
        opacity: {
          value: { min: 0.18, max: 0.85 },
          animation: {
            enable: true,
            speed: 0.55,
            sync: false,
          },
        },
        size: {
          value: { min: 0.8, max: isMobile ? 2.1 : 2.6 },
        },
        move: {
          enable: true,
          speed: { min: 0.08, max: 0.28 },
          direction: "top-right",
          random: true,
          straight: false,
          outModes: { default: "out" },
        },
      },
    }),
    [isMobile, tint]
  );

  if (!mounted || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    >
      <ParticlesProvider init={init}>
        <Particles id={id} options={options} className="h-full w-full" />
      </ParticlesProvider>
    </div>
  );
}

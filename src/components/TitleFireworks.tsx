"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { confetti } from "@tsparticles/confetti";

/** 年度称号卡入屏容器：首次进入视口时触发一次烟花粒子 */
export function TitleFireworks({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || firedRef.current) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || firedRef.current) return;
        firedRef.current = true;
        observer.disconnect();

        confetti({
          particleCount: 48,
          spread: 68,
          origin: { y: 0.72 },
          colors: ["#fbbf24", "#fb923c", "#f472b6", "#38bdf8", "#fde68a"],
        }).catch(() => {});
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

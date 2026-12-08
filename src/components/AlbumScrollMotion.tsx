"use client";

import type { ReactNode } from "react";
import { motion, useScroll, useSpring } from "motion/react";

/** 顶部极细阅读进度条：随长卷滚动平滑推进 */
export function ScrollProgressBar({ barClass }: { barClass: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`fixed left-0 right-0 top-0 z-50 h-[2px] origin-left print:hidden ${barClass}`}
    />
  );
}

/** 章节平滑入场容器：克制的微上浮渐显 */
export function RevealSection({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

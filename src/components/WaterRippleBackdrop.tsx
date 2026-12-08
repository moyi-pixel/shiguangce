"use client";

import { useEffect, useRef } from "react";

interface Ripple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxRadius: number;
  strength: number;
}

interface Glint {
  rx: number;
  ry: number;
  phase: number;
  speed: number;
  size: number;
}

/** 湖面实时水波 Canvas 背景层：流动波光 + 自然/交互扩散涟漪 + 阳光闪烁 */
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enableRipple) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const ripples: Ripple[] = [];
    const spawnRipple = (x: number, y: number, strength = 1, initialAge = 0) => {
      if (ripples.length > 24) ripples.shift();
      ripples.push({
        x,
        y,
        age: initialAge,
        maxAge: 2.6 + Math.random() * 1.1,
        maxRadius: (75 + Math.random() * 70) * strength,
        strength,
      });
    };

    // 初始化 4 组错峰涟漪，首屏即刻呈现灵动水面
    for (let i = 0; i < 4; i++) {
      spawnRipple(
        width * (0.15 + Math.random() * 0.7),
        height * (0.28 + Math.random() * 0.62),
        0.95 + Math.random() * 0.35,
        i * 0.45
      );
    }

    // 阳光水面碎光点
    const glints: Glint[] = Array.from({ length: 42 }, () => ({
      rx: 0.04 + Math.random() * 0.92,
      ry: 0.24 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      speed: 2.2 + Math.random() * 3.0,
      size: 1.4 + Math.random() * 2.4,
    }));

    let lastMoveTime = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveTime < 110) return;
      if (e.clientY < height * 0.16) return;
      lastMoveTime = now;
      spawnRipple(e.clientX, e.clientY, 0.9);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.clientY < height * 0.12) return;
      spawnRipple(e.clientX, e.clientY, 1.35);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let spawnTimer = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      // 1. 流动阳光斜向扫光（让整体水面有呼吸与生机）
      const sweepX = ((t * 0.08) % 1.6 - 0.3) * width;
      const sweepGrad = ctx.createLinearGradient(
        sweepX - width * 0.35,
        height * 0.15,
        sweepX + width * 0.35,
        height * 0.95
      );
      sweepGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      sweepGrad.addColorStop(
        0.5,
        brighten ? "rgba(215, 252, 255, 0.14)" : "rgba(180, 235, 255, 0.09)"
      );
      sweepGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, height * 0.2, width, height * 0.8);

      // 2. 横向流动水波光带（连续推进的波浪折射感）
      const waveCount = 7;
      for (let w = 0; w < waveCount; w++) {
        const baseY = height * (0.26 + (w / waveCount) * 0.68);
        const amp = 7 + w * 1.8;
        const freq = 0.0065 - w * 0.0004;
        const speed = (w % 2 === 0 ? 1 : -1) * (1.25 + w * 0.22);
        const alpha = (brighten ? 0.19 : 0.12) * (1 - w * 0.06);

        ctx.beginPath();
        const step = Math.max(24, Math.floor(width / 32));
        for (let x = -step; x <= width + step; x += step) {
          const y =
            baseY +
            Math.sin(x * freq + t * speed + w * 1.3) * amp +
            Math.cos(x * freq * 1.7 - t * speed * 0.7) * (amp * 0.45);
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          w % 2 === 0
            ? `rgba(232, 254, 255, ${alpha})`
            : `rgba(128, 244, 232, ${alpha * 0.9})`;
        ctx.lineWidth = 2.2 + (w % 3) * 0.8;
        ctx.stroke();
      }

      // 3. 自然与交互扩散的同心水波涟漪（透视椭圆）
      spawnTimer += dt;
      if (spawnTimer > 0.75) {
        spawnTimer = 0;
        spawnRipple(
          width * (0.1 + Math.random() * 0.8),
          height * (0.26 + Math.random() * 0.66),
          0.85 + Math.random() * 0.45
        );
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += dt;
        if (r.age >= r.maxAge) {
          ripples.splice(i, 1);
          continue;
        }
        const progress = r.age / r.maxAge;
        const easeOut = 1 - Math.pow(1 - progress, 2.2);
        const fade = Math.sin(progress * Math.PI) * (1 - progress * 0.35);

        for (let ring = 0; ring < 3; ring++) {
          const ringProgress = Math.max(0, easeOut - ring * 0.13);
          if (ringProgress <= 0) continue;
          const rx = ringProgress * r.maxRadius;
          const ry = rx * 0.42; // 湖面俯视透视压扁
          const ringAlpha =
            fade *
            (brighten ? 0.38 : 0.24) *
            (1 - ring * 0.26) *
            Math.min(1, r.strength);

          ctx.beginPath();
          ctx.ellipse(r.x, r.y, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle =
            ring === 0
              ? `rgba(240, 255, 255, ${ringAlpha})`
              : `rgba(148, 246, 240, ${ringAlpha * 0.85})`;
          ctx.lineWidth = Math.max(1, (2.2 - ring * 0.5) * (1 - progress * 0.5));
          ctx.stroke();
        }
      }

      // 4. 阳光水面闪烁碎光
      for (const g of glints) {
        const twinkle = Math.pow(0.5 + 0.5 * Math.sin(t * g.speed + g.phase), 3);
        if (twinkle < 0.12) continue;
        const gx = g.rx * width + Math.sin(t * 0.6 + g.phase) * 8;
        const gy = g.ry * height + Math.cos(t * 0.5 + g.phase) * 3;
        const alpha = twinkle * (brighten ? 0.68 : 0.42);
        const radius = g.size * (0.8 + twinkle * 0.7);

        const radGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, radius * 3.2);
        radGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        radGrad.addColorStop(0.45, `rgba(180, 255, 248, ${alpha * 0.45})`);
        radGrad.addColorStop(1, "rgba(180, 255, 248, 0)");
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [enableRipple, brighten]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-30 scale-105 bg-cover bg-center print:hidden"
        style={{
          backgroundImage: `url('${imageUrl}')`,
          filter: brighten
            ? "brightness(1.18) saturate(1.26) contrast(1.03)"
            : undefined,
        }}
      />

      {enableRipple && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 h-full w-full print:hidden"
        />
      )}

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 print:hidden ${tintClass}`}
      />
    </>
  );
}

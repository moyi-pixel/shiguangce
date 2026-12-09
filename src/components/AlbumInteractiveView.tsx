"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import "swiper/css/navigation";

gsap.registerPlugin(ScrollTrigger);

export interface AlbumSceneItem {
  month: string;
  title: string;
  text: string;
  artNode: ReactNode;
}

const SLOTS = [
  {
    col: "md:col-span-6",
    offset: "md:mt-0",
    tilt: "md:-rotate-[2deg]",
    tapePos: "-top-2.5 left-1/2 -translate-x-1/2 -rotate-2",
    tapeBg: "bg-amber-200/80",
  },
  {
    col: "md:col-span-6",
    offset: "md:mt-10",
    tilt: "md:rotate-[1.8deg]",
    tapePos: "-top-2.5 right-8 rotate-6",
    tapeBg: "bg-emerald-200/80",
  },
  {
    col: "md:col-span-7",
    offset: "md:-mt-2",
    tilt: "md:rotate-[1.4deg]",
    tapePos: "-top-2.5 left-10 -rotate-6",
    tapeBg: "bg-sky-200/80",
  },
  {
    col: "md:col-span-5",
    offset: "md:mt-8",
    tilt: "md:-rotate-[2.4deg]",
    tapePos: "-top-2.5 left-1/2 -translate-x-1/2 rotate-2",
    tapeBg: "bg-rose-200/80",
  },
  {
    col: "md:col-span-5",
    offset: "md:mt-2",
    tilt: "md:-rotate-[1.6deg]",
    tapePos: "-top-2.5 right-10 rotate-3",
    tapeBg: "bg-teal-200/80",
  },
  {
    col: "md:col-span-7",
    offset: "md:mt-10",
    tilt: "md:rotate-[2.1deg]",
    tapePos: "-top-2.5 left-1/2 -translate-x-1/2 -rotate-1",
    tapeBg: "bg-orange-200/80",
  },
];

/** 相册章节交互视图：默认纵向滚动叙事（GSAP + 星轨进度线） + 可切换 Swiper 3D Coverflow 画廊 */
export function AlbumInteractiveView({
  scenes,
  isDarkCanvas,
  accentTextClass,
}: {
  scenes: AlbumSceneItem[];
  isDarkCanvas: boolean;
  accentTextClass: string;
}) {
  const [mode, setMode] = useState<"scroll" | "gallery">("scroll");
  const [activeIndex, setActiveIndex] = useState(0);
  const [starProgress, setStarProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mode !== "scroll") return;
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".gsap-scene-card");

      if (!reducedMotion) {
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }

      ScrollTrigger.create({
        trigger: container,
        start: "top 35%",
        end: "bottom 75%",
        onUpdate: (self) => {
          setStarProgress(self.progress);
        },
      });

      cards.forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [mode, scenes.length]);

  const cardSurface = isDarkCanvas
    ? "border border-white/15 bg-[#1D2436] shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
    : "border border-[#E6DEC8] bg-[#FDFBF7] shadow-[0_12px_30px_rgba(32,26,18,0.13),0_2px_6px_rgba(32,26,18,0.06)]";

  return (
    <div className="space-y-6">
      {/* 模式切换栏 + 顶部星轨进度条 */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2 text-xs">
          <span className={`font-mono ${accentTextClass}`}>
            {scenes[activeIndex]
              ? `${String(activeIndex + 1).padStart(2, "0")} · ${scenes[activeIndex].month}`
              : ""}
          </span>
          <span
            className={isDarkCanvas ? "text-slate-400" : "text-stone-500"}
          >
            {scenes[activeIndex]?.title}
          </span>
        </div>

        <div
          className={`inline-flex rounded-full p-1 ${
            isDarkCanvas
              ? "border border-white/15 bg-slate-900/70"
              : "border border-stone-300/60 bg-white/75"
          }`}
        >
          <button
            type="button"
            onClick={() => setMode("scroll")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              mode === "scroll"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                : isDarkCanvas
                  ? "text-slate-300 hover:text-white"
                  : "text-stone-600 hover:text-stone-900"
            }`}
          >
            纵向手账
          </button>
          <button
            type="button"
            onClick={() => setMode("gallery")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              mode === "gallery"
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                : isDarkCanvas
                  ? "text-slate-300 hover:text-white"
                  : "text-stone-600 hover:text-stone-900"
            }`}
          >
            3D 画廊
          </button>
        </div>
      </div>

      {mode === "scroll" ? (
        <div ref={containerRef} className="relative flex gap-4 sm:gap-6">
          {/* 左侧星轨进度线（桌面及平板显示） */}
          <div
            aria-hidden="true"
            className="hidden shrink-0 flex-col items-center pt-4 sm:flex print:hidden"
          >
            <div className="sticky top-24 flex flex-col items-center gap-2">
              <div
                className={`relative h-48 w-[2px] overflow-hidden rounded-full ${
                  isDarkCanvas ? "bg-white/15" : "bg-stone-300/70"
                }`}
              >
                <div
                  className="w-full rounded-full bg-gradient-to-b from-amber-400 via-orange-500 to-rose-400 transition-all duration-150"
                  style={{ height: `${Math.max(10, starProgress * 100)}%` }}
                />
              </div>
              <div className="flex flex-col items-center gap-1.5 pt-1">
                {scenes.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    title={s.title}
                    onClick={() => {
                      document
                        .getElementById(`scene-card-${idx}`)
                        ?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    className={`h-2.5 w-2.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? "scale-125 bg-amber-400 ring-4 ring-amber-400/25"
                        : isDarkCanvas
                          ? "bg-white/25 hover:bg-white/50"
                          : "bg-stone-400/50 hover:bg-stone-600"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 错落明信片主网格 */}
          <section className="grid flex-1 grid-cols-1 items-start gap-8 md:grid-cols-12 md:gap-x-8 md:gap-y-12">
            {scenes.map((s, i) => {
              const slot = SLOTS[i % SLOTS.length];
              const isHighlighted = i === activeIndex;
              return (
                <div
                  id={`scene-card-${i}`}
                  key={i}
                  className={`gsap-scene-card ${slot.col} ${slot.offset}`}
                >
                  <article
                    className={`group relative rounded-[6px] p-3 pb-5 transition-all duration-300 hover:z-20 hover:-translate-y-1.5 hover:rotate-0 print:rotate-0 print:shadow-none ${slot.tilt} ${cardSurface} ${
                      isHighlighted
                        ? "ring-2 ring-amber-400/45"
                        : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute z-10 h-5 w-16 rounded-[2px] shadow-sm backdrop-blur-[1px] print:hidden ${slot.tapePos} ${slot.tapeBg}`}
                    />

                    <div className="aspect-[16/10] w-full overflow-hidden rounded-[3px] bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#134e4a]">
                      {s.artNode}
                    </div>

                    <div className="mt-4 space-y-2 px-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[11px] tracking-[0.22em] ${accentTextClass}`}
                        >
                          {String(i + 1).padStart(2, "0")} · {s.month}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-widest opacity-60 ${
                            isDarkCanvas
                              ? "border-white/25 text-white/70"
                              : "border-stone-400/50 text-stone-500"
                          }`}
                        >
                          POSTCARD
                        </span>
                      </div>
                      <h2
                        className={`font-serif text-xl font-semibold tracking-tight ${
                          isDarkCanvas ? "text-white" : "text-stone-900"
                        }`}
                      >
                        {s.title}
                      </h2>
                      <p
                        className={`text-[14px] leading-7 ${
                          isDarkCanvas ? "text-slate-300" : "text-stone-600"
                        }`}
                      >
                        {s.text}
                      </p>
                    </div>
                  </article>
                </div>
              );
            })}
          </section>
        </div>
      ) : (
        <div className="py-2 print:hidden [&_.swiper-button-next]:hidden sm:[&_.swiper-button-next]:flex [&_.swiper-button-prev]:hidden sm:[&_.swiper-button-prev]:flex [&_.swiper-pagination-bullet-active]:bg-amber-400">
          <Swiper
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView="auto"
            coverflowEffect={{
              rotate: 26,
              stretch: 0,
              depth: 140,
              modifier: 1,
              slideShadows: true,
            }}
            pagination={{ clickable: true }}
            navigation
            modules={[EffectCoverflow, Pagination, Navigation]}
            onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
            className="pb-12"
          >
            {scenes.map((s, i) => (
              <SwiperSlide
                key={i}
                className="!w-[290px] sm:!w-[420px] md:!w-[480px]"
              >
                <article
                  className={`rounded-xl p-3.5 pb-6 ${cardSurface}`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#134e4a]">
                    {s.artNode}
                  </div>
                  <div className="mt-4 space-y-2 px-1">
                    <p
                      className={`font-mono text-[11px] tracking-[0.22em] ${accentTextClass}`}
                    >
                      {String(i + 1).padStart(2, "0")} · {s.month}
                    </p>
                    <h2
                      className={`font-serif text-xl font-semibold ${
                        isDarkCanvas ? "text-white" : "text-stone-900"
                      }`}
                    >
                      {s.title}
                    </h2>
                    <p
                      className={`text-sm leading-7 ${
                        isDarkCanvas ? "text-slate-300" : "text-stone-600"
                      }`}
                    >
                      {s.text}
                    </p>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </div>
  );
}

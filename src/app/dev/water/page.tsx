"use client";

import { useState } from "react";
import Link from "next/link";
import {
  WaterRippleBackdrop,
  WAVE_PRESETS,
  type WavePresetId,
} from "@/components/WaterRippleBackdrop";

const PRESET_IDS: WavePresetId[] = [1, 2, 3, 4, 5];

export default function DevWaterComparePage() {
  const [activeId, setActiveId] = useState<WavePresetId>(3);
  const active = WAVE_PRESETS[activeId];

  return (
    <main className="relative min-h-screen overflow-hidden text-slate-900">
      <WaterRippleBackdrop
        imageUrl="/scenes/bg-lake.jpg"
        tintClass="bg-gradient-to-b from-cyan-50/15 via-transparent to-teal-900/20"
        enableRipple
        brighten
        preset={activeId}
      />

      <div className="fixed inset-x-0 bottom-6 z-20 mx-auto flex max-w-3xl flex-col gap-3 px-4">
        <div className="liquid-glass rounded-2xl p-4 shadow-xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                水波步长夹逼对比：{active.label}
              </p>
              <p className="text-xs text-slate-700">
                {active.desc}（摆幅 {active.dispX} · 明暗 {active.shade} · 波峰光{" "}
                {active.crest} · 节奏 {active.speed}x）
              </p>
            </div>
            <Link
              href={`/?wave=${activeId}`}
              className="rounded-full bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
            >
              带此档位回首页预览
            </Link>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {PRESET_IDS.map((id) => {
              const p = WAVE_PRESETS[id];
              const selected = id === activeId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveId(id)}
                  className={`rounded-xl px-2 py-2 text-center text-xs font-medium transition ${
                    selected
                      ? "bg-teal-600 text-white shadow-md"
                      : "bg-white/65 text-slate-800 hover:bg-white/90"
                  }`}
                >
                  <div>Step {id}</div>
                  <div className="mt-0.5 text-[10px] opacity-80">
                    {p.label.split("·")[1]?.trim()}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}

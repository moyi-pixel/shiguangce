"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlbumContent } from "@/lib/questions";

interface StreamingAlbumViewProps {
  albumId: string;
  initialContent: AlbumContent;
  themeName: string;
  isDarkCanvas: boolean;
  frameClass: string;
  accentTextClass: string;
  heroImageUrl: string;
  scenePool: string[];
}

export function StreamingAlbumView({
  albumId,
  initialContent,
  themeName,
  isDarkCanvas,
  frameClass,
  accentTextClass,
  heroImageUrl,
  scenePool,
}: StreamingAlbumViewProps) {
  const router = useRouter();
  const [content, setContent] = useState<AlbumContent>(initialContent);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await fetch(`/api/album/${albumId}/stream`, {
          cache: "no-store",
        });
        if (!res.ok || !res.body) {
          throw new Error("流式生成连接失败");
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (!cancelled) {
          const { value, done: readerDone } = await reader.read();
          if (readerDone) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() ?? "";
          for (const evt of events) {
            const dataLine = evt.split("\n").find((l) => l.startsWith("data:"));
            if (!dataLine) continue;
            const payload = JSON.parse(dataLine.slice(5).trim()) as {
              type?: string;
              content?: AlbumContent;
              error?: string;
            };
            if (payload.type === "delta" && payload.content) {
              setContent(payload.content);
            } else if (payload.type === "done" && payload.content) {
              setContent(payload.content);
              setDone(true);
              setTimeout(() => {
                if (!cancelled) router.refresh();
              }, 450);
            } else if (payload.type === "error") {
              throw new Error(payload.error ?? "生成失败");
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [albumId, router]);

  return (
    <div className="space-y-10">
      {/* 动态封面 */}
      <header
        className={`relative rounded-xl p-2.5 shadow-[0_12px_32px_rgba(24,20,14,0.14)] sm:p-3.5 ${
          isDarkCanvas
            ? "border border-white/10 bg-[#1D2436]"
            : "border border-[#E7DFCF] bg-[#FDFBF7]"
        }`}
      >
        <div
          className={`relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#134e4a] ${frameClass}`}
        >
          <img
            src={heroImageUrl}
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-end px-6 pb-6 text-center sm:pb-12">
            <p className="text-[11px] tracking-[0.45em] text-white/80">
              周 年 拾 光 册 · {themeName}
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold leading-snug text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:mt-3 sm:text-4xl">
              {content.title}
            </h1>
            <p className="mt-2 text-xs text-white/85 drop-shadow sm:mt-2.5 sm:text-base">
              {content.subtitle}
            </p>
          </div>
        </div>
      </header>

      {/* 状态提示 */}
      <div className="flex flex-col items-center gap-2 text-center">
        {error ? (
          <div className="space-y-2">
            <p className="text-sm text-rose-400">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-orange-600 px-5 py-1.5 text-xs text-white"
            >
              重新加载
            </button>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-500/10 px-4 py-1.5 text-xs text-amber-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
            {done
              ? "拾光册冲洗完成，正在展开情绪星轨与年度称号…"
              : `AI 正在逐张冲洗你的年度记忆（已浮现 ${content.scenes.length} 张）…`}
          </div>
        )}
      </div>

      {/* 逐张浮现的明信片 */}
      <div className="grid gap-6 sm:grid-cols-2">
        {content.scenes.map((scene, idx) => {
          const sceneId = scenePool[idx % Math.max(1, scenePool.length)] ?? "city-night";
          return (
            <article
              key={idx}
              className={`animate-[fadeIn_0.5s_ease-out] overflow-hidden rounded-2xl border p-3 shadow-lg ${
                isDarkCanvas
                  ? "border-white/10 bg-[#1D2436]/90 text-white"
                  : "border-[#E7DFCF] bg-[#FDFBF7] text-stone-800"
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#134e4a]">
                <img
                  src={`/scenes/${sceneId}.webp`}
                  alt={scene.title}
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="space-y-1.5 p-3">
                <p className={`font-mono text-[11px] tracking-widest ${accentTextClass}`}>
                  {String(idx + 1).padStart(2, "0")} · {scene.month || "时光"}
                </p>
                <h2 className="font-serif text-lg font-bold">
                  {scene.title || "正在落笔…"}
                </h2>
                <p className="text-sm leading-relaxed opacity-85">
                  {scene.text || "正在冲洗记忆画面…"}
                </p>
              </div>
            </article>
          );
        })}

        {!done &&
          Array.from({ length: Math.max(0, 2 - content.scenes.length) }).map((_, k) => (
            <div
              key={`skeleton-${k}`}
              className={`flex min-h-[240px] animate-pulse flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-xs ${
                isDarkCanvas
                  ? "border-white/15 bg-white/5 text-slate-400"
                  : "border-stone-300 bg-stone-100/60 text-stone-500"
              }`}
            >
              正在冲洗下一段年度记忆…
            </div>
          ))}
      </div>
    </div>
  );
}

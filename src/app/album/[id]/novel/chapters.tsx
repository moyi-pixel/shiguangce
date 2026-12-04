"use client";

import { useCallback, useEffect, useState } from "react";
import { getSceneArt } from "@/components/illustrations";
import { PreviewChip, Watermark } from "@/components/Watermark";

interface ApiChapter {
  title: string;
  text: string | null;
}

interface ApiNovel {
  title: string;
  hook: string;
  chapters: ApiChapter[];
}

/** 章节区：挂载后拉取小说（首次访问触发 AI 生成），逐章渲染，锁定章只显示标题 */
export function NovelChapters({
  albumId,
  paid,
  sceneArtIds,
}: {
  albumId: string;
  paid: boolean;
  sceneArtIds: string[];
}) {
  const [novel, setNovel] = useState<ApiNovel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/album/${albumId}/novel`);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "加载失败");
      setNovel(d.novel);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [albumId]);

  useEffect(() => {
    load();
  }, [load, paid]);

  if (loading) {
    return (
      <div className="space-y-4 rounded-3xl bg-white/70 p-8 text-center dark:bg-zinc-900/70">
        <p className="text-3xl">✍️</p>
        <p className="text-sm font-medium">AI 正在码字…</p>
        <p className="text-xs leading-6 text-zinc-400">
          网文作者正把你的拾光册改写成短篇小说，约需十几秒
        </p>
      </div>
    );
  }

  if (error || !novel) {
    return (
      <div className="space-y-3 rounded-3xl bg-white/70 p-8 text-center dark:bg-zinc-900/70">
        <p className="text-sm text-red-500">{error ?? "加载失败"}</p>
        <button
          onClick={load}
          className="rounded-full bg-orange-600 px-6 py-2 text-sm text-white hover:bg-orange-700"
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-10">
      {/* 书名卡 */}
      <div className="space-y-2 rounded-3xl bg-white/80 p-6 text-center shadow-sm ring-1 ring-orange-100/60 dark:bg-zinc-900/80 dark:ring-zinc-800">
        <p className="text-[10px] tracking-[0.3em] text-orange-500">
          短 篇 网 文
        </p>
        <h2 className="text-2xl font-bold tracking-tight">《{novel.title}》</h2>
        <p className="text-sm text-zinc-500">{novel.hook}</p>
        <p className="pt-1 text-xs text-zinc-400">
          {paid ? "已解锁全本" : `免费读第 1 章 · 共 ${novel.chapters.length} 章`}
        </p>
      </div>

      {/* 章节 */}
      {novel.chapters.map((c, i) => {
        const art = getSceneArt(sceneArtIds[i % Math.max(sceneArtIds.length, 1)]);
        return (
          <article key={i} className="space-y-3">
            {art && (
              <div className="relative overflow-hidden rounded-2xl shadow-sm ring-1 ring-orange-100/60 dark:ring-zinc-800">
                <art.Component />
                {!paid && (
                  <>
                    <Watermark />
                    <PreviewChip />
                  </>
                )}
              </div>
            )}
            <div className="space-y-2 px-1">
              <p className="font-mono text-xs tracking-wider text-orange-500">
                第 {i + 1} 章
              </p>
              <h3 className="text-lg font-bold tracking-tight">{c.title}</h3>
              {c.text ? (
                <p className="whitespace-pre-wrap text-[15px] leading-8 text-zinc-700 dark:text-zinc-300">
                  {c.text}
                </p>
              ) : (
                <div className="space-y-1.5 rounded-2xl border border-dashed border-orange-300 bg-orange-50/60 p-6 text-center dark:border-zinc-700 dark:bg-zinc-900">
                  <p className="text-2xl">🔒</p>
                  <p className="text-sm font-medium">本章内容待解锁</p>
                  <p className="text-xs text-zinc-500">
                    解锁后可读全本《{novel.title}》
                  </p>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";

interface ApiChapter {
  title: string;
  text: string | null;
}

interface ApiNovel {
  title: string;
  hook: string;
  chapters: ApiChapter[];
}

/** 章节区：纯正短篇小说阅读排版（不重复长卷插画），第 1 章免费试读，后续章节付费解锁 */
export function NovelChapters({
  albumId,
  paid,
}: {
  albumId: string;
  paid: boolean;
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
        <p className="text-sm font-medium">AI 小说作者正在码字…</p>
        <p className="text-xs leading-6 text-zinc-400">
          正在把你一年的片段编织成以你为主角的故事，约需十几秒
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
    <section className="space-y-8">
      {/* 书名导语卡 */}
      <div className="space-y-2.5 rounded-3xl bg-white/85 p-7 text-center shadow-sm ring-1 ring-orange-100/60 dark:bg-zinc-900/80 dark:ring-zinc-800">
        <p className="text-[10px] tracking-[0.35em] text-orange-500">
          原 创 番 外 小 说
        </p>
        <h2 className="text-2xl font-bold tracking-tight">《{novel.title}》</h2>
        <p className="mx-auto max-w-sm text-sm leading-6 text-zinc-500">
          {novel.hook}
        </p>
        <div className="flex items-center justify-center gap-3 pt-1 text-xs text-zinc-400">
          <span>共 {novel.chapters.length} 章</span>
          <span>·</span>
          <span>{paid ? "已解锁全本" : "第 1 章免费试读"}</span>
        </div>
      </div>

      {/* 章节正文 */}
      <div className="space-y-6">
        {novel.chapters.map((c, i) => (
          <article
            key={i}
            className="rounded-3xl bg-white/80 p-6 shadow-sm ring-1 ring-orange-100/50 dark:bg-zinc-900/75 dark:ring-zinc-800"
          >
            <p className="font-mono text-[11px] tracking-wider text-orange-500">
              CHAPTER {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-1.5 text-lg font-bold tracking-tight">
              {c.title}
            </h3>
            {c.text ? (
              <div className="mt-4 space-y-4 text-[15px] leading-8 text-zinc-700 dark:text-zinc-300">
                {c.text.split(/\n{2,}/).map((para, idx) => (
                  <p key={idx} className="indent-7">
                    {para.trim()}
                  </p>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-1.5 rounded-2xl border border-dashed border-orange-300/80 bg-orange-50/50 p-6 text-center dark:border-zinc-700 dark:bg-zinc-900">
                <p className="text-xl">🔒</p>
                <p className="text-sm font-medium">后续剧情待解锁</p>
                <p className="text-xs text-zinc-500">
                  解锁高清拾光册即可畅读本章及全部后续章节
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

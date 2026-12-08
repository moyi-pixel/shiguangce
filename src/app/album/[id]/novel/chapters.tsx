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

/** 章节区：夜空背景上的沉浸式铺满排版，第 1 章免费试读，后续章节付费解锁 */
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
      <div className="space-y-4 py-12 text-center">
        <p className="text-3xl">✍️</p>
        <p className="text-sm font-medium text-white">AI 小说作者正在码字…</p>
        <p className="text-xs leading-6 text-zinc-300/80">
          正在把你一年的片段编织成以你为主角的故事，约需十几秒
        </p>
      </div>
    );
  }

  if (error || !novel) {
    return (
      <div className="space-y-3 rounded-3xl border border-white/15 bg-black/40 p-8 text-center backdrop-blur-md">
        <p className="text-sm text-rose-300">{error ?? "加载失败"}</p>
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
    <section className="space-y-12">
      {/* 书名导语 */}
      <div className="space-y-3 border-y border-white/15 py-7 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white drop-shadow">
          《{novel.title}》
        </h2>
        <p className="mx-auto max-w-lg text-sm leading-7 text-zinc-200/85">
          {novel.hook}
        </p>
        <p className="text-xs text-amber-200/75">
          共 {novel.chapters.length} 章 · {paid ? "已解锁全本" : "第 1 章免费试读"}
        </p>
      </div>

      {/* 正文直接铺满夜空画布 */}
      <div className="space-y-12">
        {novel.chapters.map((c, i) => (
          <article key={i} className="space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-[11px] tracking-widest text-amber-300/80">
                CHAPTER {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="text-xl font-bold tracking-tight text-white">
                {c.title}
              </h3>
            </div>
            {c.text ? (
              <div className="space-y-5 text-[16px] leading-8 text-zinc-100/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                {c.text.split(/\n{2,}/).map((para, idx) => (
                  <p key={idx} className="indent-8">
                    {para.trim()}
                  </p>
                ))}
              </div>
            ) : (
              <div className="space-y-2 rounded-2xl border border-dashed border-amber-300/35 bg-black/35 p-6 text-center backdrop-blur-sm">
                <p className="text-xl">🔒</p>
                <p className="text-sm font-medium text-amber-100">
                  本章剧情待解锁
                </p>
                <p className="text-xs text-zinc-300/80">
                  解锁全本即可在夜空下继续阅读后续章节
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

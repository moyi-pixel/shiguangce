"use client";

import { useCallback, useEffect, useState } from "react";
import { UnlockButton } from "@/components/UnlockButton";
import { BookFlipReader } from "@/components/BookFlipReader";

interface ApiChapter {
  title: string;
  text: string | null;
}

interface ApiNovel {
  title: string;
  hook: string;
  chapters: ApiChapter[];
}

/** 章节区：夜空背景铺满排版；前两章免费试读，付费入口只在读者滑到第二章末尾后才出现 */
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
  const [streaming, setStreaming] = useState(false);
  const [readMode, setReadMode] = useState<"scroll" | "flip">("flip");

  const load = useCallback(async () => {
    setLoading(true);
    setStreaming(false);
    setError(null);
    try {
      const res = await fetch(`/api/album/${albumId}/novel?stream=1`, {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("加载失败");
      }

      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("text/event-stream") && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let gotDone = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() ?? "";
          for (const evt of events) {
            const dataLine = evt
              .split("\n")
              .find((l) => l.startsWith("data:"));
            if (!dataLine) continue;
            const payload = JSON.parse(dataLine.slice(5).trim()) as {
              type?: string;
              novel?: ApiNovel;
              error?: string;
            };
            if (payload.type === "delta" && payload.novel) {
              setNovel(payload.novel);
              setLoading(false);
              setStreaming(true);
            } else if (payload.type === "done" && payload.novel) {
              setNovel(payload.novel);
              setLoading(false);
              setStreaming(false);
              gotDone = true;
            } else if (payload.type === "error") {
              throw new Error(payload.error ?? "生成失败");
            }
          }
        }
        if (!gotDone) {
          setStreaming(false);
          setLoading(false);
        }
      } else {
        const raw = await res.text();
        let d: { novel?: ApiNovel; error?: string } = {};
        try {
          d = JSON.parse(raw);
        } catch {
          throw new Error("服务响应超时，请点击重试");
        }
        if (!d.novel) throw new Error(d.error ?? "加载失败");
        setNovel(d.novel);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStreaming(false);
    } finally {
      setLoading(false);
    }
  }, [albumId]);

  useEffect(() => {
    load();
  }, [load, paid]);

  if (loading) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-3xl">✍️</p>
        <p className="text-sm font-medium text-white">正在铺开你的夜空故事…</p>
        <p className="text-xs leading-6 text-zinc-300/80">
          AI 正在把你的经历写成长篇番外，请稍候片刻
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

  const unlockedChapters = novel.chapters.filter(
    (c, i) => !!c.text || (streaming && i < 2)
  );
  const lockedChapters = novel.chapters.filter(
    (c, i) => !c.text && !(streaming && i < 2)
  );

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
          共 {novel.chapters.length} 章 ·{" "}
          {paid ? "已解锁全本" : `免费试读前 ${unlockedChapters.length} 章`}
        </p>
        <div className="pt-2">
          <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1">
            <button
              type="button"
              onClick={() => setReadMode("flip")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                readMode === "flip"
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              翻书模式
            </button>
            <button
              type="button"
              onClick={() => setReadMode("scroll")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                readMode === "scroll"
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              滚动阅读
            </button>
          </div>
          {streaming && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-500/10 px-3.5 py-1 text-xs text-amber-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              AI 正在实时落笔，写完后自动装订为双页翻书…
            </p>
          )}
        </div>
      </div>

      {readMode === "flip" && !streaming ? (
        <BookFlipReader
          title={novel.title}
          hook={novel.hook}
          chapters={novel.chapters}
        />
      ) : (
        <div className="space-y-14">
          {unlockedChapters.map((c, i) => (
            <article key={i} className="space-y-4">
              <div className="space-y-1">
                <p className="font-mono text-[11px] tracking-widest text-amber-300/80">
                  CHAPTER {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="text-xl font-bold tracking-tight text-white">
                  {c.title}
                </h3>
              </div>
              <div className="space-y-5 text-[16px] leading-8 text-zinc-100/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                {(c.text ?? "").split(/\n{2,}/).map((para, idx, arr) => (
                  <p key={idx} className="indent-8">
                    {para.trim()}
                    {streaming &&
                      i === unlockedChapters.length - 1 &&
                      idx === arr.length - 1 && (
                        <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-amber-300 align-middle" />
                      )}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 已开放章节读完后的解锁入口（两种阅读模式共享，支付逻辑零改动） */}
      <div className="space-y-14">

        {/* 读者读完前两章往下滑到这里，才出现后续章节目录与解锁入口 */}
        {lockedChapters.length > 0 && (
          <div className="space-y-6 border-t border-white/15 pt-10">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.25em] text-amber-200/75">
                后 续 剧 情 章 节
              </p>
              <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-black/30 backdrop-blur-sm">
                {novel.chapters.map((c, i) =>
                  c.text ? null : (
                    <div
                      key={i}
                      className="flex items-center justify-between px-5 py-3.5 text-sm"
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-amber-300/75">
                          CH {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-medium text-zinc-100">
                          {c.title}
                        </span>
                      </div>
                      <span className="text-xs text-zinc-400">🔒 待解锁</span>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-white/15 bg-black/45 p-7 text-center backdrop-blur-md">
              <p className="text-base font-semibold text-white">
                想知道接下来的故事吗？
              </p>
              <p className="text-xs leading-6 text-zinc-300">
                一次性 ¥1.9 解锁后续全部章节，继续在夜空下读完你的一年
              </p>
              <UnlockButton albumId={albumId} label="解锁全部后续章节 ¥1.9" />
            </div>
          </div>
        )}

        {paid && lockedChapters.length === 0 && (
          <p className="pt-4 text-center text-xs text-emerald-300/90">
            ✨ 已解锁全部番外小说章节
          </p>
        )}
      </div>
    </section>
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";

// 每本拾光册按请求实时读库，不做静态预渲染
export const instant = false;

interface AlbumRow {
  content: string;
  paid: number;
}

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = getDb()
    .prepare("SELECT content, paid FROM albums WHERE id = ?")
    .get(id) as AlbumRow | undefined;
  if (!row) notFound();

  const content = JSON.parse(row.content) as AlbumContent;
  const paid = !!row.paid;

  return (
    <div className="flex flex-1 flex-col items-center bg-gradient-to-b from-orange-50 to-white dark:from-zinc-900 dark:to-black">
      <main className="w-full max-w-lg space-y-8 p-6">
        <header className="space-y-2 pt-10 text-center">
          <p className="text-xs tracking-widest text-orange-500">
            周年拾光册
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            {content.title}
          </h1>
          <p className="text-sm text-zinc-500">{content.subtitle}</p>
          {!paid && (
            <p className="text-xs text-zinc-400">（预览版 · 带水印）</p>
          )}
        </header>

        <section className="space-y-4">
          {content.scenes.map((s, i) => (
            <div
              key={i}
              className="rounded-2xl border border-orange-100 bg-white/70 p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs text-orange-500">
                  {s.month}
                </span>
                <span className="text-xs text-zinc-400">
                  情绪 {"♥".repeat(Math.round(content.curve[i] / 2)) || "♥"}
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold">{s.title}</h2>
              <p className="mt-1 leading-7 text-zinc-600 dark:text-zinc-300">
                {s.text}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl bg-orange-600 p-6 text-center text-white">
          <p className="text-4xl">{content.tag.emoji}</p>
          <p className="mt-2 text-xl font-bold">这一年，你是{content.tag.name}</p>
          <p className="mt-1 text-sm text-orange-100">{content.tag.blurb}</p>
        </section>

        <footer className="pb-10 text-center">
          {paid ? (
            <p className="text-sm text-green-600">已解锁高清版</p>
          ) : (
            <p className="text-sm text-zinc-400">
              高清无水印版 + 分享海报即将开放解锁（付费墙下一步接入）
            </p>
          )}
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-zinc-400 hover:text-zinc-600"
          >
            ← 回到首页
          </Link>
        </footer>
      </main>
    </div>
  );
}

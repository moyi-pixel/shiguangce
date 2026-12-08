import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlbum } from "@/lib/db";
import { UnlockButton } from "@/components/UnlockButton";
import { NovelChapters } from "./chapters";

// 每本小说按请求实时读库
export const instant = false;

export default async function NovelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await getAlbum(id);
  if (!row || !row.content) notFound();

  const paid = !!row.paid;

  return (
    <div className="relative flex flex-1 flex-col items-center text-zinc-100">
      {/* 固定全屏夜空背景图 + 暗调遮罩，确保文字铺满夜空且清晰可读 */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/scenes/night-hills.webp')" }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-b from-zinc-950/60 via-zinc-950/75 to-zinc-950/88 backdrop-blur-[1.5px]"
      />

      <main className="w-full max-w-2xl space-y-12 px-6 py-12 sm:px-10">
        <header className="space-y-3 text-center">
          <p className="text-[11px] tracking-[0.45em] text-amber-300/80">
            番 外 小 说 · 夜 空 篇
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow">
            你的一年，是一部小说
          </h1>
          <p className="text-sm text-zinc-300/85">
            主角：你 · 作者：拾光册 AI
          </p>
        </header>

        <NovelChapters albumId={id} paid={paid} />

        {/* 底部付费解锁与返回 */}
        <footer className="space-y-6 pb-8 text-center">
          {!paid ? (
            <div className="space-y-4 rounded-3xl border border-white/15 bg-black/45 p-7 backdrop-blur-md">
              <p className="text-base font-semibold text-white">
                想读完这本属于你的小说？
              </p>
              <p className="text-xs leading-6 text-zinc-300">
                第 1 章免费试读 · 一次性 ¥1.9 解锁全本连载章节
              </p>
              <UnlockButton albumId={id} />
            </div>
          ) : (
            <p className="text-xs text-emerald-300/90">
              ✨ 已解锁完整番外小说全本
            </p>
          )}
          <Link
            href={`/album/${id}`}
            className="inline-block text-xs text-zinc-300/70 transition hover:text-white"
          >
            ← 返回我的拾光册
          </Link>
        </footer>
      </main>
    </div>
  );
}

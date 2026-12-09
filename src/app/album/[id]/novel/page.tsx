import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlbum } from "@/lib/db";
import { StarfieldParticles } from "@/components/StarfieldParticles";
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
  if ((!row || !row.content) && id !== "demo-2026") notFound();

  const paid = !!row?.paid;

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col items-center overflow-x-hidden bg-gradient-to-b from-[#090d1b] via-[#101936] to-[#1a183b] pb-[max(2rem,env(safe-area-inset-bottom))] text-zinc-100">
      {/* 固定全屏夜空背景图 + 夜空渐变兜底 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <img
          src="/scenes/night-hills.webp"
          alt=""
          className="h-full w-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/55 via-zinc-950/70 to-zinc-950/90 backdrop-blur-[1.5px]" />
      </div>

      <StarfieldParticles id={`novel-stars-${id}`} tint="night" />

      <main className="relative z-10 w-full max-w-4xl space-y-10 px-4 py-10 sm:px-10 sm:py-12">
        <header className="space-y-3 text-center">
          <p className="text-[11px] tracking-[0.45em] text-amber-300/80">
            番 外 小 说 · 夜 空 篇
          </p>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-white drop-shadow">
            你的一年，是一部小说
          </h1>
          <p className="text-sm text-zinc-300/85">
            主角：你 · 作者：拾光册 AI
          </p>
        </header>

        <NovelChapters albumId={id} paid={paid} />

        <footer className="pb-6 text-center">
          <Link
            href={`/album/${id}`}
            className="inline-block text-xs text-zinc-300/75 transition hover:text-white"
          >
            ← 返回我的拾光册
          </Link>
        </footer>
      </main>
    </div>
  );
}

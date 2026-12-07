import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { getSceneArt, pickSceneIds } from "@/components/illustrations";
import { Watermark } from "@/components/Watermark";
import { UnlockButton } from "@/components/UnlockButton";
import { NovelChapters } from "./chapters";
import { getAlbumTheme } from "@/lib/themes";
import { resolveAvailableScenes, resolveSceneId } from "@/lib/sceneFiles";

// 每本小说按请求实时读库
export const instant = false;

interface AlbumRow {
  content: string;
  style: string | null;
  paid: number;
}

export default async function NovelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = getDb()
    .prepare("SELECT content, style, paid FROM albums WHERE id = ?")
    .get(id) as AlbumRow | undefined;
  if (!row) notFound();

  const content = JSON.parse(row.content) as AlbumContent;
  const paid = !!row.paid;
  const theme = getAlbumTheme(row.style);
  const heroId = resolveSceneId(theme.heroScene, "night-hills");
  const availablePool = resolveAvailableScenes(theme.scenePool);
  const heroArt = getSceneArt(heroId);
  const sceneArtIds = pickSceneIds(content.curve, heroId, availablePool);

  return (
    <div className={`flex flex-1 flex-col items-center ${theme.pageBgClass}`}>
      <main className="w-full max-w-lg space-y-10 p-5 pb-10">
        {/* 书封：夜山丘打底 */}
        <header className="relative -mx-5 overflow-hidden rounded-b-3xl">
          {heroArt && <heroArt.Component />}
          {!paid && <Watermark />}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-10 text-center">
            <p className="text-[10px] tracking-[0.4em] text-white/75">
              番 外 小 说
            </p>
            <h1 className="mt-3 text-2xl font-bold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
              你的一年，是一部小说
            </h1>
            <p className="mt-2 text-sm text-white/85 drop-shadow">
              主角：你 · 作者：拾光册 AI
            </p>
            <p className="mt-5 animate-bounce text-lg text-white/70">↓</p>
          </div>
        </header>

        <NovelChapters albumId={id} paid={paid} sceneArtIds={sceneArtIds} />

        {/* 付费墙 */}
        <footer className="space-y-6 pb-8 text-center">
          {!paid && (
            <div className={`space-y-4 rounded-3xl border bg-white/70 p-6 dark:bg-zinc-900/70 ${theme.cardBorderClass}`}>
              <p className="text-base font-semibold">想读完这本小说？</p>
              <p className="text-xs leading-6 text-zinc-500">
                一次性 ¥1.9 解锁：完整小说全本
                <br />
                + 高清无水印长卷 + 纪念册 PDF 导出
              </p>
              <UnlockButton albumId={id} />
            </div>
          )}
          <Link
            href={`/album/${id}`}
            className="inline-block text-xs text-zinc-400 hover:text-zinc-600"
          >
            ← 返回我的拾光册
          </Link>
        </footer>
      </main>
    </div>
  );
}

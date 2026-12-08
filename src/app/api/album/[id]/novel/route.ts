import { NextRequest, NextResponse } from "next/server";
import { getAlbum, saveAlbumNovel } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import {
  completeNovelRest,
  generateNovel,
  MOCK_NOVEL,
  NovelContent,
} from "@/lib/novel";

export const maxDuration = 60;

/** 黄金前两章免费试读，第 3 章起付费解锁 */
const FREE_CHAPTERS = 2;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const row = await getAlbum(id);
  if (!row || !row.content) {
    return NextResponse.json({ error: "拾光册不存在" }, { status: 404 });
  }

  const paid = !!row.paid;
  const albumContent = JSON.parse(row.content) as AlbumContent;

  let novel: NovelContent;
  let source: "glm" | "mock" | "cache";
  const cachedNovel = row.novel ? (JSON.parse(row.novel) as NovelContent) : null;
  const isMockCache =
    !!cachedNovel &&
    cachedNovel.title === MOCK_NOVEL.title &&
    cachedNovel.hook === MOCK_NOVEL.hook;

  if (id === "demo-2026") {
    novel = MOCK_NOVEL;
    source = "cache";
  } else if (cachedNovel && cachedNovel.v === 3 && !isMockCache) {
    novel = cachedNovel;
    source = "cache";
  } else {
    const result = await generateNovel(albumContent);
    novel = result.novel;
    source = result.source;
    // 仅持久化真实 AI 生成的小说，绝不把回退模板写入数据库缓存
    if (source === "glm") {
      await saveAlbumNovel(id, JSON.stringify(novel));
    }
  }

  // 已付费但第 3~4 章正文尚未补写时，在此阶段按需补写并回存
  if (paid && novel.chapters.some((c, i) => i >= FREE_CHAPTERS && !c.text)) {
    novel = await completeNovelRest(albumContent, novel);
    if (id !== "demo-2026") {
      await saveAlbumNovel(id, JSON.stringify(novel));
    }
  }

  // 未支付：开放前两章，第 3 章起正文服务端裁剪
  const chapters = novel.chapters.map((c, i) =>
    paid || i < FREE_CHAPTERS ? c : { title: c.title, text: null }
  );

  return NextResponse.json(
    {
      novel: { ...novel, chapters },
      source,
      paid,
      freeChapters: FREE_CHAPTERS,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

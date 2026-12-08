import { NextRequest, NextResponse } from "next/server";
import { getAlbum, saveAlbumNovel } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { generateNovel, NovelContent } from "@/lib/novel";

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

  // 惰性生成：首次访问（或前页预加载）触发 AI 写作并缓存进库，之后秒开
  let novel: NovelContent;
  let source: "glm" | "mock" | "cache";
  const cachedNovel = row.novel ? (JSON.parse(row.novel) as NovelContent) : null;
  if (cachedNovel && cachedNovel.v === 3) {
    novel = cachedNovel;
    source = "cache";
  } else {
    try {
      const result = await generateNovel(JSON.parse(row.content) as AlbumContent);
      novel = result.novel;
      source = result.source;
      await saveAlbumNovel(id, JSON.stringify(novel));
    } catch (err) {
      console.error("生成小说失败:", err);
      return NextResponse.json({ error: "小说生成失败，请重试" }, { status: 500 });
    }
  }

  // 未支付：开放前两章，第 3 章起正文服务端裁剪
  const chapters = novel.chapters.map((c, i) =>
    paid || i < FREE_CHAPTERS ? c : { title: c.title, text: null }
  );

  return NextResponse.json({
    novel: { ...novel, chapters },
    source,
    paid,
    freeChapters: FREE_CHAPTERS,
  });
}

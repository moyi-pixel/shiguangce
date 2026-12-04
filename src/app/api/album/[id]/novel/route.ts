import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import { generateNovel, NovelContent } from "@/lib/novel";

interface AlbumRow {
  content: string;
  novel: string | null;
  paid: number;
}

/** 免费预览章节数：第 1 章全文，其余服务端裁剪不下发正文 */
const FREE_CHAPTERS = 1;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const row = getDb()
    .prepare("SELECT content, novel, paid FROM albums WHERE id = ?")
    .get(id) as AlbumRow | undefined;
  if (!row) {
    return NextResponse.json({ error: "拾光册不存在" }, { status: 404 });
  }

  const paid = !!row.paid;

  // 惰性生成：首次访问触发 AI 写作并缓存进库，之后直接读缓存
  let novel: NovelContent;
  let source: "glm" | "mock" | "cache";
  if (row.novel) {
    novel = JSON.parse(row.novel) as NovelContent;
    source = "cache";
  } else {
    try {
      const result = await generateNovel(JSON.parse(row.content) as AlbumContent);
      novel = result.novel;
      source = result.source;
      getDb()
        .prepare("UPDATE albums SET novel = ? WHERE id = ?")
        .run(JSON.stringify(novel), id);
    } catch (err) {
      console.error("生成小说失败:", err);
      return NextResponse.json({ error: "小说生成失败，请重试" }, { status: 500 });
    }
  }

  // 未支付：第 1 章之后正文服务端裁剪，防前端绕过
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

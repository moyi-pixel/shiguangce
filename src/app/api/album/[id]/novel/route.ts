import { NextRequest, NextResponse } from "next/server";
import { getAlbum, saveAlbumNovel } from "@/lib/db";
import { AlbumContent } from "@/lib/questions";
import {
  completeNovelRest,
  generateNovel,
  generateNovelStream,
  MOCK_NOVEL,
  NovelContent,
} from "@/lib/novel";

export const maxDuration = 60;

/** 黄金前两章免费试读，第 3 章起付费解锁 */
const FREE_CHAPTERS = 2;

function trimUnpaidChapters(novel: NovelContent, paid: boolean) {
  return {
    ...novel,
    chapters: novel.chapters.map((c, i) =>
      paid || i < FREE_CHAPTERS ? c : { title: c.title, text: null }
    ),
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const row = await getAlbum(id);
  if (!row || !row.content) {
    return NextResponse.json({ error: "拾光册不存在" }, { status: 404 });
  }

  const paid = !!row.paid;
  const albumContent = JSON.parse(row.content) as AlbumContent;
  const cachedNovel = row.novel ? (JSON.parse(row.novel) as NovelContent) : null;
  const isMockCache =
    !!cachedNovel &&
    cachedNovel.title === MOCK_NOVEL.title &&
    cachedNovel.hook === MOCK_NOVEL.hook;

  const hasValidCache =
    id === "demo-2026" || (!!cachedNovel && cachedNovel.v === 3 && !isMockCache);
  const wantStream = req.nextUrl.searchParams.get("stream") === "1";

  if (wantStream && !hasValidCache) {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (payload: unknown) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        };
        try {
          const result = await generateNovelStream(albumContent, (partial) => {
            send({
              type: "delta",
              novel: trimUnpaidChapters(partial, paid),
              paid,
              freeChapters: FREE_CHAPTERS,
            });
          });
          let finalNovel = result.novel;
          const source = result.source;
          if (source === "glm") {
            await saveAlbumNovel(id, JSON.stringify(finalNovel));
          }
          if (
            paid &&
            finalNovel.chapters.some((c, i) => i >= FREE_CHAPTERS && !c.text)
          ) {
            finalNovel = await completeNovelRest(albumContent, finalNovel);
            await saveAlbumNovel(id, JSON.stringify(finalNovel));
          }
          send({
            type: "done",
            novel: trimUnpaidChapters(finalNovel, paid),
            source,
            paid,
            freeChapters: FREE_CHAPTERS,
          });
        } catch (err) {
          send({
            type: "error",
            error: err instanceof Error ? err.message : "生成失败",
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  let novel: NovelContent;
  let source: "glm" | "mock" | "cache";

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

  const payload = {
    novel: trimUnpaidChapters(novel, paid),
    source,
    paid,
    freeChapters: FREE_CHAPTERS,
  };

  if (wantStream) {
    return new Response(
      `data: ${JSON.stringify({ type: "done", ...payload })}\n\n`,
      {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-store, no-transform",
        },
      }
    );
  }

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}

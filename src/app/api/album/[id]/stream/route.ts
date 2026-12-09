import { NextRequest, after } from "next/server";
import { getAlbum, saveAlbumContent, saveAlbumNovel } from "@/lib/db";
import { generateAlbumStream } from "@/lib/album";
import { generateNovel } from "@/lib/novel";
import { AlbumContent } from "@/lib/questions";

export const maxDuration = 60;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const row = await getAlbum(id);
  if (!row || !row.content) {
    return new Response(
      `data: ${JSON.stringify({ type: "error", error: "拾光册不存在" })}\n\n`,
      {
        status: 404,
        headers: { "Content-Type": "text/event-stream; charset=utf-8" },
      }
    );
  }

  const parsed = JSON.parse(row.content) as AlbumContent & { pending?: boolean };
  if (!parsed.pending) {
    return new Response(
      `data: ${JSON.stringify({ type: "done", content: parsed, source: "cache" })}\n\n`,
      {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-store, no-transform",
        },
      }
    );
  }

  const answers = (() => {
    try {
      const arr = JSON.parse(row.answers || "[]");
      return Array.isArray(arr) ? arr.map(String) : [];
    } catch {
      return [];
    }
  })();

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: unknown) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
        );
      };

      try {
        const { content, source } = await generateAlbumStream(
          answers,
          (partial) => {
            send({ type: "delta", content: partial });
          }
        );

        await saveAlbumContent(id, JSON.stringify(content));

        // 相册落库后在后台抢跑预生成番外小说
        after(async () => {
          try {
            const { novel, source: novelSource } = await generateNovel(content);
            if (novelSource === "glm") {
              await saveAlbumNovel(id, JSON.stringify(novel));
            }
          } catch (err) {
            console.warn("后台预生成番外小说失败:", err);
          }
        });

        send({ type: "done", content, source });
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

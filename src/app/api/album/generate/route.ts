import { NextRequest, NextResponse, after } from "next/server";
import { randomUUID } from "crypto";
import { createAlbum, saveAlbumNovel } from "@/lib/db";
import { generateAlbum } from "@/lib/album";
import { generateNovel } from "@/lib/novel";
import { getAlbumTheme } from "@/lib/themes";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      answers?: unknown;
      style?: unknown;
      instant?: unknown;
    };
    if (
      !Array.isArray(body.answers) ||
      body.answers.length === 0 ||
      body.answers.length > 10
    ) {
      return NextResponse.json({ error: "answers 参数无效" }, { status: 400 });
    }
    const answers = body.answers.map((a) =>
      typeof a === "string" ? a.slice(0, 800) : ""
    );
    if (answers.every((a) => !a.trim())) {
      return NextResponse.json({ error: "请先回答访谈问题再生成" }, { status: 400 });
    }
    const theme = getAlbumTheme(typeof body.style === "string" ? body.style : null);
    const albumId = randomUUID();

    if (body.instant === true) {
      const pendingStub = {
        pending: true,
        title: "正在冲洗你的拾光册…",
        subtitle: "AI 正在整理你的 6 段年度记忆",
        scenes: [],
        curve: [],
        tag: {
          name: "拾光者",
          emoji: "✨",
          blurb: "正在为你凝练年度关键词…",
        },
      };
      await createAlbum({
        id: albumId,
        answers: JSON.stringify(answers),
        content: JSON.stringify(pendingStub),
        style: theme.id,
      });
      return NextResponse.json({
        albumId,
        pending: true,
        style: theme.id,
        content: pendingStub,
      });
    }

    const { content, source } = await generateAlbum(answers);

    await createAlbum({
      id: albumId,
      answers: JSON.stringify(answers),
      content: JSON.stringify(content),
      style: theme.id,
    });

    // 建册完成的瞬间在服务端后台抢跑写番外小说，替前端“偷秒”
    after(async () => {
      try {
        const { novel, source: novelSource } = await generateNovel(content);
        if (novelSource === "glm") {
          await saveAlbumNovel(albumId, JSON.stringify(novel));
        }
      } catch (err) {
        console.warn("后台预生成番外小说失败:", err);
      }
    });

    return NextResponse.json({ albumId, source, style: theme.id, content });
  } catch (err) {
    console.error("生成拾光册失败:", err);
    const message = err instanceof Error ? err.message : "生成失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

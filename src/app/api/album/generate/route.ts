import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db";
import { generateAlbum } from "@/lib/album";
import { getAlbumTheme } from "@/lib/themes";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      answers?: unknown;
      style?: unknown;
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
    const theme = getAlbumTheme(typeof body.style === "string" ? body.style : null);

    const { content, source } = await generateAlbum(answers);
    const albumId = randomUUID();

    const db = getDb();
    db.prepare(
      "INSERT INTO albums (id, answers, content, style) VALUES (?, ?, ?, ?)"
    ).run(albumId, JSON.stringify(answers), JSON.stringify(content), theme.id);

    return NextResponse.json({ albumId, source, style: theme.id, content });
  } catch (err) {
    console.error("生成拾光册失败:", err);
    const message = err instanceof Error ? err.message : "生成失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

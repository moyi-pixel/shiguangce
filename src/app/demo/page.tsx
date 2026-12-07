import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { MOCK_ALBUM } from "@/lib/album";

export const instant = false;

/** 官方示例拾光册直达入口：确保示例记录存在后跳转到长卷页 */
export default function DemoAlbumRedirectPage() {
  const db = getDb();
  const demoId = "demo-2026";
  db.prepare(
    "INSERT INTO albums (id, answers, content, style, paid) VALUES (?, ?, ?, ?, 0) ON CONFLICT(id) DO NOTHING"
  ).run(demoId, "[]", JSON.stringify(MOCK_ALBUM), "night");

  redirect(`/album/${demoId}`);
}

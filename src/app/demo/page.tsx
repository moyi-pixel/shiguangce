import { redirect } from "next/navigation";
import { ensureDemoAlbum } from "@/lib/db";
import { MOCK_ALBUM } from "@/lib/album";

export const instant = false;

/** 官方示例拾光册直达入口：确保示例记录存在后跳转到长卷页 */
export default async function DemoAlbumRedirectPage() {
  const demoId = "demo-2026";
  await ensureDemoAlbum(demoId, JSON.stringify(MOCK_ALBUM), "night");

  redirect(`/album/${demoId}`);
}

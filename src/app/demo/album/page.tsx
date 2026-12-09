import { redirect } from "next/navigation";
import { ensureDemoAlbum } from "@/lib/db";
import { MOCK_ALBUM } from "@/lib/album";

export const instant = false;

/** 兼容 /demo/album 直达入口：确保示例记录存在后跳转到 /album/demo-2026 */
export default async function DemoAlbumNestedRedirectPage() {
  const demoId = "demo-2026";
  await ensureDemoAlbum(demoId, JSON.stringify(MOCK_ALBUM), "night");

  redirect(`/album/${demoId}`);
}

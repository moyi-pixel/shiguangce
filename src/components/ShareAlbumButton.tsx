"use client";

import { useState } from "react";

export function ShareAlbumButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // 兜底：不支持 clipboard API 时选中当前地址提示用户复制
      window.prompt("复制下方相册链接分享给朋友：", window.location.href);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/15 px-6 text-sm font-medium text-white shadow-sm backdrop-blur-md transition hover:bg-white/25 print:hidden"
    >
      <span>{copied ? "✓ 已复制" : "🔗 复制链接分享"}</span>
    </button>
  );
}

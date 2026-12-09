"use client";

import { useState } from "react";

export function DemoLinkButton({
  href = "/album/demo-2026",
  label = "先看一份示例拾光册",
  className = "",
}: {
  href?: string;
  label?: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);

  return (
    <a
      href={href}
      onClick={() => setLoading(true)}
      className={`${className} ${loading ? "pointer-events-none opacity-75" : ""}`}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          正在打开示例拾光册…
        </span>
      ) : (
        label
      )}
    </a>
  );
}

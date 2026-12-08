"use client";

import { useEffect } from "react";

/** 用户浏览拾光册长卷时，后台静默触发小说生成并落库缓存，点进小说页即可秒开 */
export function NovelPrefetch({ albumId }: { albumId: string }) {
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/album/${albumId}/novel`, { signal: controller.signal }).catch(
      () => {}
    );
    return () => controller.abort();
  }, [albumId]);

  return null;
}

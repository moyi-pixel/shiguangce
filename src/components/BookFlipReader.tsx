"use client";

import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";

interface BookChapter {
  title: string;
  text: string | null;
}

interface BookPageData {
  kind: "cover" | "chapter" | "locked";
  chapterNum?: string;
  title: string;
  paragraphs?: string[];
  subHint?: string;
}

const BookPage = forwardRef<
  HTMLDivElement,
  { page: BookPageData; pageNum: number; totalPages: number }
>(function BookPage({ page, pageNum, totalPages }, ref) {
  if (page.kind === "cover") {
    return (
      <div
        ref={ref}
        className="flex h-full flex-col items-center justify-between rounded-r-xl border border-amber-200/20 bg-gradient-to-br from-[#161e38] via-[#1c2444] to-[#0f172a] p-7 text-center text-amber-50 shadow-inner"
      >
        <p className="font-mono text-[10px] tracking-[0.35em] text-amber-300/80">
          周 年 拾 光 册 · 番 外 小 说
        </p>
        <div className="space-y-4">
          <p className="text-3xl">🌙</p>
          <h3 className="font-serif text-2xl font-bold leading-snug text-white">
            《{page.title}》
          </h3>
          {page.subHint && (
            <p className="mx-auto max-w-xs text-xs leading-6 text-slate-300">
              {page.subHint}
            </p>
          )}
        </div>
        <p className="text-[11px] text-amber-200/70">
          点击右侧或拖拽书角开始翻页 →
        </p>
      </div>
    );
  }

  if (page.kind === "locked") {
    return (
      <div
        ref={ref}
        className="flex h-full flex-col items-center justify-between border border-stone-300/60 bg-[#f6f1e6] p-7 text-center text-stone-800 shadow-inner"
      >
        <p className="font-mono text-[11px] tracking-[0.25em] text-amber-700">
          {page.chapterNum}
        </p>
        <div className="space-y-3">
          <p className="text-3xl">🔒</p>
          <h4 className="font-serif text-lg font-bold text-stone-900">
            {page.title}
          </h4>
          <p className="mx-auto max-w-[230px] text-xs leading-6 text-stone-600">
            本章节尚未解锁。请在书页下方点击「解锁全部后续章节 ¥1.9」后继续阅读。
          </p>
        </div>
        <p className="font-mono text-[10px] text-stone-400">
          {pageNum} / {totalPages}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="flex h-full flex-col justify-between border border-stone-300/70 bg-[#fbf7ee] p-5 text-stone-800 shadow-inner sm:p-6"
    >
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
        <div className="border-b border-stone-300/70 pb-2">
          <p className="font-mono text-[10px] tracking-[0.22em] text-amber-700">
            {page.chapterNum}
          </p>
          <h4 className="mt-0.5 font-serif text-base font-bold text-stone-900">
            {page.title}
          </h4>
        </div>
        <div className="space-y-2.5 text-[13px] leading-6 text-stone-700 sm:text-[13.5px] sm:leading-6">
          {page.paragraphs?.map((p, idx) => (
            <p key={idx} className="indent-6">
              {p}
            </p>
          ))}
        </div>
      </div>
      <p className="shrink-0 pt-2 text-right font-mono text-[10px] text-stone-400">
        {pageNum} / {totalPages}
      </p>
    </div>
  );
});

/** 翻书模式阅读器：桌面双页展开、手机单页，支持拖拽/点击翻页 */
export function BookFlipReader({
  title,
  hook,
  chapters,
}: {
  title: string;
  hook: string;
  chapters: BookChapter[];
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flipRef = useRef<any>(null);
  const [singlePageMode, setSinglePageMode] = useState(true);
  const [isNarrowMobile, setIsNarrowMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    const mqSpread = window.matchMedia("(max-width: 899px)");
    const mqMobile = window.matchMedia("(max-width: 639px)");
    setSinglePageMode(mqSpread.matches);
    setIsNarrowMobile(mqMobile.matches);
    const onSpread = (e: MediaQueryListEvent) => setSinglePageMode(e.matches);
    const onMobile = (e: MediaQueryListEvent) => setIsNarrowMobile(e.matches);
    mqSpread.addEventListener("change", onSpread);
    mqMobile.addEventListener("change", onMobile);
    return () => {
      mqSpread.removeEventListener("change", onSpread);
      mqMobile.removeEventListener("change", onMobile);
    };
  }, []);

  const pages = useMemo<BookPageData[]>(() => {
    const list: BookPageData[] = [
      { kind: "cover", title, subHint: hook },
    ];
    chapters.forEach((ch, idx) => {
      const num = `CHAPTER ${String(idx + 1).padStart(2, "0")}`;
      if (!ch.text) {
        list.push({
          kind: "locked",
          chapterNum: num,
          title: ch.title,
        });
        return;
      }
      const rawParas = ch.text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      // 每页控制在 ~170 字以内，保证无论手机还是桌面都能完整显示且底部页码留白充足
      const chunks: string[][] = [];
      let buf: string[] = [];
      let len = 0;
      for (const p of rawParas) {
        if (len > 0 && len + p.length > 175) {
          chunks.push(buf);
          buf = [p];
          len = p.length;
        } else {
          buf.push(p);
          len += p.length;
        }
      }
      if (buf.length > 0) chunks.push(buf);

      chunks.forEach((paras, ci) => {
        list.push({
          kind: "chapter",
          chapterNum: num,
          title: ci === 0 ? ch.title : `${ch.title}（续）`,
          paragraphs: paras,
        });
      });
    });
    return list;
  }, [title, hook, chapters]);

  const pageWidth = isNarrowMobile ? 310 : singlePageMode ? 420 : 380;
  const pageHeight = isNarrowMobile ? 460 : 520;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex w-full justify-center overflow-hidden py-2">
        <HTMLFlipBook
          key={singlePageMode ? (isNarrowMobile ? "m-flip" : "t-flip") : "d-flip"}
          ref={flipRef}
          width={pageWidth}
          height={pageHeight}
          size="fixed"
          minWidth={280}
          maxWidth={440}
          minHeight={420}
          maxHeight={560}
          showCover
          mobileScrollSupport
          usePortrait={singlePageMode}
          drawShadow
          maxShadowOpacity={0.35}
          flippingTime={650}
          onFlip={(e: { data: number }) => setCurrentPage(e.data)}
          className="shadow-2xl"
          style={{}}
          startPage={0}
          startZIndex={0}
          autoSize={false}
          clickEventForward
          useMouseEvents
          swipeDistance={30}
          showPageCorners
          disableFlipByClick={false}
        >
          {pages.map((p, idx) => (
            <BookPage
              key={idx}
              page={p}
              pageNum={idx + 1}
              totalPages={pages.length}
            />
          ))}
        </HTMLFlipBook>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => flipRef.current?.pageFlip()?.flipPrev()}
          className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs text-white transition hover:bg-white/20"
        >
          ← 上一页
        </button>
        <span className="font-mono text-xs text-amber-200/80">
          第 {currentPage + 1} / {pages.length} 页
        </span>
        <button
          type="button"
          onClick={() => flipRef.current?.pageFlip()?.flipNext()}
          className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs text-white transition hover:bg-white/20"
        >
          下一页 →
        </button>
      </div>
    </div>
  );
}

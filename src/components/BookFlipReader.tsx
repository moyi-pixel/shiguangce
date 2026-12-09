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
      className="flex h-full flex-col justify-between border border-stone-300/70 bg-[#fbf7ee] p-6 text-stone-800 shadow-inner sm:p-7"
    >
      <div className="space-y-3 overflow-hidden">
        <div className="border-b border-stone-300/70 pb-2">
          <p className="font-mono text-[10px] tracking-[0.22em] text-amber-700">
            {page.chapterNum}
          </p>
          <h4 className="mt-0.5 font-serif text-base font-bold text-stone-900">
            {page.title}
          </h4>
        </div>
        <div className="space-y-2.5 text-[13px] leading-6 text-stone-700 sm:text-[14px] sm:leading-7">
          {page.paragraphs?.map((p, idx) => (
            <p key={idx} className="indent-6">
              {p}
            </p>
          ))}
        </div>
      </div>
      <p className="pt-2 text-right font-mono text-[10px] text-stone-400">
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
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    setIsMobile(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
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
      const paras = ch.text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      // 每页排 2 个自然段，确保书页文字舒展不溢出
      for (let i = 0; i < paras.length; i += 2) {
        list.push({
          kind: "chapter",
          chapterNum: num,
          title: i === 0 ? ch.title : `${ch.title}（续）`,
          paragraphs: paras.slice(i, i + 2),
        });
      }
    });
    return list;
  }, [title, hook, chapters]);

  const pageWidth = isMobile ? 310 : 380;
  const pageHeight = isMobile ? 450 : 510;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex w-full justify-center overflow-hidden py-2">
        <HTMLFlipBook
          key={isMobile ? "mobile-flip" : "desktop-flip"}
          ref={flipRef}
          width={pageWidth}
          height={pageHeight}
          size="fixed"
          minWidth={280}
          maxWidth={420}
          minHeight={400}
          maxHeight={560}
          showCover
          mobileScrollSupport
          usePortrait={isMobile}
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

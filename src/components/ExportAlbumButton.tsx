"use client";

export default function ExportAlbumButton() {
  return (
    <div className="space-y-1.5 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-orange-300 bg-white px-5 text-xs font-medium text-orange-700 shadow-sm transition-colors hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-orange-300 dark:hover:bg-zinc-800"
      >
        <span>🖨️</span>
        <span>导出纪念册 PDF / 打印保存</span>
      </button>
      <p className="text-[11px] text-zinc-400">
        点击后在打印弹窗中选择「另存为 PDF」即可保存整本拾光册
      </p>
    </div>
  );
}

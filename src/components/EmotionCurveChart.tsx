"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts";

export interface EmotionPoint {
  month: string;
  title: string;
  summary: string;
  score: number;
}

/** ECharts 可交互情绪起伏曲线：支持 hover 详情、点击平滑定位到对应卡片 */
export function EmotionCurveChart({
  points,
  dark,
}: {
  points: EmotionPoint[];
  dark: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || points.length === 0) return;

    const chart = echarts.init(el, undefined, { renderer: "svg" });

    const textColor = dark ? "#e2e8f0" : "#44403c";
    const splitColor = dark ? "rgba(255,255,255,0.10)" : "rgba(120,113,108,0.15)";
    const lineColor = dark ? "#fbbf24" : "#ea580c";

    chart.setOption({
      grid: { left: 32, right: 18, top: 20, bottom: 28 },
      tooltip: {
        trigger: "axis",
        confine: true,
        backgroundColor: dark ? "rgba(15, 23, 42, 0.94)" : "rgba(255, 253, 248, 0.96)",
        borderColor: dark ? "rgba(251, 191, 36, 0.35)" : "rgba(234, 88, 12, 0.28)",
        borderWidth: 1,
        textStyle: {
          color: dark ? "#f8fafc" : "#1c1917",
          fontSize: 12,
        },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? 0;
          const p = points[idx];
          if (!p) return "";
          return `<div style="max-width:220px;white-space:normal;line-height:1.5;">
            <div style="font-weight:700;margin-bottom:2px;">${p.month} · ${p.title}（${p.score}/10）</div>
            <div style="opacity:0.85;">${p.summary}</div>
            <div style="margin-top:4px;font-size:11px;color:${lineColor};">点击定位到该回忆卡片</div>
          </div>`;
        },
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: points.map((p) => p.month),
        axisLine: { lineStyle: { color: splitColor } },
        axisLabel: { color: textColor, fontSize: 11 },
      },
      yAxis: {
        type: "value",
        min: 1,
        max: 10,
        interval: 3,
        splitLine: { lineStyle: { color: splitColor, type: "dashed" } },
        axisLabel: { color: textColor, fontSize: 11 },
      },
      series: [
        {
          name: "情绪值",
          type: "line",
          smooth: 0.38,
          symbol: "circle",
          symbolSize: 10,
          data: points.map((p) => p.score),
          itemStyle: {
            color: lineColor,
            borderColor: "#ffffff",
            borderWidth: 2,
          },
          lineStyle: {
            width: 3,
            color: lineColor,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: dark
                  ? "rgba(251, 191, 36, 0.32)"
                  : "rgba(234, 88, 12, 0.25)",
              },
              {
                offset: 1,
                color: dark
                  ? "rgba(251, 191, 36, 0.02)"
                  : "rgba(234, 88, 12, 0.02)",
              },
            ]),
          },
        },
      ],
    });

    const handleClick = (params: { dataIndex?: number }) => {
      if (typeof params.dataIndex !== "number") return;
      const target = document.getElementById(`scene-card-${params.dataIndex}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    chart.on("click", handleClick);

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      chart.off("click", handleClick);
      observer.disconnect();
      chart.dispose();
    };
  }, [points, dark]);

  return (
    <div className="w-full space-y-2">
      <div
        ref={containerRef}
        className="h-52 w-full sm:h-56"
        aria-label="年度情绪起伏交互图表"
      />
      <p
        className={`text-[11px] leading-relaxed ${
          dark ? "text-slate-400" : "text-stone-500"
        }`}
      >
        根据访谈中提到的情绪关键词生成（悬停或点击节点可查看并跳转对应卡片）
      </p>
    </div>
  );
}

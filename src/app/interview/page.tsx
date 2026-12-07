"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { INTERVIEW_QUESTIONS } from "@/lib/questions";
import { ALBUM_THEMES, type AlbumStyleId } from "@/lib/themes";

const THEME_LIST = Object.values(ALBUM_THEMES);

export default function InterviewPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(
    INTERVIEW_QUESTIONS.map(() => "")
  );
  const [style, setStyle] = useState<AlbumStyleId>("night");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = INTERVIEW_QUESTIONS.length;
  const done = step >= total;

  function setAnswer(value: string) {
    setAnswers((prev) => prev.map((a, i) => (i === step ? value : a)));
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/album/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, style }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "生成失败");
      router.push(`/album/${data.albumId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-8 bg-gradient-to-b from-orange-50 to-white p-8 dark:from-zinc-900 dark:to-black">
        <div className="text-center space-y-2">
          <p className="text-4xl">📖</p>
          <h1 className="text-2xl font-semibold">回答完毕</h1>
          <p className="text-sm text-zinc-500">
            挑一套喜欢的视觉主题，AI 正在把你的这一年写成拾光册…
          </p>
        </div>
        <div className="w-full max-w-sm space-y-2.5">
          {THEME_LIST.map((t) => {
            const active = style === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStyle(t.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-orange-500 bg-white shadow-sm ring-1 ring-orange-500/30 dark:bg-zinc-900"
                    : "border-orange-200/60 bg-white/60 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/50"
                }`}
              >
                <span className={`h-3.5 w-3.5 shrink-0 rounded-full ${t.badgeColor}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="truncate text-xs text-zinc-500">{t.tagline}</p>
                </div>
                {active && <span className="text-xs font-medium text-orange-600">已选</span>}
              </button>
            );
          })}
        </div>
        {error && (
          <p className="max-w-sm rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          onClick={submit}
          disabled={submitting}
          className="h-12 w-56 rounded-full bg-orange-600 text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
        >
          {submitting ? "生成中…" : "生成我的拾光册"}
        </button>
        <button
          onClick={() => {
            setStep(total - 1);
            setError(null);
          }}
          className="text-sm text-zinc-400 hover:text-zinc-600"
        >
          返回修改上一题
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-gradient-to-b from-orange-50 to-white dark:from-zinc-900 dark:to-black">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 p-6">
        <div className="flex gap-1.5">
          {INTERVIEW_QUESTIONS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${
                i <= step ? "bg-orange-500" : "bg-orange-500/20"
              }`}
            />
          ))}
        </div>
        <div className="space-y-6">
          <p className="text-sm text-orange-600">
            {step + 1} / {total}
          </p>
          <h1 className="text-2xl leading-relaxed font-semibold">
            {INTERVIEW_QUESTIONS[step]}
          </h1>
          <textarea
            value={answers[step]}
            onChange={(e) => setAnswer(e.target.value)}
            rows={4}
            autoFocus
            placeholder="想到什么写什么，细节越多，拾光册越动人"
            className="w-full resize-none rounded-2xl border border-orange-200 bg-white/80 p-4 text-base outline-none placeholder:text-zinc-400 focus:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="text-sm text-zinc-400 hover:text-zinc-600 disabled:opacity-0"
          >
            上一题
          </button>
          <button
            onClick={() => setStep((s) => s + 1)}
            className="h-11 w-28 rounded-full bg-orange-600 text-sm text-white transition-colors hover:bg-orange-700"
          >
            {answers[step] ? "下一题" : "跳过"}
          </button>
        </div>
      </main>
    </div>
  );
}

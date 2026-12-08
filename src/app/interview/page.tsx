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
  const [style, setStyle] = useState<AlbumStyleId>("daylight");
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

  const backdrop = (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 scale-105 bg-cover bg-center blur-[3px]"
        style={{ backgroundImage: "url('/scenes/bg-lake.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-b from-cyan-950/10 via-transparent to-teal-950/25"
      />
    </>
  );

  if (done) {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-center p-6">
        {backdrop}
        <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-3xl border border-white/80 bg-[#fffdf8]/88 p-7 shadow-2xl shadow-teal-950/20 backdrop-blur-xl sm:p-9">
          <div className="space-y-2 text-center">
            <p className="text-4xl">📖</p>
            <h1 className="font-serif text-2xl font-bold text-stone-800">
              回答完毕
            </h1>
            <p className="text-sm text-stone-600">
              挑一套喜欢的画册主题，AI 正在把你的这一年写成拾光册…
            </p>
          </div>
          <div className="w-full space-y-2.5">
            {THEME_LIST.map((t) => {
              const active = style === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStyle(t.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                    active
                      ? "border-teal-600 bg-teal-50/75 shadow-sm ring-1 ring-teal-500/30"
                      : "border-stone-200/80 bg-white/75 hover:bg-white"
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 shrink-0 rounded-full ${t.badgeColor}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-stone-800">
                      {t.name}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {t.tagline}
                    </p>
                  </div>
                  {active && (
                    <span className="text-xs font-medium text-teal-700">
                      已选
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {error && (
            <p className="w-full rounded-xl bg-red-50 p-3 text-center text-sm text-red-600">
              {error}
            </p>
          )}
          <button
            onClick={submit}
            disabled={submitting}
            className="h-12 w-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
          >
            {submitting ? "生成中…" : "生成我的拾光册"}
          </button>
          <button
            onClick={() => {
              setStep(total - 1);
              setError(null);
            }}
            className="text-sm text-stone-500 hover:text-stone-700"
          >
            返回修改上一题
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center p-6">
      {backdrop}
      <main className="flex w-full max-w-md flex-col gap-7 rounded-3xl border border-white/80 bg-[#fffdf8]/88 p-7 shadow-2xl shadow-teal-950/20 backdrop-blur-xl sm:p-9">
        <div className="flex gap-1.5">
          {INTERVIEW_QUESTIONS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-teal-600" : "bg-teal-600/20"
              }`}
            />
          ))}
        </div>
        <div className="space-y-5">
          <p className="font-mono text-xs font-medium tracking-wider text-teal-700">
            {step + 1} / {total}
          </p>
          <h1 className="font-serif text-2xl font-semibold leading-relaxed text-stone-800">
            {INTERVIEW_QUESTIONS[step]}
          </h1>
          <textarea
            value={answers[step]}
            onChange={(e) => setAnswer(e.target.value)}
            rows={4}
            autoFocus
            placeholder="想到什么写什么，细节越多，拾光册越动人"
            className="w-full resize-none rounded-2xl border border-stone-200 bg-white/90 p-4 text-base text-stone-800 outline-none placeholder:text-stone-400 focus:border-teal-500"
          />
        </div>
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="text-sm text-stone-500 hover:text-stone-700 disabled:opacity-0"
          >
            上一题
          </button>
          <button
            onClick={() => setStep((s) => s + 1)}
            className="h-11 w-28 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105"
          >
            {answers[step] ? "下一题" : "跳过"}
          </button>
        </div>
      </main>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { INTERVIEW_QUESTIONS } from "@/lib/questions";
import { AlbumStyleId, ALBUM_THEMES } from "@/lib/themes";
import { StarfieldParticles } from "@/components/StarfieldParticles";

const THEME_LIST = Object.values(ALBUM_THEMES) as (typeof ALBUM_THEMES)[AlbumStyleId][];

const GENERATING_STAGES = [
  "正在整理你的 6 段年度记忆…",
  "正在匹配情绪曲线与插画场景…",
  "正在为你装订专属拾光册…",
];

const SAMPLE_ANSWERS: string[] = [
  "3月18日凌晨五点，新版本顺利上线，我独自登上杭州北高峰看到西湖日出。",
  "感谢妈妈五月寄来新炒的龙井和手工鞋垫，还有深夜一直陪我改稿的朋友。",
  "7月23日暴雨夜需求被推翻，我拎着电脑在未来科技城路灯下发呆到十一点半。",
  "每晚睡前泡一壶热茶、在牛皮纸本子上写三行复盘，陪我走过一整年。",
  "年初立的三个目标完成了两个，想对年初的自己说：别急，慢慢走也算数。",
  "向光而行。",
];

export default function InterviewPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() =>
    INTERVIEW_QUESTIONS.map(() => "")
  );
  const [style, setStyle] = useState<AlbumStyleId>("night");
  const [submitting, setSubmitting] = useState(false);
  const [genStage, setGenStage] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const total = INTERVIEW_QUESTIONS.length;
  const done = step >= total;
  const progressPct = Math.round(((Math.min(step + 1, total)) / total) * 100);

  useEffect(() => {
    if (!submitting) {
      setGenStage(0);
      return;
    }
    const timer = setInterval(() => {
      setGenStage((prev) => (prev + 1) % GENERATING_STAGES.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [submitting]);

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
        body: JSON.stringify({ answers, style, instant: true }),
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
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-gradient-to-b from-[#090d1b] via-[#101936] to-[#1a183b] print:hidden"
      >
        <img
          src="/scenes/night-hills.webp"
          alt=""
          className="h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090d1b]/60 via-[#0f172a]/45 to-[#090d1b]/85" />
      </div>
      <StarfieldParticles id="interview-starfield" tint="night" />
    </>
  );

  if (done) {
    return (
      <div className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8 text-white">
        {backdrop}
        <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 rounded-3xl border border-amber-200/20 bg-slate-900/70 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
          <div className="space-y-2 text-center">
            <p className="text-4xl">{submitting ? "✨" : "📖"}</p>
            <h1 className="font-serif text-2xl font-bold text-amber-50">
              {submitting ? "正在装订你的拾光册" : "回答完毕"}
            </h1>
            <p className="text-sm text-slate-300">
              {submitting
                ? GENERATING_STAGES[genStage]
                : "挑一套喜欢的画册主题，AI 正在把你的这一年写成拾光册…"}
            </p>
          </div>

          {submitting ? (
            <div className="w-full space-y-3 py-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-rose-400 transition-all duration-700"
                  style={{ width: `${35 + genStage * 28}%` }}
                />
              </div>
              <p className="text-center font-mono text-xs text-amber-300/90">
                {GENERATING_STAGES[genStage]}
              </p>
            </div>
          ) : (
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
                        ? "border-amber-400/70 bg-amber-500/15 shadow-sm ring-1 ring-amber-400/35"
                        : "border-white/15 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full ${t.badgeColor}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">
                        {t.name}
                      </p>
                      <p className="truncate text-xs text-slate-300">
                        {t.tagline}
                      </p>
                    </div>
                    {active && (
                      <span className="text-xs font-medium text-amber-300">
                        已选
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {error && (
            <p className="w-full rounded-xl bg-rose-950/70 p-3 text-center text-sm text-rose-200">
              {error}
            </p>
          )}

          <button
            onClick={submit}
            disabled={submitting}
            className="h-12 w-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? "生成中，请稍候…" : "生成我的拾光册"}
          </button>

          {!submitting && (
            <button
              onClick={() => {
                setStep(total - 1);
                setError(null);
              }}
              className="text-sm text-slate-400 hover:text-white"
            >
              返回修改上一题
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8 text-white">
      {backdrop}
      <main className="relative z-10 flex w-full max-w-md flex-col gap-7 rounded-3xl border border-amber-200/20 bg-slate-900/70 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-amber-300/90">
            <span className="font-mono tracking-wider">
              第 {step + 1} / {total} 题
            </span>
            <span className="font-mono">{progressPct}%</span>
          </div>
          <div className="flex gap-1.5">
            {INTERVIEW_QUESTIONS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  i <= step ? "bg-amber-400" : "bg-white/15"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="font-serif text-2xl font-semibold leading-relaxed text-amber-50">
            {INTERVIEW_QUESTIONS[step]}
          </h1>
          <textarea
            value={answers[step]}
            onChange={(e) => setAnswer(e.target.value)}
            rows={4}
            autoFocus
            placeholder="请写下这一年的真实细节（时间、地点或小事），AI 会据此生成专属故事…"
            className="w-full resize-none rounded-2xl border border-white/15 bg-slate-950/60 p-4 text-base text-white outline-none placeholder:text-slate-400 focus:border-amber-400"
          />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>本题为必填项</span>
            <button
              type="button"
              onClick={() => setAnswer(SAMPLE_ANSWERS[step] ?? "")}
              className="text-amber-300/80 transition hover:text-amber-200"
            >
              填入示例灵感
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="text-sm text-slate-400 hover:text-white disabled:opacity-0"
          >
            上一题
          </button>
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!answers[step].trim()}
            className="h-11 min-w-[7rem] rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {step === total - 1 ? "完成作答" : "下一题"}
          </button>
        </div>
      </main>
    </div>
  );
}

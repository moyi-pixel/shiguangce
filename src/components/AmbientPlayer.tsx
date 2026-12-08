"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const TRACK_SRC = "/audio/tide-at-first-light.mp4";
const TARGET_VOLUME = 0.5;

export default function AmbientPlayer() {
  const pathname = usePathname();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const hidden = pathname?.startsWith("/dev") ?? false;

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const startPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current || !audio.paused) return true;

    clearFade();
    try {
      audio.volume = 0.05;
      await audio.play();
      setPlaying(true);
      fadeTimerRef.current = setInterval(() => {
        if (!audioRef.current) return clearFade();
        const next = Math.min(TARGET_VOLUME, audioRef.current.volume + 0.05);
        audioRef.current.volume = next;
        if (next >= TARGET_VOLUME) clearFade();
      }, 80);
      return true;
    } catch {
      setPlaying(false);
      return false;
    }
  }, [clearFade]);

  useEffect(() => {
    if (hidden) return;
    let cancelled = false;

    const unlock = async () => {
      if (cancelled || userPausedRef.current) return;
      const ok = await startPlay();
      if (ok) {
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
      }
    };

    // 页面加载立即尝试自动播放；若被浏览器静音策略拦截，则在首次交互时立即接力播放
    startPlay().then((ok) => {
      if (!ok && !cancelled) {
        window.addEventListener("pointerdown", unlock, { passive: true });
        window.addEventListener("keydown", unlock, { passive: true });
      }
    });

    return () => {
      cancelled = true;
      clearFade();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [hidden, startPlay, clearFade]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    clearFade();
    if (playing) {
      userPausedRef.current = true;
      audio.pause();
      setPlaying(false);
      return;
    }

    userPausedRef.current = false;
    await startPlay();
  };

  if (hidden) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 print:hidden">
      <audio ref={audioRef} src={TRACK_SRC} loop preload="auto" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "暂停背景音乐" : "播放背景音乐"}
        title={
          playing
            ? "暂停背景音乐：Tide at First Light"
            : "播放背景音乐：Tide at First Light"
        }
        className="group flex items-center gap-2.5 rounded-full border border-orange-200/80 bg-white/85 px-3.5 py-2 text-xs text-zinc-700 shadow-md shadow-orange-900/5 backdrop-blur-md transition-all hover:border-orange-300 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-200 dark:hover:bg-zinc-900"
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-[10px] text-orange-600 dark:bg-orange-950/60 dark:text-orange-400 ${
            playing
              ? "animate-spin [animation-duration:6s] motion-reduce:animate-none"
              : ""
          }`}
        >
          {playing ? "♪" : "▶"}
        </span>
        <span className="max-w-[128px] truncate font-medium tracking-tight">
          {playing ? "Tide at First Light" : "轻音乐 · 伴读"}
        </span>
      </button>
    </div>
  );
}

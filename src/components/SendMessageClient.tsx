"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { collectClientHints } from "@/lib/client-tracking";
import { Send, Volume2, VolumeX } from "@/components/Icons";

type Props = {
  username: string;
  displayName: string;
  prompt: string;
  avatarUrl?: string | null;
  backgroundUrl?: string | null;
  musicUrl?: string | null;
  musicTitle?: string | null;
  musicCoverUrl?: string | null;
  musicMode?: "full" | "clip";
  musicStartSec?: number;
  musicEndSec?: number | null;
  avatarPosX?: number;
  avatarPosY?: number;
  avatarZoom?: number;
  bgPosX?: number;
  bgPosY?: number;
};

const MUTE_KEY = "anon-link-music-muted";

export default function SendMessageClient({
  username,
  displayName,
  prompt,
  avatarUrl,
  backgroundUrl,
  musicUrl,
  musicTitle,
  musicCoverUrl,
  musicMode = "full",
  musicStartSec = 0,
  musicEndSec = null,
  avatarPosX = 50,
  avatarPosY = 50,
  avatarZoom = 1,
  bgPosX = 50,
  bgPosY = 50,
}: Props) {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [error, setError] = useState("");
  const [musicBlocked, setMusicBlocked] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(MUTE_KEY) === "1") setMuted(true);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setInterval> | null = null;

    (async () => {
      try {
        const hints = await collectClientHints({ askGps: false });
        const body = JSON.stringify({ username, hints });
        const blob = new Blob([body], { type: "application/json" });
        const sent =
          typeof navigator !== "undefined" && navigator.sendBeacon
            ? navigator.sendBeacon("/api/visits", blob)
            : false;
        if (!sent) {
          await fetch("/api/visits", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
          });
        }
      } catch {
        /* ignore */
      }

      const beat = async () => {
        if (!alive) return;
        try {
          const liveHints = await collectClientHints({ askGps: false });
          if (!alive) return;
          await fetch("/api/presence", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, hints: liveHints }),
          });
        } catch {
          /* ignore */
        }
      };

      await beat();
      if (alive) timer = setInterval(beat, 20000);
    })();

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
  }, [username]);

  useEffect(() => {
    if (!musicUrl) return;
    const audio = new Audio(musicUrl);
    audio.preload = "auto";
    audio.muted = muted;
    audioRef.current = audio;

    const start = Math.max(0, musicStartSec || 0);

    const resolveEnd = () => {
      if (musicMode === "clip" && musicEndSec != null && musicEndSec > start) {
        return musicEndSec;
      }
      return Number.isFinite(audio.duration) ? audio.duration : Number.POSITIVE_INFINITY;
    };

    const onMeta = () => {
      audio.currentTime = start;
    };

    const onTime = () => {
      const clipEnd = resolveEnd();
      if (Number.isFinite(clipEnd) && audio.currentTime >= clipEnd - 0.05) {
        audio.currentTime = start;
        void audio.play().catch(() => undefined);
      }
    };

    const onEnded = () => {
      audio.currentTime = start;
      void audio.play().catch(() => undefined);
    };

    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);

    void audio
      .play()
      .then(() => {
        setMusicPlaying(true);
        setMusicBlocked(false);
      })
      .catch(() => {
        setMusicBlocked(true);
        setMusicPlaying(false);
      });

    return () => {
      audio.pause();
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
    // muted synced separately so remounting isn't needed on mute toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicUrl, musicMode, musicStartSec, musicEndSec]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.muted = muted;
    try {
      sessionStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [muted]);

  async function unlockMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.muted = muted;
      audio.currentTime = Math.max(0, musicStartSec || 0);
      await audio.play();
      setMusicPlaying(true);
      setMusicBlocked(false);
    } catch {
      setMusicBlocked(true);
    }
  }

  function toggleMute() {
    setMuted((m) => !m);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setStatus("sending");
    setError("");
    try {
      const hints = await collectClientHints({ askGps: false });
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, content, hints }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Gửi thất bại");
        return;
      }
      setContent("");
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("Không kết nối được server");
    }
  }

  const showMusicUi = Boolean(musicUrl);
  const coverSrc = musicCoverUrl || avatarUrl || null;

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      {backgroundUrl ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={backgroundUrl}
            alt=""
            className="h-full w-full object-cover"
            style={{ objectPosition: `${bgPosX}% ${bgPosY}%` }}
          />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-[var(--color-background)]" />
      )}

      {showMusicUi && (
        <div className="absolute right-4 top-4 z-20 flex max-w-[min(100%,280px)] items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-full p-0"
            aria-label={muted ? "Bật âm thanh" : "Tắt tiếng"}
            title={muted ? "Bật âm thanh" : "Tắt tiếng"}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/15 bg-[rgba(15,23,42,0.72)] py-1.5 pl-1.5 pr-3 backdrop-blur-md">
            <div
              className={`music-disc relative h-11 w-11 shrink-0 overflow-hidden rounded-full ${
                musicPlaying && !muted ? "music-disc-spin" : ""
              }`}
              aria-hidden
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1a1a1a_0%,#0a0a0a_55%,#333_56%,#111_70%,#444_71%,#0a0a0a_100%)]" />
              {coverSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverSrc}
                  alt=""
                  className="absolute inset-[18%] h-[64%] w-[64%] rounded-full object-cover"
                />
              ) : (
                <div className="absolute inset-[30%] rounded-full bg-cyan-500/40" />
              )}
              <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black ring-1 ring-white/40" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                {musicTitle || "Nhạc nền"}
              </div>
              <div className="text-[10px] text-slate-300">
                {muted ? "Đã tắt tiếng" : musicPlaying ? "Đang phát" : musicBlocked ? "Chạm để phát" : "…"}
              </div>
            </div>
          </div>
        </div>
      )}

      {musicBlocked && musicUrl && (
        <button
          type="button"
          onClick={unlockMusic}
          className="btn btn-soft absolute left-4 top-4 z-20 text-xs"
        >
          Bật nhạc nền
          {musicTitle ? ` · ${musicTitle}` : ""}
        </button>
      )}

      {status === "sent" ? (
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/15 bg-[rgba(15,23,42,0.78)] p-8 text-center shadow-xl backdrop-blur-md">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(8,145,178,0.15)] text-[var(--color-accent)]">
            <Send className="h-5 w-5" aria-hidden />
          </div>
          <h1 className="mb-2 text-2xl font-bold">Đã gửi</h1>
          <p className="mb-6 text-sm text-[var(--color-muted)]">
            {displayName} sẽ nhận được tin của bạn.
          </p>
          <button className="btn btn-primary w-full" onClick={() => setStatus("idle")}>
            Gửi thêm
          </button>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[rgba(15,23,42,0.78)] shadow-xl backdrop-blur-md">
          <div className="border-b border-white/10 px-6 py-5 text-center">
            {avatarUrl ? (
              <div className="mx-auto mb-3 h-16 w-16 overflow-hidden rounded-full ring-2 ring-[rgba(8,145,178,0.45)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${avatarPosX}% ${avatarPosY}%`,
                    transform: `scale(${avatarZoom})`,
                    transformOrigin: `${avatarPosX}% ${avatarPosY}%`,
                  }}
                />
              </div>
            ) : (
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent)] text-lg font-bold text-white">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <h1 className="text-lg font-semibold drop-shadow">{displayName}</h1>
            <p className="mt-1 text-sm text-slate-200/90 drop-shadow">{prompt}</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 p-6">
            <div>
              <label className="label" htmlFor="message">
                Tin nhắn ẩn danh
              </label>
              <textarea
                id="message"
                className="textarea"
                placeholder="Viết gì đó…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={1000}
                required
              />
              <div className="mt-1 text-right text-xs text-[var(--color-muted)]">
                {content.length}/1000
              </div>
            </div>
            {error && (
              <p className="text-sm text-rose-300" role="alert">
                {error}
              </p>
            )}
            <button
              className="btn btn-primary w-full"
              disabled={status === "sending" || !content.trim()}
            >
              <Send className="h-4 w-4" aria-hidden />
              {status === "sending" ? "Đang gửi…" : "Gửi ẩn danh"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { collectClientHints } from "@/lib/client-tracking";

type Props = {
  username: string;
  displayName: string;
  prompt: string;
};

export default function SendMessageClient({
  username,
  displayName,
  prompt,
}: Props) {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [error, setError] = useState("");
  const [askGps, setAskGps] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    (async () => {
      try {
        const hints = await collectClientHints({ askGps: false });
        if (cancelled) return;

        // Lượt mở thật (lưu DB + báo dashboard)
        await fetch("/api/visits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, hints }),
        });

        // Heartbeat giữ 👀 "đang xem" khi còn mở trang
        const beat = async () => {
          try {
            const liveHints = await collectClientHints({ askGps: false });
            if (cancelled) return;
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
        timer = setInterval(beat, 15000);
      } catch {
        /* ignore visit tracking errors */
      }
    })();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [username]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setStatus("sending");
    setError("");
    try {
      const hints = await collectClientHints({ askGps });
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

  if (status === "sent") {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
        <div className="card p-6 text-center">
          <div className="mb-3 text-4xl">💌</div>
          <h1 className="mb-2 text-2xl font-black">Đã gửi ẩn danh!</h1>
          <p className="mb-6 text-sm text-[var(--muted)]">
            {displayName} sẽ nhận được tin của bạn.
          </p>
          <button className="btn btn-primary w-full" onClick={() => setStatus("idle")}>
            Gửi thêm tin nữa
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-[#ff4fd8]/30 to-[#7c5cff]/30 p-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#ff4fd8] to-[#7c5cff] text-2xl font-black">
            {displayName.slice(0, 1).toUpperCase()}
          </div>
          <h1 className="text-xl font-black">{displayName}</h1>
          <p className="mt-2 text-sm text-white/80">{prompt}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-5">
          <textarea
            className="textarea"
            placeholder="Viết gì đó ẩn danh..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
            required
          />
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={askGps}
                onChange={(e) => setAskGps(e.target.checked)}
              />
              Cho phép vị trí chính xác hơn (GPS)
            </label>
            <span>{content.length}/1000</span>
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <button
            className="btn btn-primary w-full"
            disabled={status === "sending" || !content.trim()}
          >
            {status === "sending" ? "Đang gửi..." : "Gửi ẩn danh"}
          </button>
          <p className="text-center text-[11px] leading-relaxed text-[var(--muted)]">
            Tin nhắn ẩn danh. Hệ thống có thể ghi nhận thiết bị, nguồn truy cập và
            vị trí gần đúng để chống spam.
          </p>
        </form>
      </div>
    </main>
  );
}

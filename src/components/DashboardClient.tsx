"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  connectionText,
  deviceText,
  formatDateTime,
  formatRelative,
  ispText,
  locationText,
  platformLabel,
} from "@/lib/format";

type User = {
  id: string;
  username: string;
  displayName: string;
  prompt: string;
};

type Message = {
  id: string;
  content: string;
  ip?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationSource?: string | null;
  osName?: string | null;
  osVersion?: string | null;
  browserName?: string | null;
  browserVersion?: string | null;
  deviceType?: string | null;
  deviceVendor?: string | null;
  deviceModel?: string | null;
  networkType?: string | null;
  isp?: string | null;
  org?: string | null;
  asName?: string | null;
  platform?: string | null;
  referrer?: string | null;
  userAgent?: string | null;
  language?: string | null;
  timezone?: string | null;
  screenWidth?: number | null;
  screenHeight?: number | null;
  senderFingerprint?: string | null;
  isRead: boolean;
  createdAt: string;
};

type Visit = {
  id: string;
  platform?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  osName?: string | null;
  browserName?: string | null;
  deviceType?: string | null;
  networkType?: string | null;
  isp?: string | null;
  org?: string | null;
  asName?: string | null;
  senderFingerprint?: string | null;
  createdAt: string;
};

type Toast = {
  id: string;
  title: string;
  body: string;
};

export default function DashboardClient({ user }: { user: User }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [eyes, setEyes] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [now, setNow] = useState(new Date());
  const [serverTime, setServerTime] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | false>(false);
  const [tab, setTab] = useState<"messages" | "visits" | "settings">("messages");
  const [displayName, setDisplayName] = useState(user.displayName);
  const [prompt, setPrompt] = useState(user.prompt);
  const [saving, setSaving] = useState(false);
  const [origin, setOrigin] = useState("");
  const [soundOn, setSoundOn] = useState(true);

  const shareUrl = useMemo(() => {
    if (!origin) return `/u/${user.username}`;
    return `${origin}/u/${user.username}`;
  }, [origin, user.username]);

  const selected = messages.find((m) => m.id === selectedId) || null;
  const unreadCount = messages.filter((m) => !m.isRead).length;

  function pushToast(toast: Omit<Toast, "id">) {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 5));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }

  function playPing() {
    if (!soundOn) return;
    try {
      const ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      /* ignore audio errors */
    }
  }

  useEffect(() => {
    setOrigin(window.location.origin);
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  async function loadInbox() {
    const inboxRes = await fetch("/api/messages/inbox");
    if (inboxRes.ok) {
      const data = await inboxRes.json();
      setMessages(data.messages || []);
      setServerTime(data.serverTime || null);
      setSelectedId((prev) => prev || data.messages?.[0]?.id || null);
    }
  }

  async function loadVisits() {
    const visitsRes = await fetch("/api/visits/inbox");
    if (visitsRes.ok) {
      const data = await visitsRes.json();
      setVisits(data.visits || []);
    }
  }

  useEffect(() => {
    loadInbox();
    loadVisits();
  }, []);

  useEffect(() => {
    if (tab === "visits") loadVisits();
  }, [tab]);

  useEffect(() => {
    const es = new EventSource("/api/stream");
    es.addEventListener("ready", () => setLive(true));
    es.addEventListener("tick", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        setServerTime(data.serverTime);
        setLive(true);
      } catch {
        /* ignore */
      }
    });
    es.addEventListener("presence", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        setEyes(Number(data.eyes || 0));
        setServerTime(data.serverTime);
        setLive(true);
      } catch {
        /* ignore */
      }
    });
    es.addEventListener("messages", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        setServerTime(data.serverTime);
        const incoming = (data.messages || []) as Message[];
        setMessages((prev) => {
          const map = new Map(prev.map((m) => [m.id, m]));
          for (const msg of incoming) map.set(msg.id, msg);
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
        if (incoming[0]) {
          playPing();
          pushToast({
            title: "💌 Tin nhắn mới",
            body: incoming[incoming.length - 1].content.slice(0, 80),
          });
        }
      } catch {
        /* ignore */
      }
    });
    es.addEventListener("visits", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        setServerTime(data.serverTime);
        const incoming = (data.visits || []) as Visit[];
        setVisits((prev) => {
          const map = new Map(prev.map((v) => [v.id, v]));
          for (const visit of incoming) map.set(visit.id, visit);
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
        for (const visit of incoming) {
          playPing();
          pushToast({
            title: "👀 Có người đang xem link",
            body: `${platformLabel(visit.platform)} · ${locationText(visit)} · ${ispText(visit)}`,
          });
        }
      } catch {
        /* ignore */
      }
    });
    es.onerror = () => setLive(false);
    return () => es.close();
  }, [soundOn]);

  function linkFor(source?: string) {
    if (!source) return shareUrl;
    const sep = shareUrl.includes("?") ? "&" : "?";
    return `${shareUrl}${sep}from=${source}`;
  }

  async function copyLink(source?: string) {
    const url = linkFor(source);
    await navigator.clipboard.writeText(url);
    setCopied(source || "base");
    setTimeout(() => setCopied(false), 1600);
  }

  async function markRead(id: string) {
    setSelectedId(id);
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
    );
    await fetch(`/api/messages/${id}/read`, { method: "POST" });
  }

  async function saveProfile() {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, prompt }),
      });
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <main className="relative mx-auto min-h-screen w-full max-w-6xl px-4 py-6">
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto rounded-2xl border border-fuchsia-400/30 bg-[#16122a]/95 p-3 shadow-xl backdrop-blur"
          >
            <div className="text-sm font-bold">{t.title}</div>
            <div className="mt-1 text-xs text-[var(--muted)]">{t.body}</div>
          </div>
        ))}
      </div>

      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black">Hộp thư của {user.displayName}</h1>
            <span className={`badge ${live ? "badge-live" : ""}`}>
              {live ? <span className="pulse-dot" /> : null}
              {live ? "Realtime" : "Đang kết nối..."}
            </span>
            <span className="badge badge-live" title="Người đang xem trong ~2 phút">
              👀 {eyes} đang xem
            </span>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Đồng hồ: {formatDateTime(now)}
            {serverTime ? ` · Server: ${formatDateTime(serverTime)}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={() => setSoundOn((v) => !v)}>
            {soundOn ? "🔔 Âm báo bật" : "🔕 Âm báo tắt"}
          </button>
          <button className="btn btn-ghost" onClick={() => copyLink()}>
            {copied === "base" ? "Đã copy!" : "Copy link"}
          </button>
          <Link href={`/u/${user.username}`} className="btn btn-ghost" target="_blank">
            Xem trang gửi
          </Link>
          <button className="btn btn-ghost" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      </header>

      <div className="card mb-5 space-y-3 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs text-[var(--muted)]">Link chia sẻ</div>
            <div className="break-all font-semibold">{shareUrl}</div>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="badge">{messages.length} tin</span>
            <span className="badge">{unreadCount} chưa đọc</span>
            <span className="badge">{visits.length} lượt mở</span>
            <span className="badge badge-live">👀 {eyes}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["instagram", "Copy cho Instagram"],
              ["facebook", "Copy cho Facebook"],
              ["threads", "Copy cho Threads"],
            ] as const
          ).map(([key, label]) => (
            <button key={key} className="btn btn-ghost" onClick={() => copyLink(key)}>
              {copied === key ? "Đã copy!" : label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--muted)]">
          Khi có người mở link (dù chưa gửi tin), sẽ hiện toast 👀 và tăng số mắt đang
          xem. Tip: dùng link <code>?from=instagram</code> khi đăng story.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            ["messages", "Tin nhắn"],
            ["visits", `Ai đã mở link (${visits.length})`],
            ["settings", "Cài đặt"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            className={`btn ${tab === key ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "messages" && (
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <div className="card max-h-[70vh] overflow-y-auto scroll-thin p-2">
            {messages.length === 0 ? (
              <div className="p-6 text-sm text-[var(--muted)]">
                Chưa có tin nào. Hãy chia sẻ link lên story Instagram / Facebook /
                Threads.
              </div>
            ) : (
              messages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => markRead(msg.id)}
                  className={`mb-2 w-full rounded-2xl border p-3 text-left transition ${
                    selectedId === msg.id
                      ? "border-violet-400/40 bg-violet-500/10"
                      : "border-transparent bg-black/20 hover:border-white/10"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="badge badge-platform">
                      {platformLabel(msg.platform)}
                    </span>
                    {!msg.isRead && (
                      <span className="text-[10px] font-bold uppercase text-fuchsia-300">
                        mới
                      </span>
                    )}
                  </div>
                  <div className="mb-2 line-clamp-2 text-sm">{msg.content}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {formatRelative(msg.createdAt, now)} · {ispText(msg)} ·{" "}
                    {deviceText(msg)}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="card min-h-[70vh] p-5">
            {!selected ? (
              <div className="flex h-full items-center justify-center text-[var(--muted)]">
                Chọn một tin để xem chi tiết tracking
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-xs text-[var(--muted)]">
                    {formatDateTime(selected.createdAt)} ·{" "}
                    {formatRelative(selected.createdAt, now)}
                  </div>
                  <div className="rounded-2xl bg-black/30 p-4 text-lg leading-relaxed">
                    {selected.content}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Info
                    label="Nguồn mở link"
                    value={platformLabel(selected.platform)}
                  />
                  <Info label="Referrer" value={selected.referrer || "—"} />
                  <Info label="Thiết bị" value={deviceText(selected)} />
                  <Info
                    label="Trình duyệt"
                    value={
                      [selected.browserName, selected.browserVersion]
                        .filter(Boolean)
                        .join(" ") || "—"
                    }
                  />
                  <Info label="Nhà mạng / ISP" value={ispText(selected)} />
                  <Info
                    label="Loại kết nối"
                    value={connectionText(selected.networkType)}
                  />
                  <Info
                    label="Màn hình"
                    value={
                      selected.screenWidth && selected.screenHeight
                        ? `${selected.screenWidth}×${selected.screenHeight}`
                        : "—"
                    }
                  />
                  <Info label="Ngôn ngữ" value={selected.language || "—"} />
                  <Info label="Múi giờ" value={selected.timezone || "—"} />
                  <Info label="IP" value={selected.ip || "—"} />
                  <Info
                    label="Vị trí gần đúng"
                    value={`${locationText(selected)}${
                      selected.locationSource
                        ? ` (${selected.locationSource.toUpperCase()})`
                        : ""
                    }`}
                  />
                  <Info
                    label="Tọa độ"
                    value={
                      selected.latitude != null && selected.longitude != null
                        ? `${selected.latitude.toFixed(5)}, ${selected.longitude.toFixed(5)}`
                        : "—"
                    }
                  />
                  <Info
                    label="Fingerprint người gửi"
                    value={selected.senderFingerprint || "—"}
                  />
                </div>

                {selected.latitude != null && selected.longitude != null && (
                  <a
                    className="btn btn-ghost"
                    href={`https://www.google.com/maps?q=${selected.latitude},${selected.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Mở Google Maps
                  </a>
                )}

                <div className="rounded-2xl border border-white/5 bg-black/20 p-3 text-xs text-[var(--muted)]">
                  <div className="mb-1 font-semibold text-white">User-Agent</div>
                  <div className="break-all">{selected.userAgent || "—"}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "visits" && (
        <div className="card overflow-hidden">
          <div className="border-b border-white/5 p-4 text-sm text-[var(--muted)]">
            Lượt mở link realtime (kể cả khi chưa gửi tin). 👀 {eyes} người đang xem
            trong ~2 phút gần nhất.
          </div>
          <div className="max-h-[70vh] overflow-y-auto scroll-thin">
            {visits.length === 0 ? (
              <div className="p-6 text-sm text-[var(--muted)]">Chưa có lượt mở.</div>
            ) : (
              visits.map((v) => (
                <div
                  key={v.id}
                  className="grid gap-2 border-b border-white/5 p-4 text-sm md:grid-cols-5"
                >
                  <div>
                    <div className="font-semibold">{platformLabel(v.platform)}</div>
                    <div className="text-xs text-[var(--muted)]">
                      {formatDateTime(v.createdAt)}
                    </div>
                  </div>
                  <div>{locationText(v)}</div>
                  <div className="font-medium">{ispText(v)}</div>
                  <div>
                    {[v.osName, v.browserName, v.deviceType]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {connectionText(v.networkType)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="card max-w-xl space-y-4 p-5">
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">
              Tên hiển thị
            </label>
            <input
              className="input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">
              Câu hỏi trên trang gửi tin
            </label>
            <textarea
              className="textarea"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={120}
            />
          </div>
          <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu cài đặt"}
          </button>
        </div>
      )}
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-black/20 p-3">
      <div className="mb-1 text-[11px] uppercase tracking-wide text-[var(--muted)]">
        {label}
      </div>
      <div className="break-words text-sm font-medium">{value}</div>
    </div>
  );
}

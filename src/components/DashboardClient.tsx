"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import {
  connectionText,
  deviceOnlyText,
  deviceText,
  formatDateTime,
  formatOpenTime,
  formatRelative,
  ispText,
  locationText,
  osOnlyText,
  platformLabel,
} from "@/lib/format";
import {
  Bell,
  BellOff,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  LogOut,
  MapPin,
  MessageSquare,
  Settings,
  Smartphone,
  Users,
  Wifi,
} from "@/components/Icons";
import CustomizeSettings, { type CustomizeValues } from "@/components/CustomizeSettings";

type User = {
  id: string;
  username: string;
  displayName: string;
  prompt: string;
  avatarUrl?: string | null;
  backgroundUrl?: string | null;
  musicUrl?: string | null;
  musicTitle?: string | null;
  musicCoverUrl?: string | null;
  musicMode?: string | null;
  musicStartSec?: number | null;
  musicEndSec?: number | null;
  avatarPosX?: number | null;
  avatarPosY?: number | null;
  avatarZoom?: number | null;
  bgPosX?: number | null;
  bgPosY?: number | null;
  bgZoom?: number | null;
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
  ip?: string | null;
  platform?: string | null;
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
  screenWidth?: number | null;
  screenHeight?: number | null;
  senderFingerprint?: string | null;
  createdAt: string;
};

type Toast = { id: string; title: string; body: string };

export default function DashboardClient({ user }: { user: User }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [eyes, setEyes] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [now, setNow] = useState(new Date());
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<"messages" | "visits" | "settings">("messages");
  const [profile, setProfile] = useState<CustomizeValues>({
    displayName: user.displayName,
    prompt: user.prompt,
    avatarUrl: user.avatarUrl ?? null,
    backgroundUrl: user.backgroundUrl ?? null,
    musicUrl: user.musicUrl ?? null,
    musicTitle: user.musicTitle ?? null,
    musicCoverUrl: user.musicCoverUrl ?? null,
    musicMode: user.musicMode === "clip" ? "clip" : "full",
    musicStartSec: user.musicStartSec ?? 0,
    musicEndSec: user.musicEndSec ?? null,
    avatarPosX: user.avatarPosX ?? 50,
    avatarPosY: user.avatarPosY ?? 50,
    avatarZoom: user.avatarZoom ?? 1,
    bgPosX: user.bgPosX ?? 50,
    bgPosY: user.bgPosY ?? 50,
    bgZoom: user.bgZoom ?? 1,
  });
  const [origin, setOrigin] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  const [showRaw, setShowRaw] = useState(false);
  const [openVisitId, setOpenVisitId] = useState<string | null>(null);

  const shareUrl = useMemo(() => {
    if (!origin) return `/u/${user.username}`;
    return `${origin}/u/${user.username}`;
  }, [origin, user.username]);

  const selected = messages.find((m) => m.id === selectedId) || null;
  const unreadCount = messages.filter((m) => !m.isRead).length;

  function pushToast(toast: Omit<Toast, "id">) {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 3));
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }

  function playPing() {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    setOrigin(window.location.origin);
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  async function loadInbox() {
    const res = await fetch("/api/messages/inbox");
    if (!res.ok) return;
    const data = await res.json();
    setMessages(data.messages || []);
    setSelectedId((prev) => prev || data.messages?.[0]?.id || null);
  }

  async function loadVisits() {
    const res = await fetch("/api/visits/inbox");
    if (!res.ok) return;
    const data = await res.json();
    setVisits(data.visits || []);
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
    es.addEventListener("tick", () => setLive(true));
    es.addEventListener("presence", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        setEyes(Number(data.eyes || 0));
        setLive(true);
      } catch {
        /* ignore */
      }
    });
    es.addEventListener("messages", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        const incoming = (data.messages || []) as Message[];
        setMessages((prev) => {
          const map = new Map(prev.map((m) => [m.id, m]));
          for (const msg of incoming) map.set(msg.id, msg);
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
        if (incoming[0]) {
          playPing();
          pushToast({
            title: "Tin mới",
            body: incoming[incoming.length - 1].content.slice(0, 72),
          });
        }
      } catch {
        /* ignore */
      }
    });
    es.addEventListener("visits", (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        const incoming = (data.visits || []) as Visit[];
        setVisits((prev) => {
          const map = new Map(prev.map((v) => [v.id, v]));
          for (const visit of incoming) map.set(visit.id, visit);
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
        for (const visit of incoming) {
          playPing();
          pushToast({
            title: "Ai đó vừa mở link",
            body: `${platformLabel(visit.platform)} · ${ispText(visit)}`,
          });
        }
      } catch {
        /* ignore */
      }
    });
    es.onerror = () => setLive(false);
    return () => es.close();
  }, [soundOn]);

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  async function markRead(id: string) {
    setSelectedId(id);
    setShowRaw(false);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
    await fetch(`/api/messages/${id}/read`, { method: "POST" });
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  const tabs = [
    { key: "messages" as const, label: "Tin nhắn", icon: MessageSquare, count: unreadCount },
    { key: "visits" as const, label: "Lượt mở", icon: Users, count: visits.length },
    { key: "settings" as const, label: "Cài đặt", icon: Settings, count: 0 },
  ];

  return (
    <main className="shell relative min-h-dvh py-6">
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(320px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="toast pointer-events-auto rounded-2xl p-3 shadow-xl" role="status">
            <div className="text-sm font-semibold">{t.title}</div>
            <div className="mt-0.5 text-xs text-[var(--color-muted)]">{t.body}</div>
          </div>
        ))}
      </div>

      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold md:text-2xl">{profile.displayName}</h1>
            <span className={`badge ${live ? "badge-live" : ""}`}>
              {live ? "Realtime" : "Đang kết nối"}
            </span>
            <span className="badge badge-accent">
              <Eye className="h-3.5 w-3.5" aria-hidden />
              {eyes}
            </span>
          </div>
          <p className="text-sm text-[var(--color-muted)]">{formatDateTime(now)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="btn btn-ghost"
            onClick={() => setSoundOn((v) => !v)}
            aria-label={soundOn ? "Tắt âm báo" : "Bật âm báo"}
          >
            {soundOn ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
          </button>
          <button className="btn btn-soft" onClick={copyLink}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Đã copy" : "Copy link"}
          </button>
          <Link href={`/u/${user.username}`} className="btn btn-ghost" target="_blank">
            <ExternalLink className="h-4 w-4" aria-hidden />
            Xem
          </Link>
          <button className="btn btn-ghost" onClick={logout} aria-label="Đăng xuất">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="text-xs text-[var(--color-muted)]">Link của bạn</div>
          <div className="truncate text-sm font-medium">{shareUrl}</div>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="badge">{messages.length} tin</span>
          <span className="badge">{unreadCount} mới</span>
          <span className="badge">{visits.length} mở</span>
        </div>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.key}
            className={`btn ${tab === item.key ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setTab(item.key)}
          >
            <item.icon className="h-4 w-4" aria-hidden />
            {item.label}
            {item.count > 0 && tab !== item.key ? (
              <span className="rounded-full bg-white/15 px-1.5 text-[11px]">{item.count}</span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === "messages" && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <div className="card max-h-[70vh] overflow-y-auto scroll-thin p-2">
            {messages.length === 0 ? (
              <div className="p-6 text-sm text-[var(--color-muted)]">
                Chưa có tin. Chia sẻ link lên story để nhận tin.
              </div>
            ) : (
              messages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => markRead(msg.id)}
                  className={`mb-1 w-full rounded-xl border p-3 text-left transition ${
                    selectedId === msg.id
                      ? "border-[rgba(8,145,178,0.45)] bg-[rgba(8,145,178,0.1)]"
                      : "border-transparent hover:bg-white/5"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="badge badge-accent">{platformLabel(msg.platform)}</span>
                    {!msg.isRead && <span className="h-2 w-2 rounded-full bg-cyan-400" />}
                  </div>
                  <div className="mb-1 line-clamp-2 text-sm">{msg.content}</div>
                  <div className="text-xs text-[var(--color-muted)]">
                    {formatRelative(msg.createdAt, now)} · {ispText(msg)}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="card min-h-[70vh] p-5">
            {!selected ? (
              <div className="flex h-full min-h-[240px] items-center justify-center text-sm text-[var(--color-muted)]">
                Chọn một tin để xem chi tiết
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 text-sm font-semibold text-cyan-200">
                    {formatOpenTime(selected.createdAt)}
                    <span className="ml-2 text-xs font-normal text-[var(--color-muted)]">
                      {formatRelative(selected.createdAt, now)}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-4 text-base leading-relaxed">
                    {selected.content}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Meta icon={Globe} label="Nguồn" value={platformLabel(selected.platform)} />
                  <Meta icon={Wifi} label="Nhà mạng" value={ispText(selected)} />
                  <Meta icon={Smartphone} label="Thiết bị" value={deviceText(selected)} />
                  <Meta icon={MapPin} label="Vị trí" value={locationText(selected)} />
                </div>

                <button
                  className="btn btn-ghost w-full justify-between"
                  onClick={() => setShowRaw((v) => !v)}
                >
                  Chi tiết thêm
                  <ChevronRight
                    className={`h-4 w-4 transition ${showRaw ? "rotate-90" : ""}`}
                    aria-hidden
                  />
                </button>

                {showRaw && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Meta
                      label="Trình duyệt"
                      value={
                        [selected.browserName, selected.browserVersion].filter(Boolean).join(" ") ||
                        "—"
                      }
                    />
                    <Meta label="Kết nối" value={connectionText(selected.networkType)} />
                    <Meta label="IP" value={selected.ip || "—"} />
                    <Meta label="Múi giờ" value={selected.timezone || "—"} />
                    <Meta
                      label="Màn hình"
                      value={
                        selected.screenWidth && selected.screenHeight
                          ? `${selected.screenWidth}×${selected.screenHeight}`
                          : "—"
                      }
                    />
                    <Meta label="Fingerprint" value={selected.senderFingerprint || "—"} />
                    {selected.latitude != null && selected.longitude != null && (
                      <a
                        className="btn btn-ghost sm:col-span-2"
                        href={`https://www.google.com/maps?q=${selected.latitude},${selected.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MapPin className="h-4 w-4" aria-hidden />
                        Mở Maps
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "visits" && (
        <div className="card overflow-hidden">
          <div className="border-b border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-muted)]">
            Chỉ cần mở link là ghi nhận · {eyes} đang xem
          </div>
          <div className="max-h-[70vh] overflow-y-auto scroll-thin">
            {visits.length === 0 ? (
              <div className="p-6 text-sm text-[var(--color-muted)]">Chưa có lượt mở.</div>
            ) : (
              visits.map((v) => {
                const open = openVisitId === v.id;
                return (
                  <div key={v.id} className="border-b border-[var(--color-border)]">
                    <button
                      className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-white/5"
                      onClick={() => setOpenVisitId(open ? null : v.id)}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="badge badge-accent">{platformLabel(v.platform)}</span>
                        </div>
                        <div className="text-sm font-medium">{deviceOnlyText(v)}</div>
                        <div className="mt-1 text-sm font-semibold text-cyan-200">
                          {formatOpenTime(v.createdAt)}
                          <span className="ml-2 text-xs font-normal text-[var(--color-muted)]">
                            {formatRelative(v.createdAt, now)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--color-muted)]">
                          {osOnlyText(v)} · {locationText(v)} · {ispText(v)}
                        </div>
                      </div>
                      <ChevronRight
                        className={`mt-1 h-4 w-4 shrink-0 text-[var(--color-muted)] transition ${open ? "rotate-90" : ""}`}
                        aria-hidden
                      />
                    </button>
                    {open && (
                      <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2">
                        <Meta label="Thời gian mở" value={formatOpenTime(v.createdAt)} />
                        <Meta icon={Smartphone} label="Thiết bị" value={deviceOnlyText(v)} />
                        <Meta label="Hệ điều hành" value={osOnlyText(v)} />
                        <Meta icon={MapPin} label="Vị trí" value={locationText(v)} />
                        <Meta icon={Wifi} label="Nhà mạng" value={ispText(v)} />
                        <Meta
                          label="Trình duyệt"
                          value={
                            [v.browserName, v.browserVersion].filter(Boolean).join(" ") || "—"
                          }
                        />
                        <Meta label="Kết nối" value={connectionText(v.networkType)} />
                        <Meta label="IP" value={v.ip || "—"} />
                        <Meta
                          label="Màn hình"
                          value={
                            v.screenWidth && v.screenHeight
                              ? `${v.screenWidth}×${v.screenHeight}`
                              : "—"
                          }
                        />
                        {v.latitude != null && v.longitude != null && (
                          <a
                            className="btn btn-ghost sm:col-span-2"
                            href={`https://www.google.com/maps?q=${v.latitude},${v.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <MapPin className="h-4 w-4" aria-hidden />
                            Mở Maps ({v.locationSource || "ip"})
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <CustomizeSettings initial={profile} onSaved={(v) => setProfile(v)} />
      )}
    </main>
  );
}

function Meta({
  icon: Icon,
  label,
  value,
}: {
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-black/20 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-[var(--color-muted)]">
        {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
        {label}
      </div>
      <div className="break-words text-sm font-medium">{value}</div>
    </div>
  );
}

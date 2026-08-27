"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/media-client";
import ImagePositionEditor from "@/components/ImagePositionEditor";
import ImageCropEditor, { type AspectKey } from "@/components/ImageCropEditor";

export type CustomizeValues = {
  displayName: string;
  prompt: string;
  avatarUrl: string | null;
  backgroundUrl: string | null;
  musicUrl: string | null;
  musicTitle: string | null;
  musicCoverUrl: string | null;
  musicMode: "full" | "clip";
  musicStartSec: number;
  musicEndSec: number | null;
  avatarPosX: number;
  avatarPosY: number;
  avatarZoom: number;
  bgPosX: number;
  bgPosY: number;
  bgZoom: number;
};

type Props = {
  initial: CustomizeValues;
  onSaved?: (values: CustomizeValues) => void;
};

async function uploadFile(
  kind: "avatar" | "background" | "cover" | "music",
  file: File | Blob,
  filename?: string
) {
  const form = new FormData();
  form.set("kind", kind);
  if (file instanceof File) {
    form.set("file", file);
  } else {
    form.set("file", new File([file], filename || "crop.jpg", { type: file.type || "image/jpeg" }));
  }
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload thất bại");
  return data as { url: string; name: string; size: number };
}

export default function CustomizeSettings({ initial, onSaved }: Props) {
  const [values, setValues] = useState<CustomizeValues>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [duration, setDuration] = useState(0);
  const [bgAspect, setBgAspect] = useState<AspectKey>("story");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setValues(initial);
  }, [initial]);

  useEffect(() => {
    if (!values.musicUrl) {
      setDuration(0);
      return;
    }
    const audio = new Audio(values.musicUrl);
    audio.preload = "metadata";
    audioRef.current = audio;
    const onMeta = () => setDuration(audio.duration || 0);
    audio.addEventListener("loadedmetadata", onMeta);
    return () => {
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.pause();
      audioRef.current = null;
    };
  }, [values.musicUrl]);

  function patch<K extends keyof CustomizeValues>(key: K, value: CustomizeValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setOk("");
  }

  async function handleUpload(
    kind: "avatar" | "background" | "cover" | "music",
    file: File | null
  ) {
    if (!file) return;
    setError("");
    setUploading(kind);
    try {
      const data = await uploadFile(kind, file);
      if (kind === "avatar") {
        patch("avatarUrl", data.url);
        patch("avatarPosX", 50);
        patch("avatarPosY", 50);
        patch("avatarZoom", 1);
      }
      if (kind === "background") {
        patch("backgroundUrl", data.url);
        patch("bgPosX", 50);
        patch("bgPosY", 50);
        patch("bgZoom", 1);
      }
      if (kind === "cover") patch("musicCoverUrl", data.url);
      if (kind === "music") {
        patch("musicUrl", data.url);
        patch("musicTitle", data.name.replace(/\.[^.]+$/, "").slice(0, 80));
        patch("musicMode", "full");
        patch("musicStartSec", 0);
        patch("musicEndSec", null);
        const probe = new Audio(`${data.url}?t=${Date.now()}`);
        probe.preload = "metadata";
        probe.addEventListener("loadedmetadata", () => {
          setDuration(probe.duration || 0);
        });
        setOk(
          `Đã upload ${(data.size / 1024 / 1024).toFixed(2)}MB. Đang chọn “Cả bài” — nhớ bấm Lưu.`
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload lỗi");
    } finally {
      setUploading("");
    }
  }

  async function handleBgCropped(blob: Blob) {
    setError("");
    setUploading("background");
    try {
      const data = await uploadFile("background", blob, "bg-crop.jpg");
      setValues((v) => ({
        ...v,
        backgroundUrl: data.url,
        bgPosX: 50,
        bgPosY: 50,
        bgZoom: 1,
      }));
      setOk("Đã cắt xén ảnh nền theo tỉ lệ đã chọn. Nhớ bấm Lưu.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cắt xén thất bại");
    } finally {
      setUploading("");
    }
  }

  function previewClip() {
    const audio = audioRef.current;
    if (!audio || !values.musicUrl) return;
    const start = values.musicStartSec || 0;
    const end =
      values.musicMode === "clip" && values.musicEndSec != null
        ? values.musicEndSec
        : duration || audio.duration;
    audio.currentTime = start;
    void audio.play();
    const stopAt = () => {
      if (audio.currentTime >= end - 0.05) {
        audio.pause();
        audio.removeEventListener("timeupdate", stopAt);
      }
    };
    audio.addEventListener("timeupdate", stopAt);
  }

  async function save() {
    setSaving(true);
    setError("");
    setOk("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Lưu thất bại");
        return;
      }
      setOk("Đã lưu giao diện trang gửi tin");
      onSaved?.(values);
    } catch {
      setError("Không kết nối được server");
    } finally {
      setSaving(false);
    }
  }

  const clipEnd = values.musicEndSec ?? (duration || 0);

  return (
    <div className="card max-w-lg space-y-5 p-5">
      <div>
        <h2 className="mb-1 text-base font-semibold">Hồ sơ</h2>
        <p className="text-xs text-[var(--color-muted)]">Tên và câu hỏi trên trang gửi tin</p>
      </div>

      <div>
        <label className="label" htmlFor="displayName">
          Tên hiển thị
        </label>
        <input
          id="displayName"
          className="input"
          value={values.displayName}
          onChange={(e) => patch("displayName", e.target.value)}
          maxLength={40}
        />
      </div>
      <div>
        <label className="label" htmlFor="prompt">
          Câu hỏi
        </label>
        <textarea
          id="prompt"
          className="textarea"
          value={values.prompt}
          onChange={(e) => patch("prompt", e.target.value)}
          maxLength={120}
        />
      </div>

      <div className="divider" />

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Avatar</h2>
        <div className="flex flex-wrap gap-2">
          <label className="btn btn-ghost cursor-pointer">
            {uploading === "avatar" ? "Đang upload…" : "Upload từ máy"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={!!uploading}
              onChange={(e) => handleUpload("avatar", e.target.files?.[0] || null)}
            />
          </label>
          {values.avatarUrl && (
            <button className="btn btn-ghost" type="button" onClick={() => patch("avatarUrl", null)}>
              Xóa
            </button>
          )}
        </div>
        <input
          className="input"
          placeholder="Hoặc dán URL https://..."
          value={
            values.avatarUrl?.startsWith("/api/media/") || values.avatarUrl?.startsWith("http")
              ? values.avatarUrl
              : ""
          }
          onChange={(e) => patch("avatarUrl", e.target.value || null)}
        />
        {values.avatarUrl && (
          <ImagePositionEditor
            label="Avatar"
            src={values.avatarUrl}
            shape="circle"
            posX={values.avatarPosX}
            posY={values.avatarPosY}
            zoom={values.avatarZoom}
            onChange={({ posX, posY, zoom }) =>
              setValues((v) => ({
                ...v,
                avatarPosX: posX,
                avatarPosY: posY,
                avatarZoom: zoom,
              }))
            }
          />
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Ảnh nền</h2>
        <p className="text-xs text-[var(--color-muted)]">
          Chọn tỉ lệ (9:16, 1:1…), kéo để căn vùng, rồi bấm <b>Áp dụng cắt xén</b> — ảnh sẽ được cắt
          thật (không dùng zoom).
        </p>
        <div className="flex flex-wrap gap-2">
          <label className="btn btn-ghost cursor-pointer">
            {uploading === "background" ? "Đang upload…" : "Upload ảnh nền"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={!!uploading}
              onChange={(e) => handleUpload("background", e.target.files?.[0] || null)}
            />
          </label>
          {values.backgroundUrl && (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => patch("backgroundUrl", null)}
            >
              Xóa nền
            </button>
          )}
        </div>
        <input
          className="input"
          placeholder="Hoặc dán URL https://..."
          value={
            values.backgroundUrl?.startsWith("/api/media/") ||
            values.backgroundUrl?.startsWith("http")
              ? values.backgroundUrl
              : ""
          }
          onChange={(e) => patch("backgroundUrl", e.target.value || null)}
        />
        {values.backgroundUrl && (
          <ImageCropEditor
            label="Ảnh nền"
            src={values.backgroundUrl}
            shape="rect"
            aspect={bgAspect}
            posX={values.bgPosX}
            posY={values.bgPosY}
            onAspectChange={setBgAspect}
            onChange={({ posX, posY }) =>
              setValues((v) => ({
                ...v,
                bgPosX: posX,
                bgPosY: posY,
                bgZoom: 1,
              }))
            }
            onCropped={(blob) => void handleBgCropped(blob)}
          />
        )}
      </div>

      <div className="divider" />

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Nhạc nền</h2>
        <p className="text-xs text-[var(--color-muted)]">
          Upload MP3 đầy đủ (tối đa ~20MB ≈ 6 phút). Thêm ảnh bìa để hiện đĩa xoay kiểu Instagram.
        </p>
        <div className="flex flex-wrap gap-2">
          <label className="btn btn-ghost cursor-pointer">
            {uploading === "music" ? "Đang upload…" : "Upload MP3"}
            <input
              type="file"
              accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg"
              className="hidden"
              disabled={!!uploading}
              onChange={(e) => handleUpload("music", e.target.files?.[0] || null)}
            />
          </label>
          <label className="btn btn-ghost cursor-pointer">
            {uploading === "cover" ? "Đang upload…" : "Ảnh bìa bài hát"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={!!uploading}
              onChange={(e) => handleUpload("cover", e.target.files?.[0] || null)}
            />
          </label>
          {values.musicUrl && (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                patch("musicUrl", null);
                patch("musicTitle", null);
                patch("musicCoverUrl", null);
              }}
            >
              Xóa nhạc
            </button>
          )}
          {values.musicUrl && (
            <button className="btn btn-soft" type="button" onClick={previewClip}>
              Nghe thử đoạn
            </button>
          )}
        </div>
        <input
          className="input"
          placeholder="Hoặc dán URL MP3 https://..."
          value={
            values.musicUrl?.startsWith("/api/media/") || values.musicUrl?.startsWith("http")
              ? values.musicUrl
              : ""
          }
          onChange={(e) => {
            patch("musicUrl", e.target.value || null);
            if (e.target.value) patch("musicTitle", values.musicTitle || "Nhạc nền");
          }}
        />
        <input
          className="input"
          placeholder="Tên bài"
          value={values.musicTitle || ""}
          onChange={(e) => patch("musicTitle", e.target.value || null)}
          maxLength={80}
        />
        {values.musicCoverUrl && (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={values.musicCoverUrl}
              alt=""
              className="h-14 w-14 rounded-full object-cover ring-2 ring-white/20"
            />
            <button
              type="button"
              className="btn btn-ghost text-xs"
              onClick={() => patch("musicCoverUrl", null)}
            >
              Xóa ảnh bìa
            </button>
          </div>
        )}
        <input
          className="input"
          placeholder="Hoặc dán URL ảnh bìa https://..."
          value={
            values.musicCoverUrl?.startsWith("/api/media/") ||
            values.musicCoverUrl?.startsWith("http")
              ? values.musicCoverUrl
              : ""
          }
          onChange={(e) => patch("musicCoverUrl", e.target.value || null)}
        />

        <div className="flex gap-2">
          <button
            type="button"
            className={`btn ${values.musicMode === "full" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              patch("musicMode", "full");
              patch("musicStartSec", 0);
              patch("musicEndSec", null);
            }}
          >
            Cả bài
          </button>
          <button
            type="button"
            className={`btn ${values.musicMode === "clip" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              patch("musicMode", "clip");
              if (values.musicEndSec == null && duration > 0) {
                patch("musicEndSec", Math.min(duration, (values.musicStartSec || 0) + 15));
              }
            }}
          >
            Chọn đoạn
          </button>
        </div>

        {values.musicMode === "clip" && values.musicUrl && (
          <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-black/20 p-3">
            <div className="text-xs text-[var(--color-muted)]">
              Độ dài: {duration ? formatTime(duration) : "…"} · Đoạn:{" "}
              {formatTime(values.musicStartSec)} → {formatTime(clipEnd)}
            </div>
            <div>
              <label className="label">Bắt đầu ({formatTime(values.musicStartSec)})</label>
              <input
                type="range"
                min={0}
                max={Math.max(0, duration || 60)}
                step={0.1}
                value={values.musicStartSec}
                className="w-full"
                onChange={(e) => patch("musicStartSec", Number(e.target.value))}
              />
            </div>
            <div>
              <label className="label">Kết thúc ({formatTime(clipEnd)})</label>
              <input
                type="range"
                min={0}
                max={Math.max(0, duration || 60)}
                step={0.1}
                value={clipEnd}
                className="w-full"
                onChange={(e) => patch("musicEndSec", Number(e.target.value))}
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-rose-300" role="alert">
          {error}
        </p>
      )}
      {ok && <p className="text-sm text-emerald-300">{ok}</p>}

      <button className="btn btn-primary w-full" onClick={save} disabled={saving || !!uploading}>
        {saving ? "Đang lưu…" : "Lưu giao diện"}
      </button>
    </div>
  );
}

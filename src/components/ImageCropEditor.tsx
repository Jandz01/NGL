"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

export type AspectKey = "story" | "square" | "portrait" | "wide" | "fill";

const ASPECTS: { key: AspectKey; label: string; ratio: number | null }[] = [
  { key: "story", label: "9:16", ratio: 9 / 16 },
  { key: "portrait", label: "4:5", ratio: 4 / 5 },
  { key: "square", label: "1:1", ratio: 1 },
  { key: "wide", label: "16:9", ratio: 16 / 9 },
  { key: "fill", label: "Full", ratio: null },
];

type Props = {
  src: string;
  shape?: "circle" | "rect";
  aspect: AspectKey;
  posX: number;
  posY: number;
  onAspectChange?: (aspect: AspectKey) => void;
  onChange: (next: { posX: number; posY: number }) => void;
  onCropped?: (blob: Blob) => void;
  label: string;
  showAspectPicker?: boolean;
};

/**
 * Cắt ảnh theo tỉ lệ cố định + kéo để chọn vùng (không dùng zoom).
 */
export default function ImageCropEditor({
  src,
  shape = "rect",
  aspect,
  posX,
  posY,
  onAspectChange,
  onChange,
  onCropped,
  label,
  showAspectPicker = true,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const [natural, setNatural] = useState({ w: 0, h: 0 });

  const ratio = ASPECTS.find((a) => a.key === aspect)?.ratio ?? null;

  useEffect(() => {
    const img = new Image();
    img.onload = () => setNatural({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = src;
  }, [src]);

  const onPointerDown = useCallback((e: PointerEvent) => {
    dragging.current = true;
    setActive(true);
    last.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      onChange({
        posX: Math.min(100, Math.max(0, posX - dx * 0.4)),
        posY: Math.min(100, Math.max(0, posY - dy * 0.4)),
      });
    },
    [onChange, posX, posY]
  );

  const onPointerUp = useCallback(() => {
    dragging.current = false;
    setActive(false);
  }, []);

  /** Xuất vùng đang thấy trong khung ra Blob (cắt xén thật). */
  async function exportCrop() {
    if (!natural.w || !onCropped) return;
    const outW = 1080;
    const outH = ratio ? Math.round(outW / ratio) : Math.round(outW * (16 / 9));

    // object-fit: cover + object-position → tính vùng crop trên ảnh gốc
    const scale = Math.max(outW / natural.w, outH / natural.h);
    const drawnW = natural.w * scale;
    const drawnH = natural.h * scale;
    const overflowX = Math.max(0, drawnW - outW);
    const overflowY = Math.max(0, drawnH - outH);
    const offsetX = (overflowX * posX) / 100;
    const offsetY = (overflowY * posY) / 100;
    const sx = offsetX / scale;
    const sy = offsetY / scale;
    const sw = outW / scale;
    const sh = outH / scale;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = imgRef.current || (await loadImg(src));
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.9)
    );
    if (blob) onCropped(blob);
  }

  const frameStyle =
    shape === "circle"
      ? { width: 160, height: 160 }
      : ratio
        ? { width: "100%" as const, aspectRatio: String(ratio) }
        : { width: "100%" as const, height: 180 };

  return (
    <div className="space-y-3">
      <div className="text-xs text-[var(--color-muted)]">
        {label} — chọn tỉ lệ, kéo ảnh để cắt vùng hiển thị
      </div>

      {showAspectPicker && (
        <div className="flex flex-wrap gap-2">
          {ASPECTS.map((a) => (
            <button
              key={a.key}
              type="button"
              className={`btn text-xs ${aspect === a.key ? "btn-primary" : "btn-ghost"}`}
              onClick={() => onAspectChange?.(a.key)}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}

      <div
        ref={frameRef}
        className={`relative mx-auto overflow-hidden bg-black/50 ${
          shape === "circle" ? "rounded-full ring-2 ring-cyan-500/40" : "rounded-xl"
        } ${active ? "cursor-grabbing" : "cursor-grab"}`}
        style={frameStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="presentation"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover"
          style={{ objectPosition: `${posX}% ${posY}%` }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-ghost text-xs"
          onClick={() => onChange({ posX: 50, posY: 50 })}
        >
          Căn giữa
        </button>
        {onCropped && (
          <button type="button" className="btn btn-soft text-xs" onClick={() => void exportCrop()}>
            Áp dụng cắt xén
          </button>
        )}
      </div>
    </div>
  );
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

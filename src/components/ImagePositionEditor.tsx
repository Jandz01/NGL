"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";

type Props = {
  src: string;
  shape: "circle" | "rect";
  posX: number;
  posY: number;
  zoom: number;
  onChange: (next: { posX: number; posY: number; zoom: number }) => void;
  label: string;
};

/**
 * Kéo để căn ảnh + thanh zoom (kiểu chỉnh avatar/story).
 * posX/posY: 0–100 (% object-position), zoom: 1–2.5
 */
export default function ImagePositionEditor({
  src,
  shape,
  posX,
  posY,
  zoom,
  onChange,
  label,
}: Props) {
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const onPointerDown = useCallback((e: PointerEvent) => {
    dragging.current = true;
    setActive(true);
    last.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      // Kéo sang phải → vị trí focus giảm (ảnh dịch theo tay)
      const nextX = Math.min(100, Math.max(0, posX - dx * 0.35));
      const nextY = Math.min(100, Math.max(0, posY - dy * 0.35));
      onChange({ posX: nextX, posY: nextY, zoom });
    },
    [onChange, posX, posY, zoom]
  );

  const onPointerUp = useCallback(() => {
    dragging.current = false;
    setActive(false);
  }, []);

  return (
    <div className="space-y-2">
      <div className="text-xs text-[var(--color-muted)]">
        {label} — kéo ảnh để căn, chỉnh zoom bên dưới
      </div>
      <div
        className={`relative mx-auto overflow-hidden bg-black/40 ${
          shape === "circle" ? "h-40 w-40 rounded-full ring-2 ring-cyan-500/40" : "h-40 w-full rounded-xl"
        } ${active ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="presentation"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover"
          style={{
            objectPosition: `${posX}% ${posY}%`,
            transform: `scale(${zoom})`,
            transformOrigin: `${posX}% ${posY}%`,
          }}
        />
      </div>
      <div>
        <label className="label" htmlFor={`zoom-${label}`}>
          Zoom ({zoom.toFixed(2)}x)
        </label>
        <input
          id={`zoom-${label}`}
          type="range"
          min={1}
          max={2.5}
          step={0.01}
          value={zoom}
          className="w-full"
          onChange={(e) =>
            onChange({ posX, posY, zoom: Number(e.target.value) })
          }
        />
      </div>
      <button
        type="button"
        className="btn btn-ghost text-xs"
        onClick={() => onChange({ posX: 50, posY: 50, zoom: 1 })}
      >
        Reset căn giữa
      </button>
    </div>
  );
}

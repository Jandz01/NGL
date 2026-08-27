/** Nén ảnh phía client trước khi lưu (không cần R2). */
export async function fileToCompressedDataUrl(
  file: File,
  options?: { maxEdge?: number; quality?: number; maxBytes?: number }
): Promise<string> {
  const maxEdge = options?.maxEdge ?? 1280;
  const quality = options?.quality ?? 0.82;
  const maxBytes = options?.maxBytes ?? 450_000;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas không hỗ trợ");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  let q = quality;
  let dataUrl = canvas.toDataURL("image/jpeg", q);
  while (dataUrl.length > maxBytes && q > 0.45) {
    q -= 0.08;
    dataUrl = canvas.toDataURL("image/jpeg", q);
  }
  if (dataUrl.length > maxBytes) {
    throw new Error("Ảnh vẫn quá lớn sau khi nén. Chọn ảnh khác hoặc dán URL.");
  }
  return dataUrl;
}

/** Đọc file audio thành data URL (giới hạn dung lượng). */
export async function audioFileToDataUrl(file: File, maxBytes = 900_000): Promise<string> {
  if (file.size > maxBytes) {
    throw new Error(
      `File nhạc > ${Math.round(maxBytes / 1024)}KB. Hãy cắt ngắn hơn hoặc dán URL MP3 (Pixabay…). Khi bật Cloudflare R2 sẽ upload file lớn được.`
    );
  }
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const b64 = btoa(binary);
  const mime = file.type || "audio/mpeg";
  return `data:${mime};base64,${b64}`;
}

export function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

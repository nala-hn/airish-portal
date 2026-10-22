import type { ARFrame, ARMode } from "./useWebARPreview";

export type SnapshotSaveResult = "download" | "share" | "error";

export interface ARSnapshotInput {
  viewportEl: HTMLElement | null;
  videoEl: HTMLVideoElement | null;
  roomBgSrc: string;
  artworkImgEl: HTMLImageElement | null;
  mode: ARMode;
  facingMode: "environment" | "user";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal memuat gambar latar"));
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  width: number,
  height: number,
  sourceWidth: number,
  sourceHeight: number,
) {
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const drawW = sourceWidth * scale;
  const drawH = sourceHeight * scale;
  ctx.drawImage(source, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
}

function drawFrameBackdrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: ARFrame,
) {
  if (frame === "black") {
    ctx.fillStyle = "#141414";
    ctx.fillRect(x, y, w, h);
    const pad = Math.max(8, w * 0.05);
    ctx.fillStyle = "#fafafa";
    ctx.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);
    return pad;
  }
  if (frame === "wood") {
    ctx.fillStyle = "#442e28";
    ctx.fillRect(x, y, w, h);
    const pad = Math.max(10, w * 0.06);
    ctx.fillStyle = "#fdfbf7";
    ctx.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);
    return pad;
  }
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  return 0;
}

export async function captureARSnapshot(input: ARSnapshotInput): Promise<Blob> {
  const viewport = input.viewportEl;
  const artworkImg = input.artworkImgEl;
  if (!viewport || !artworkImg) {
    throw new Error("Viewport atau artwork belum siap");
  }

  const rect = viewport.getBoundingClientRect();
  const width = Math.round(rect.width);
  const height = Math.round(rect.height);
  if (width <= 0 || height <= 0) {
    throw new Error("Ukuran viewport tidak valid");
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak didukung");

  ctx.fillStyle = "#0b0f17";
  ctx.fillRect(0, 0, width, height);

  if (input.mode === "camera" && input.videoEl && input.videoEl.readyState >= 2) {
    const video = input.videoEl;
    if (input.facingMode === "user") {
      ctx.save();
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      drawCover(ctx, video, width, height, video.videoWidth, video.videoHeight);
      ctx.restore();
    } else {
      drawCover(ctx, video, width, height, video.videoWidth, video.videoHeight);
    }
  } else if (input.roomBgSrc) {
    const roomImg = await loadImage(input.roomBgSrc);
    drawCover(ctx, roomImg, width, height, roomImg.naturalWidth, roomImg.naturalHeight);
  }

  const frameEl = viewport.querySelector("#arArtworkFrame") as HTMLElement | null;
  const frameRect = (frameEl ?? artworkImg).getBoundingClientRect();
  const relX = frameRect.left - rect.left;
  const relY = frameRect.top - rect.top;
  const frameW = frameRect.width;
  const frameH = frameRect.height;

  const frameStyle = frameEl?.classList.contains("frame-wood")
    ? "wood"
    : frameEl?.classList.contains("frame-glass")
      ? "glass"
      : "black";

  const pad = drawFrameBackdrop(ctx, relX, relY, frameW, frameH, frameStyle as ARFrame);

  let imgX = relX + pad;
  let imgY = relY + pad;
  let imgW = frameW - pad * 2;
  let imgH = frameH - pad * 2;

  if (frameStyle === "glass") {
    imgX = relX;
    imgY = relY;
    imgW = frameW;
    imgH = frameH;
  }

  try {
    ctx.drawImage(artworkImg, imgX, imgY, imgW, imgH);
  } catch {
    throw new Error("Gambar karya tidak dapat diekspor (CORS). Coba mode ruangan virtual.");
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Gagal membuat file snapshot"));
      },
      "image/jpeg",
      0.92,
    );
  });
}

export async function saveSnapshotBlob(blob: Blob): Promise<SnapshotSaveResult> {
  const filename = `airish-room-preview-${Date.now()}.jpg`;
  const file = new File([blob], filename, { type: "image/jpeg" });

  if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Airish Room Preview" });
      return "share";
    } catch (err) {
      const error = err as { name?: string };
      if (error.name === "AbortError") return "error";
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  return "download";
}

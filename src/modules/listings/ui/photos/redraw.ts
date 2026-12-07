"use client";
// The browser redraws every picked photo before it goes up (row 15, AC-2 and AC-3): a canvas draws the picture again at
// 2560 px on its long edge and at 480 px for the small one, turned the way the camera held it, and encodes it as WebP
// (JPEG where the browser cannot), quality 0.85. Drawing again leaves every hidden block of the file (EXIF, XMP, place)
// behind; the server strips again whatever comes. The original never leaves the device.
import { PHOTO_LIMITS } from "../../photos";

/** The two renditions of one photo, or why it could not be drawn (a file the browser cannot read as a picture). */
export type Redrawn = { ok: true; full: Blob; thumb: Blob } | { ok: false };

/** The size that fits `edge` on the long side, never larger than the picture. */
export function fitEdge(width: number, height: number, edge: number): { w: number; h: number } {
  const scale = Math.min(1, edge / Math.max(width, height));
  return { w: Math.max(1, Math.round(width * scale)), h: Math.max(1, Math.round(height * scale)) };
}

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, PHOTO_LIMITS.quality));
}

async function draw(picture: ImageBitmap, edge: number): Promise<Blob | null> {
  const { w, h } = fitEdge(picture.width, picture.height, edge);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(picture, 0, 0, w, h);
  const webp = await encode(canvas, "image/webp");
  // A browser without a WebP encoder answers PNG for the type it does not know: JPEG then.
  if (webp && webp.type === "image/webp") return webp;
  return encode(canvas, "image/jpeg");
}

/** Draws `file` again as the two renditions the server keeps. */
export async function redraw(file: Blob): Promise<Redrawn> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { ok: false };
  }
  try {
    const full = await draw(picture, PHOTO_LIMITS.fullEdge);
    const thumb = await draw(picture, PHOTO_LIMITS.thumbEdge);
    return full && thumb ? { ok: true, full, thumb } : { ok: false };
  } finally {
    picture.close();
  }
}

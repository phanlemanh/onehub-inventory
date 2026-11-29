// Shrinking a photo in the browser before it is sent (row 15, design §5, Hỏi-8): a phone photo of 12 MB goes as a long
// side of at most 2048 px and a 480 px thumbnail, so one request stays under what the server takes. A file the browser
// cannot draw (HEIC, a PDF renamed .jpg) is sent as it is: the server reads its first bytes and says why it refuses it.
import { LONG_SIDE, THUMB_SIDE } from "../photos/rules";

export interface ShrunkPhoto {
  original: Blob;
  thumb: Blob;
  width: number;
  height: number;
  name: string;
}

/** The size a long side of `side` gives, keeping the shape; never larger than the photo. */
export function fitSize(
  width: number,
  height: number,
  side: number,
): { width: number; height: number } {
  const scale = Math.min(1, side / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

async function draw(bitmap: ImageBitmap, side: number, type: string): Promise<Blob | null> {
  const { width, height } = fitSize(bitmap.width, bitmap.height, side);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.86));
}

export async function shrinkPhoto(file: File): Promise<ShrunkPhoto> {
  const as = { original: file, thumb: file, width: 1, height: 1, name: file.name };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return as;
  }
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const original = await draw(bitmap, LONG_SIDE, type);
  const thumb = await draw(bitmap, THUMB_SIDE, "image/jpeg");
  const size = fitSize(bitmap.width, bitmap.height, LONG_SIDE);
  bitmap.close();
  if (!original || !thumb) return as;
  return { original, thumb, ...size, name: file.name };
}

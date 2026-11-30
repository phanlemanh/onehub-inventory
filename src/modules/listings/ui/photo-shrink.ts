// Shrinking a photo in the browser before it is sent (row 15, design §5, Hỏi-8): a phone photo of 12 MB goes as a long
// side of at most 2048 px and a 480 px thumbnail, so one request stays under what the server takes. A file the browser
// cannot draw (HEIC, a PDF renamed .jpg) is sent as it is: the server reads its first bytes and says why it refuses it.
import { LONG_SIDE, THUMB_SIDE, UPLOAD_LIMIT } from "../photos/rules";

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

/**
 * The formats to try for the shrunk photo, in order: a PNG stays PNG first (it may hold a drawing or a screenshot a JPEG
 * would blur), then goes as JPEG when the PNG at 2048 px is still too heavy for one upload (a photo saved as PNG keeps
 * every pixel, and 2048 × 1536 of a camera's noise weighs more than 4 MB). Anything else goes as JPEG.
 */
export function shrinkTypes(fileType: string): string[] {
  return fileType === "image/png" ? ["image/png", "image/jpeg"] : ["image/jpeg"];
}

/** Whether one upload of `original` and `thumb` stays under what the server takes, with room for the form's fields. */
export const fitsOneUpload = (original: number, thumb: number) =>
  original + thumb + 16 * 1024 <= UPLOAD_LIMIT;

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
  const thumb = await draw(bitmap, THUMB_SIDE, "image/jpeg");
  let original: Blob | null = null;
  for (const type of shrinkTypes(file.type)) {
    original = await draw(bitmap, LONG_SIDE, type);
    if (!original || !thumb || fitsOneUpload(original.size, thumb.size)) break;
  }
  const size = fitSize(bitmap.width, bitmap.height, LONG_SIDE);
  bitmap.close();
  if (!original || !thumb) return as;
  return { original, thumb, ...size, name: file.name };
}

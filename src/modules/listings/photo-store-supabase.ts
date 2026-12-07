// The Supabase Storage store of listing photo bytes (row 15, decision 0064): the private bucket `anh-can`, object path
// `<companyId>/<photoId>/<variant>`, reached with the Storage REST API through fetch. The key never leaves the server
// and no signed link is handed out: every read goes through /api/v1 after row level security allowed the photo row.
import type { PhotoKey, PhotoStore } from "./photo-store";

export const PHOTO_BUCKET = "anh-can";

/** The object path of one rendition inside the bucket. */
export const photoObjectPath = (key: PhotoKey) => `${key.companyId}/${key.photoId}/${key.variant}`;

/** Storage answers a missing object with 404, or with 400 and a body whose statusCode is "404" (older servers). */
async function isMissing(res: Response): Promise<boolean> {
  if (res.status === 404) return true;
  if (res.status !== 400) return false;
  const body = (await res.json().catch(() => null)) as { statusCode?: string } | null;
  return body?.statusCode === "404";
}

async function failure(res: Response, what: string): Promise<Error> {
  const detail = await res.text().catch(() => "");
  return new Error(`photo store: ${what} failed with ${res.status} ${detail.slice(0, 200)}`.trim());
}

/** The bucket store. It calls the global fetch at each call, so a test stubs fetch and never reaches the network. */
export function supabasePhotoStore(env: { url: string; key: string }): PhotoStore {
  const base = `${env.url.replace(/\/+$/, "")}/storage/v1/object`;
  const auth = { Authorization: `Bearer ${env.key}`, apikey: env.key };
  return {
    async put(key, bytes, mime) {
      const res = await fetch(`${base}/${PHOTO_BUCKET}/${photoObjectPath(key)}`, {
        method: "POST",
        headers: { ...auth, "Content-Type": mime, "x-upsert": "true" },
        body: bytes as BodyInit,
      });
      if (!res.ok) throw await failure(res, "upload");
    },
    async get(key) {
      const res = await fetch(`${base}/${PHOTO_BUCKET}/${photoObjectPath(key)}`, {
        method: "GET",
        headers: auth,
        cache: "no-store",
      });
      if (await isMissing(res)) return null;
      if (!res.ok) throw await failure(res, "download");
      return new Uint8Array(await res.arrayBuffer());
    },
    async remove(keys) {
      if (keys.length === 0) return;
      const res = await fetch(`${base}/${PHOTO_BUCKET}`, {
        method: "DELETE",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes: keys.map(photoObjectPath) }),
      });
      if (!res.ok) throw await failure(res, "remove");
    },
  };
}

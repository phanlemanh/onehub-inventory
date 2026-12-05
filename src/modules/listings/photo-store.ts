// Where the bytes of a listing photo live (row 15, decision wiki/decisions/0064-noi-giu-anh-cua-can.md). The photo
// server talks to one interface, PhotoStore; staging and production keep bytes in the private Supabase Storage bucket
// `anh-can` (photo-store-supabase.ts), development, CI and grading runs keep them in the `photo_bytes` table (migration
// 022) inside the same withCompany transaction, so row level security holds there too and no key is needed.
import type { DbClient } from "@/modules/identity/with-company";

import { supabasePhotoStore } from "./photo-store-supabase";

/** One stored rendition of one photo. */
export type PhotoKey = { companyId: string; photoId: string; variant: "full" | "thumb" };

export interface PhotoStore {
  put(key: PhotoKey, bytes: Uint8Array, mime: string): Promise<void>;
  /** The bytes, or null when the store has none under this key (or the caller may not read them). */
  get(key: PhotoKey): Promise<Uint8Array | null>;
  remove(keys: PhotoKey[]): Promise<void>;
}

/**
 * The Postgres store: rows of `photo_bytes`, written by `client` inside its withCompany transaction. Bytes are written
 * before their photo row; the table's deferred foreign key refuses the transaction if the row never comes.
 */
export function postgresPhotoStore(client: DbClient): PhotoStore {
  return {
    async put(key, bytes) {
      await client.query(
        "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, $3, $4)",
        [key.companyId, key.photoId, key.variant, Buffer.from(bytes)],
      );
    },
    async get(key) {
      const { rows } = await client.query(
        "select bytes from photo_bytes where photo_id = $1 and variant = $2",
        [key.photoId, key.variant],
      );
      const row = rows[0] as { bytes: Buffer } | undefined;
      return row ? new Uint8Array(row.bytes) : null;
    },
    async remove(keys) {
      if (keys.length === 0) return;
      await client.query(
        `delete from photo_bytes b using unnest($1::uuid[], $2::text[]) as k(photo_id, variant)
          where b.photo_id = k.photo_id and b.variant = k.variant`,
        [keys.map((k) => k.photoId), keys.map((k) => k.variant)],
      );
    },
  };
}

/**
 * The store this environment uses: "postgres" when PHOTO_STORE_KEY is absent (the caller then builds
 * postgresPhotoStore on its transaction's client), the Supabase bucket otherwise. A key without SUPABASE_URL is a
 * configuration error, never a silent fall back to the database.
 */
export function photoStoreFromEnv(
  env: Record<string, string | undefined> = process.env,
): "postgres" | PhotoStore {
  const key = env["PHOTO_STORE_KEY"];
  if (!key) return "postgres";
  const url = env["SUPABASE_URL"];
  if (!url) throw new Error("PHOTO_STORE_KEY is set but SUPABASE_URL is not");
  return supabasePhotoStore({ url, key });
}

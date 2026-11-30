// The real photo store (row 15, AC-4, AC-6, eval E14) against a fake of Supabase Storage's S3 API that keeps the keys it
// holds and records every call: never a real call. Removing a photo through the real removal door deletes the two keys
// <company>/<photo>/original and /thumb and only then marks the row removed; a key that will not delete leaves the row
// unmarked and the error goes up; the viewing link is signed for 60 seconds (a fake clock: second 60 opens, second 61
// does not); without one of its variables the store is `store-missing` and nothing throws at start; only the store's
// file reads its variables. Break: a store that deletes only the original leaves «thumb left in storage».
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { LINK_SECONDS } from "@/modules/listings";
import { STARTUP_VARS } from "@/modules/identity/config";
import type { DbClient } from "@/modules/identity/server";
import { createPhotosHandlers } from "@/modules/listings/photos/photos-http";
import { PHOTO_STORE_VARS, supabasePhotoStore } from "@/modules/listings/photos/storage-supabase";
import type { PhotoStore } from "@/modules/listings/photos/store";
import { dbPhotoStore, photoStore } from "@/modules/listings/server";

vi.mock("server-only", () => ({}));

const ENV = {
  PHOTO_S3_ENDPOINT: "https://abc.supabase.example.test/storage/v1/s3",
  PHOTO_S3_REGION: "ap-southeast-1",
  PHOTO_S3_ACCESS_KEY_ID: "khoa-thu",
  PHOTO_S3_SECRET_ACCESS_KEY: ["gia", "tri", "thu"].join("-"),
};
const LISTING = "33333333-3333-4333-8333-333333333333";
const PHOTO = { id: "11111111-1111-4111-8111-111111111111", companyId: "c-1", mime: "image/jpeg" };
const NO_DB = {} as DbClient;
const T0 = new Date("2026-11-29T08:00:00.000Z");
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1]);

/**
 * A fake bucket: the keys it holds, every call in one log (shared with the database's statements, so their order shows),
 * a clock, and the answer of one DELETE that should fail. A GET of a signed link opens until its date plus its expiry.
 */
function fakeS3(log: string[], opts: { failDelete?: (key: string) => number } = {}) {
  const keys = new Set<string>();
  const headers: Record<string, string>[] = [];
  let clock = T0;
  const keyOf = (url: string) => new URL(url).pathname.split("/unit-photos/")[1]!;
  const fetch = vi.fn(
    async (url: string, init: { method: string; headers: Record<string, string> }) => {
      const key = keyOf(url);
      log.push(`${init.method} ${key}`);
      headers.push(init.headers);
      if (init.method === "PUT") keys.add(key);
      if (init.method === "DELETE") {
        const fail = opts.failDelete?.(key);
        if (fail) return { ok: false, status: fail };
        keys.delete(key);
      }
      return { ok: true, status: 200 };
    },
  );
  /** What the bucket answers to a GET of a signed link at the fake clock: 200, or 403 once the link is past its time. */
  const get = (link: string) => {
    const u = new URL(link);
    const d = u.searchParams.get("X-Amz-Date")!;
    const signed = Date.parse(
      `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${d.slice(9, 11)}:${d.slice(11, 13)}:${d.slice(13, 15)}Z`,
    );
    const until = signed + Number(u.searchParams.get("X-Amz-Expires")) * 1000;
    return clock.getTime() <= until && keys.has(keyOf(link)) ? 200 : 403;
  };
  const store = supabasePhotoStore(ENV, { fetch, now: () => clock });
  return {
    keys,
    headers,
    store,
    get,
    tick: (seconds: number) => {
      clock = new Date(T0.getTime() + seconds * 1000);
    },
  };
}

/** The real removal door over a database that writes its statements to the same log as the bucket. */
function removalDoor(log: string[], store: PhotoStore) {
  const client = {
    query: async (text: string) => {
      const sql = text.replace(/\s+/g, " ").trim();
      if (/from listings l/.test(sql))
        return { rows: [{ company_id: PHOTO.companyId, upi: "u-1", pending: null }], rowCount: 1 };
      if (/can_see_unit_internal/.test(sql))
        return { rows: [{ internal: true, sendable: true, change_internal: true }], rowCount: 1 };
      if (/^select .* from unit_photos/.test(sql))
        return {
          rows: [
            {
              id: PHOTO.id,
              company_id: PHOTO.companyId,
              drawer: "Sendable",
              is_cover: false,
              seq: "1",
              mime: PHOTO.mime,
              width: 800,
              height: 600,
              uploaded_at: T0,
            },
          ],
          rowCount: 1,
        };
      if (/^update unit_photos set removed_by/.test(sql)) {
        log.push("mark removed");
        return { rows: [], rowCount: 1 };
      }
      return { rows: [], rowCount: 1 };
    },
    release: () => {},
  } as unknown as DbClient;
  return createPhotosHandlers({
    door: async () => ({
      pool: { connect: async () => client } as never,
      ctx: { userId: "me", companyId: PHOTO.companyId },
      scope: "company",
    }),
    withCompany: async (_p, _c, fn) => fn(client),
    store: () => store,
  });
}

const del = () =>
  new Request(`http://x/api/v1/listings/${LISTING}/photos/${PHOTO.id}`, { method: "DELETE" });

/** After a removal: the pinned message of each key the bucket still holds for the photo. */
const leftovers = (keys: Set<string>) =>
  [...keys]
    .filter((k) => k.startsWith(`${PHOTO.companyId}/${PHOTO.id}/`))
    .map((k) => `${k.split("/").pop()} left in storage`);

async function putBoth(s: ReturnType<typeof fakeS3>) {
  await s.store.put(NO_DB, PHOTO, "original", JPEG);
  await s.store.put(NO_DB, PHOTO, "thumb", JPEG);
}

describe("anh-can-kho (E14)", () => {
  it("puts each copy at <company>/<photo>/<size> in the bucket, signed, never with the key", async () => {
    const log: string[] = [];
    const s = fakeS3(log);
    await putBoth(s);
    expect(log).toEqual([`PUT c-1/${PHOTO.id}/original`, `PUT c-1/${PHOTO.id}/thumb`]);
    const sent = JSON.stringify(s.headers);
    expect(s.headers[0]!.authorization).toMatch(
      /^AWS4-HMAC-SHA256 Credential=khoa-thu\/20261129\/ap-southeast-1\/s3\/aws4_request, SignedHeaders=/,
    );
    expect(sent).not.toContain(ENV.PHOTO_S3_SECRET_ACCESS_KEY);
  });

  it("removal through the door deletes original and thumb, and only then marks the row removed", async () => {
    const log: string[] = [];
    const s = fakeS3(log);
    await putBoth(s);
    log.length = 0;
    const res = await removalDoor(log, s.store).remove(del(), LISTING, PHOTO.id);
    expect(res.status).toBe(200);
    expect(log).toEqual([
      `DELETE c-1/${PHOTO.id}/original`,
      `DELETE c-1/${PHOTO.id}/thumb`,
      "mark removed",
    ]);
    expect(leftovers(s.keys)).toEqual([]);
  });

  it("a second key that will not delete leaves the row unmarked, and the error goes up", async () => {
    const log: string[] = [];
    const s = fakeS3(log, { failDelete: (k) => (k.endsWith("/thumb") ? 500 : 0) });
    await putBoth(s);
    log.length = 0;
    await expect(s.store.remove(NO_DB, PHOTO)).rejects.toThrow("photo store delete 500");
    log.length = 0;
    const res = await removalDoor(log, s.store).remove(del(), LISTING, PHOTO.id);
    expect(res.status).toBeGreaterThanOrEqual(500);
    expect(log, "anh-can-kho: dòng bị đánh dấu đã gỡ khi còn byte").not.toContain("mark removed");
  });

  it("break: a store that deletes only the original leaves the thumb in storage", async () => {
    const log: string[] = [];
    const s = fakeS3(log);
    await putBoth(s);
    const onlyOriginal: PhotoStore = {
      ...s.store,
      remove: async (_c, photo) => {
        s.keys.delete(`${photo.companyId}/${photo.id}/original`);
      },
    };
    await removalDoor(log, onlyOriginal).remove(del(), LISTING, PHOTO.id);
    expect(leftovers(s.keys)).toContain("thumb left in storage");
  });

  it("gives the browser a link signed for 60 seconds: second 60 opens, second 61 does not", async () => {
    const s = fakeS3([]);
    await putBoth(s);
    const read = await s.store.read(NO_DB, PHOTO, "thumb");
    expect(read.kind).toBe("link");
    const link = (read as { url: string }).url;
    expect(LINK_SECONDS).toBe(60);
    expect(new URL(link).searchParams.get("X-Amz-Expires")).toBe("60");
    expect(link).not.toContain(ENV.PHOTO_S3_SECRET_ACCESS_KEY);
    s.tick(60);
    expect(s.get(link), "anh-can-kho: link hết hạn sớm").toBe(200);
    s.tick(61);
    expect(s.get(link), "anh-can-kho: link còn sống ở giây 61").toBe(403);
  });

  it("without any one of its variables the store is store-missing, refuses every call, and nothing throws at start", async () => {
    for (const name of PHOTO_STORE_VARS) {
      const store = supabasePhotoStore({ ...ENV, [name]: "" });
      expect([store.ready, store.status, store.missing], `anh-can-kho: thiếu ${name}`).toEqual([
        false,
        "store-missing",
        [name],
      ]);
      await expect(store.read(NO_DB, PHOTO, "thumb")).rejects.toThrow("store-missing");
      await expect(store.remove(NO_DB, PHOTO)).rejects.toThrow("store-missing");
    }
  });

  // G-2911-128 (3): staging and production without the variables. The photo feature turns off on its own: the store
  // says it is not ready (the doors answer «store-not-ready», tests/db/anh-can.db.test.ts), and starting the server
  // does not need them, so the health check stays green.
  it("turns photos off on a real environment without the variables, and the server still starts", () => {
    expect(photoStore({ APP_ENV: "staging" }).ready).toBe(false);
    expect(photoStore({ APP_ENV: "production" }).ready).toBe(false);
    expect(photoStore({ APP_ENV: "staging", ...ENV }).ready).toBe(true);
    expect(photoStore({ APP_ENV: "development" })).toBe(dbPhotoStore);
    expect(STARTUP_VARS.filter((v) => v.startsWith("PHOTO_"))).toEqual([]);
  });
});

describe("only the store's file reads the store's variables (E14)", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
    });
  /** The files of `sources` that name one of the store's variables, by repository path. */
  const readers = (sources: { path: string; text: string }[]) =>
    sources
      .filter((f) => PHOTO_STORE_VARS.some((v) => f.text.includes(v)))
      .map((f) => f.path)
      .sort();
  const src = files(join(__dirname, "../src"))
    .filter((f) => !/\.test\.tsx?$/.test(f))
    .map((f) => ({ path: f.slice(f.indexOf("src/")), text: readFileSync(f, "utf8") }));

  it("is storage-supabase.ts alone", () => {
    expect(readers(src)).toEqual(["src/modules/listings/photos/storage-supabase.ts"]);
  });

  it("goes red when another file reads a variable", () => {
    const another = { path: "src/app/khac.ts", text: "process.env.PHOTO_S3_REGION" };
    expect(readers([...src, another])).toContain("src/app/khac.ts");
  });
});

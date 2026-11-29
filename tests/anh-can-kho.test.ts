// The real photo store (row 15, AC-4, AC-6, eval E14) against a recording fake of Supabase Storage's S3 API: what it
// sends to the bucket, never a real call. Removing deletes both copies; a copy that will not delete fails the removal;
// the viewing link is signed for 60 seconds; without its key the store is not ready and refuses every call; the key is
// read by this one file of src/ only.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { LINK_SECONDS } from "@/modules/listings";
import { STARTUP_VARS } from "@/modules/identity/config";
import { dbPhotoStore, photoStore } from "@/modules/listings/server";
import { supabasePhotoStore } from "@/modules/listings/photos/storage-supabase";
import type { DbClient } from "@/modules/identity/server";

vi.mock("server-only", () => ({}));

const ENV = {
  PHOTO_S3_ENDPOINT: "https://abc.supabase.example.test/storage/v1/s3",
  PHOTO_S3_REGION: "ap-southeast-1",
  PHOTO_S3_ACCESS_KEY_ID: "khoa-thu",
  PHOTO_S3_SECRET_ACCESS_KEY: ["gia", "tri", "thu"].join("-"),
};
const PHOTO = { id: "11111111-1111-4111-8111-111111111111", companyId: "c-1", mime: "image/jpeg" };
const NO_DB = {} as DbClient;
const NOW = new Date("2026-11-29T08:00:00.000Z");

function recording(status: (method: string, url: string) => number = () => 200) {
  const calls: { method: string; url: string; headers: Record<string, string> }[] = [];
  const fetch = vi.fn(
    async (url: string, init: { method: string; headers: Record<string, string> }) => {
      calls.push({ method: init.method, url, headers: init.headers });
      const s = status(init.method, url);
      return { ok: s >= 200 && s < 300, status: s };
    },
  );
  return { calls, store: supabasePhotoStore(ENV, { fetch, now: () => NOW }) };
}

describe("anh-can-kho", () => {
  it("puts each copy at <company>/<photo>/<size> in the bucket, signed", async () => {
    const { calls, store } = recording();
    await store.put(NO_DB, PHOTO, "original", new Uint8Array([0xff, 0xd8, 0xff]));
    expect(calls).toHaveLength(1);
    expect(calls[0]!.method).toBe("PUT");
    expect(calls[0]!.url).toBe(`${ENV.PHOTO_S3_ENDPOINT}/unit-photos/c-1/${PHOTO.id}/original`);
    expect(calls[0]!.headers.authorization).toMatch(
      /^AWS4-HMAC-SHA256 Credential=khoa-thu\/20261129\/ap-southeast-1\/s3\/aws4_request, SignedHeaders=/,
    );
    expect(JSON.stringify(calls)).not.toContain(ENV.PHOTO_S3_SECRET_ACCESS_KEY);
  });

  it("removes both copies, and a copy that will not delete fails the removal", async () => {
    const ok = recording();
    await ok.store.remove(NO_DB, PHOTO);
    expect(
      ok.calls.map((c) => `${c.method} ${c.url.split("/").pop()}`),
      "anh-can-kho: còn bản nhẹ",
    ).toEqual(["DELETE original", "DELETE thumb"]);
    const stuck = recording((m, url) => (url.endsWith("thumb") ? 500 : 204));
    await expect(stuck.store.remove(NO_DB, PHOTO)).rejects.toThrow("photo store delete 500");
    const gone = recording((m, url) => (url.endsWith("thumb") ? 404 : 204));
    await expect(gone.store.remove(NO_DB, PHOTO)).resolves.toBeUndefined();
  });

  it("gives the browser a link signed for 60 seconds, never the key", async () => {
    const { store } = recording();
    const read = await store.read(NO_DB, PHOTO, "thumb");
    expect(read.kind).toBe("link");
    const url = new URL((read as { url: string }).url);
    expect(LINK_SECONDS).toBe(60);
    expect(url.searchParams.get("X-Amz-Expires")).toBe("60");
    expect(url.searchParams.get("X-Amz-Date")).toBe("20261129T080000Z");
    expect(url.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
    expect(url.toString()).not.toContain(ENV.PHOTO_S3_SECRET_ACCESS_KEY);
  });

  it("is not ready without its key and refuses every call («Kho ảnh chưa sẵn sàng»)", async () => {
    const store = supabasePhotoStore({ ...ENV, PHOTO_S3_SECRET_ACCESS_KEY: "" });
    expect(store.ready).toBe(false);
    await expect(store.read(NO_DB, PHOTO, "thumb")).rejects.toThrow("not ready");
    await expect(store.remove(NO_DB, PHOTO)).rejects.toThrow("not ready");
  });

  it("is the only file of src/ that reads the storage key", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
      });
    const readers = files(join(__dirname, "../src"))
      .filter((f) => readFileSync(f, "utf8").includes("PHOTO_S3_SECRET_ACCESS_KEY"))
      .map((f) => f.slice(f.indexOf("src/")));
    expect(readers).toEqual(["src/modules/listings/photos/storage-supabase.ts"]);
  });

  // G-2911-128 (3): staging and production without the four variables. The photo feature turns off on its own: the
  // store says it is not ready (the doors answer «store-not-ready», tests/db/anh-can.db.test.ts), and starting the server
  // does not need them, so the health check stays green.
  it("turns photos off on a real environment without the four variables, and the server still starts", () => {
    expect(photoStore({ APP_ENV: "staging" }).ready).toBe(false);
    expect(photoStore({ APP_ENV: "production" }).ready).toBe(false);
    expect(photoStore({ APP_ENV: "staging", ...ENV }).ready).toBe(true);
    expect(photoStore({ APP_ENV: "development" })).toBe(dbPhotoStore);
    expect(STARTUP_VARS.filter((v) => v.startsWith("PHOTO_"))).toEqual([]);
  });
});

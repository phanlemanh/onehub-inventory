// Row 15 Task 4 (decision 0064): the Supabase Storage store of photo bytes, against a fake fetch. No test reaches the
// network: fetch is stubbed for the whole file and a call to anything but the fake fails the test.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { photoStoreFromEnv, type PhotoKey } from "../src/modules/listings/photo-store";
import { supabasePhotoStore } from "../src/modules/listings/photo-store-supabase";

type Call = { url: string; method: string; headers: Record<string, string>; body: unknown };

let calls: Call[] = [];
let answer: (call: Call) => Response = () => new Response(null, { status: 200 });

beforeEach(() => {
  calls = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const call: Call = {
      url,
      method: init.method ?? "GET",
      headers: { ...(init.headers as Record<string, string>) },
      body: init.body,
    };
    calls.push(call);
    return answer(call);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  answer = () => new Response(null, { status: 200 });
});

const env = { url: "https://project.supabase.test/", key: "test-only-key" };
const key = (variant: PhotoKey["variant"]): PhotoKey => ({
  companyId: "11111111-1111-4111-8111-111111111111",
  photoId: "22222222-2222-4222-8222-222222222222",
  variant,
});
const OBJECT =
  "https://project.supabase.test/storage/v1/object/anh-can/11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222";

describe("supabasePhotoStore", () => {
  it("uploads to the private bucket at <company>/<photo>/<variant> with both key headers and upsert", async () => {
    await supabasePhotoStore(env).put(key("full"), new Uint8Array([1, 2, 3]), "image/webp");
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      url: `${OBJECT}/full`,
      method: "POST",
      headers: {
        Authorization: "Bearer test-only-key",
        apikey: "test-only-key",
        "Content-Type": "image/webp",
        "x-upsert": "true",
      },
    });
    expect([...(calls[0]!.body as Uint8Array)]).toEqual([1, 2, 3]);
  });

  it("reads the bytes back, and a missing object is null (404, or 400 with statusCode 404)", async () => {
    answer = () => new Response(new Uint8Array([9, 8]), { status: 200 });
    expect([...((await supabasePhotoStore(env).get(key("thumb"))) ?? [])]).toEqual([9, 8]);
    expect(calls[0]).toMatchObject({
      url: `${OBJECT}/thumb`,
      method: "GET",
      headers: { Authorization: "Bearer test-only-key", apikey: "test-only-key" },
    });
    answer = () => new Response("not found", { status: 404 });
    expect(await supabasePhotoStore(env).get(key("thumb"))).toBeNull();
    answer = () => Response.json({ statusCode: "404", error: "not_found" }, { status: 400 });
    expect(await supabasePhotoStore(env).get(key("thumb"))).toBeNull();
  });

  it("another failure is an error, never empty bytes", async () => {
    answer = () => new Response("boom", { status: 500 });
    await expect(supabasePhotoStore(env).get(key("full"))).rejects.toThrow(
      /download failed with 500/,
    );
    await expect(
      supabasePhotoStore(env).put(key("full"), new Uint8Array([1]), "image/jpeg"),
    ).rejects.toThrow(/upload failed with 500/);
    await expect(supabasePhotoStore(env).remove([key("full")])).rejects.toThrow(
      /remove failed with 500/,
    );
  });

  it("removes by a list of object paths in one call; nothing to remove makes no call", async () => {
    await supabasePhotoStore(env).remove([key("full"), key("thumb")]);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      url: "https://project.supabase.test/storage/v1/object/anh-can",
      method: "DELETE",
      headers: { Authorization: "Bearer test-only-key", apikey: "test-only-key" },
    });
    expect(JSON.parse(calls[0]!.body as string)).toEqual({
      prefixes: [
        "11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222/full",
        "11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222/thumb",
      ],
    });
    await supabasePhotoStore(env).remove([]);
    expect(calls).toHaveLength(1);
  });
});

describe("photoStoreFromEnv", () => {
  it("is the Postgres store without PHOTO_STORE_KEY, the bucket with it", async () => {
    expect(photoStoreFromEnv({})).toBe("postgres");
    expect(photoStoreFromEnv({ PHOTO_STORE_KEY: "" })).toBe("postgres");
    const store = photoStoreFromEnv({ PHOTO_STORE_KEY: "test-only-key", SUPABASE_URL: env.url });
    expect(store).not.toBe("postgres");
    if (store === "postgres") return;
    await store.remove([key("full")]);
    expect(calls[0]!.url).toBe("https://project.supabase.test/storage/v1/object/anh-can");
  });

  it("a key without SUPABASE_URL is a configuration error", () => {
    expect(() => photoStoreFromEnv({ PHOTO_STORE_KEY: "test-only-key" })).toThrow(/SUPABASE_URL/);
  });
});

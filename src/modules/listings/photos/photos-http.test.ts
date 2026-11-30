// The photo doors (row 15) without a database: the door opens before the body is read, a missing listing or photo is
// 404, a file is refused by its bytes, a move into Sendable needs the confirm, removal deletes the bytes before it marks
// the row, a file answer carries its cache rule. The database side of every rule is tests/db/anh-can.db.test.ts.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { createPhotosHandlers } from "./photos-http";
import { dbPhotoStore } from "./storage-db";
import type { PhotoStore } from "./store";

vi.mock("server-only", () => ({}));

const LISTING = "11111111-1111-4111-8111-111111111111";
const PHOTO = "22222222-2222-4222-8222-222222222222";
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1]);
const ROW = {
  id: PHOTO,
  company_id: "c",
  drawer: "Sendable",
  is_cover: true,
  seq: "1",
  mime: "image/jpeg",
  width: 800,
  height: 600,
  uploaded_at: new Date("2026-11-29T00:00:00Z"),
};

function world(opts: {
  door?: "forbidden";
  unit?: boolean;
  photos?: (typeof ROW)[];
  rights?: { internal: boolean; sendable: boolean; change_internal: boolean };
  store?: Partial<PhotoStore>;
  updated?: number;
}) {
  const sql: string[] = [];
  const client: DbClient = {
    query: async (text: string) => {
      sql.push(text.replace(/\s+/g, " ").trim());
      if (/from listings l/.test(text))
        return {
          rows: opts.unit === false ? [] : [{ company_id: "c", upi: "u-1", pending: null }],
          rowCount: 1,
        };
      if (/can_see_unit_internal/.test(text))
        return {
          rows: [opts.rights ?? { internal: true, sendable: true, change_internal: true }],
          rowCount: 1,
        };
      if (/^\s*select .* from unit_photos/.test(text))
        return { rows: opts.photos ?? [ROW], rowCount: 1 };
      if (/^\s*insert into unit_photos/.test(text))
        return { rows: [{ ...ROW, is_cover: false }], rowCount: 1 };
      if (/^\s*update unit_photos/.test(text)) return { rows: [], rowCount: opts.updated ?? 1 };
      return { rows: [], rowCount: 1 };
    },
    release: () => {},
  } as unknown as DbClient;
  const store: PhotoStore = {
    ready: true,
    put: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    read: vi.fn(async () => ({ kind: "bytes" as const, data: JPEG })),
    ...opts.store,
  };
  const h = createPhotosHandlers({
    door: async () =>
      opts.door ?? {
        pool: { connect: async () => client } as never,
        ctx: { userId: "me", companyId: "c" },
        scope: "company",
      },
    withCompany: async (_p, _c, fn) => fn(client),
    store: () => store,
  });
  return { h, sql, store };
}

const req = (method: string, body?: BodyInit, json = true) =>
  new Request(`http://x/api/v1/listings/${LISTING}/photos`, {
    method,
    ...(body !== undefined ? { body } : {}),
    ...(json && body !== undefined ? { headers: { "content-type": "application/json" } } : {}),
  });
const form = (bytes: Uint8Array, drawer = "Sendable") => {
  const f = new FormData();
  f.set("drawer", drawer);
  f.set("width", "10");
  f.set("height", "10");
  f.set("name", "a.jpg");
  f.set("original", new Blob([Buffer.from(bytes)]));
  f.set("thumb", new Blob([Buffer.from(bytes)]));
  return f;
};

describe("photos-http", () => {
  it("answers 403 before reading the body when the door refuses, and 404 for a listing it cannot find", async () => {
    expect((await world({ door: "forbidden" }).h.upload(req("POST", "{}"), LISTING)).status).toBe(
      403,
    );
    expect((await world({ unit: false }).h.list(req("GET"), LISTING)).status).toBe(404);
    expect((await world({}).h.list(req("GET"), "not-a-uuid")).status).toBe(404);
  });

  it("lists the photos with the viewer's rights and the store's readiness", async () => {
    const res = await world({}).h.list(req("GET"), LISTING);
    const body = (await res.json()) as {
      photos: { id: string }[];
      seesInternal: boolean;
      storeReady: boolean;
    };
    expect([body.photos.map((p) => p.id), body.seesInternal, body.storeReady]).toEqual([
      [PHOTO],
      true,
      true,
    ]);
  });

  it("keeps a JPEG with both copies, refuses a PDF by its bytes, and a full drawer", async () => {
    const ok = world({ photos: [] });
    const res = await ok.h.upload(req("POST", form(JPEG), false), LISTING);
    expect(res.status).toBe(201);
    expect(ok.store.put).toHaveBeenCalledTimes(2);
    const pdf = await world({}).h.upload(
      req("POST", form(new Uint8Array([0x25, 0x50, 0x44, 0x46])), false),
      LISTING,
    );
    expect([pdf.status, ((await pdf.json()) as { why: string }).why]).toEqual([400, "not-image"]);
    const full = Array.from({ length: 30 }, () => ({ ...ROW, is_cover: false }));
    const over = await world({ photos: full }).h.upload(req("POST", form(JPEG), false), LISTING);
    expect(((await over.json()) as { why: string }).why).toBe("section-full");
    const off = await world({ store: { ready: false } }).h.upload(
      req("POST", form(JPEG), false),
      LISTING,
    );
    expect(off.status).toBe(503);
  });

  it("moves into Sendable only with the confirm, sets the cover of a Sendable photo only", async () => {
    const internal = [{ ...ROW, drawer: "Internal", is_cover: false }];
    const w = world({ photos: internal });
    const ask = await w.h.change(
      req("PATCH", JSON.stringify({ drawer: "Sendable" })),
      LISTING,
      PHOTO,
    );
    expect([ask.status, ((await ask.json()) as { error: string }).error]).toEqual([400, "confirm"]);
    const yes = await w.h.change(
      req("PATCH", JSON.stringify({ drawer: "Sendable", confirmPublish: true })),
      LISTING,
      PHOTO,
    );
    expect(yes.status).toBe(200);
    const cover = await world({ photos: internal }).h.change(
      req("PATCH", JSON.stringify({ cover: true })),
      LISTING,
      PHOTO,
    );
    expect(cover.status).toBe(400);
    expect((await w.h.change(req("PATCH", "{}"), LISTING, PHOTO)).status).toBe(400);
  });

  it("removes the bytes before it marks the row, and refuses a drawer the viewer may not change", async () => {
    const w = world({});
    const res = await w.h.remove(req("DELETE"), LISTING, PHOTO);
    expect(res.status).toBe(200);
    const removedAt = w.sql.findIndex((s) => s.startsWith("update unit_photos set removed_by"));
    expect(w.store.remove).toHaveBeenCalledTimes(1);
    expect(removedAt).toBeGreaterThan(-1);
    const no = world({ rights: { internal: false, sendable: false, change_internal: false } });
    expect((await no.h.remove(req("DELETE"), LISTING, PHOTO)).status).toBe(403);
    expect(no.store.remove).not.toHaveBeenCalled();
    expect((await world({ photos: [] }).h.remove(req("DELETE"), LISTING, PHOTO)).status).toBe(404);
  });

  it("serves a Sendable file for a short while and an Internal one never kept; a link store redirects", async () => {
    const send = await world({}).h.file(new Request(`http://x/f?size=thumb`), LISTING, PHOTO);
    expect([send.status, send.headers.get("cache-control")]).toEqual([200, "private, max-age=60"]);
    const internal = await world({ photos: [{ ...ROW, drawer: "Internal" }] }).h.file(
      new Request(`http://x/f?size=original`),
      LISTING,
      PHOTO,
    );
    expect(internal.headers.get("cache-control")).toBe("private, no-store");
    const link = await world({
      store: { read: async () => ({ kind: "link", url: "https://s.example.test/x" }) },
    }).h.file(new Request(`http://x/f`), LISTING, PHOTO);
    expect([link.status, link.headers.get("location")]).toEqual([302, "https://s.example.test/x"]);
    expect(
      (await world({}).h.file(new Request(`http://x/f?size=huge`), LISTING, PHOTO)).status,
    ).toBe(400);
  });
});

describe("storage-db", () => {
  it("writes, reads and deletes the copies through the caller's transaction", async () => {
    const calls: string[] = [];
    const c = {
      query: async (text: string) => {
        calls.push(text.split(" ")[0]!);
        return {
          rows: text.startsWith("select") ? [{ data: Buffer.from(JPEG) }] : [],
          rowCount: 1,
        };
      },
    } as unknown as DbClient;
    const photo = { id: PHOTO, companyId: "c", mime: "image/jpeg" };
    await dbPhotoStore.put(c, photo, "thumb", JPEG);
    expect((await dbPhotoStore.read(c, photo, "thumb")).kind).toBe("bytes");
    await dbPhotoStore.remove(c, photo);
    expect(calls).toEqual(["insert", "select", "delete"]);
    const empty = { query: async () => ({ rows: [], rowCount: 0 }) } as unknown as DbClient;
    expect((await dbPhotoStore.read(empty, photo, "thumb")).kind).toBe("gone");
  });
});
